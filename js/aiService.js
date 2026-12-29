/**
 * AI Course Generation Engine
 * - Google Gemini Interactions API (v1, default model: gemini-helium)
 *   Supports native PDF document + image multimodal inputs + structured JSON schema output
 * - OpenAI-compatible Chat Completions API (DeepSeek, OpenRouter, SiliconFlow, OpenAI)
 * - Zero-API local offline parser fallback so users can try immediately
 */

const COURSE_JSON_SCHEMA = {
  type: 'object',
  properties: {
    overview: { type: 'string' },
    topics: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          id: { type: 'string' },
          title: { type: 'string' },
          tier: { type: 'string', enum: ['must', 'high', 'nice'] },
          weight: { type: 'string' },
          summary: { type: 'string' },
          formula: { type: 'string' },
          examTip: { type: 'string' },
        },
        required: ['id', 'title', 'tier', 'weight', 'summary', 'examTip'],
      },
    },
    formulas: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          name: { type: 'string' },
          expr: { type: 'string' },
          note: { type: 'string' },
        },
        required: ['name', 'expr', 'note'],
      },
    },
    pitfalls: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          concept: { type: 'string' },
          trap: { type: 'string' },
          fix: { type: 'string' },
        },
        required: ['concept', 'trap', 'fix'],
      },
    },
    sprintPlan: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          id: { type: 'string' },
          title: { type: 'string' },
          desc: { type: 'string' },
          durationMin: { type: 'number' },
          priority: { type: 'string', enum: ['must', 'high', 'nice'] },
        },
        required: ['id', 'title', 'desc', 'durationMin', 'priority'],
      },
    },
    quizzes: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          id: { type: 'string' },
          type: { type: 'string' },
          topic: { type: 'string' },
          stem: { type: 'string' },
          options: { type: 'array', items: { type: 'string' } },
          answerIndex: { type: 'number' },
          explanation: { type: 'string' },
        },
        required: ['id', 'topic', 'stem', 'options', 'answerIndex', 'explanation'],
      },
    },
    flashcards: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          id: { type: 'string' },
          front: { type: 'string' },
          back: { type: 'string' },
          tag: { type: 'string' },
        },
        required: ['id', 'front', 'back', 'tag'],
      },
    },
  },
  required: ['overview', 'topics', 'formulas', 'pitfalls', 'sprintPlan', 'quizzes', 'flashcards'],
};

function buildSystemInstruction(meta) {
  const langGuide =
    meta.outputLang === 'en'
      ? 'Output everything in concise, clear academic English.'
      : meta.outputLang === 'zh'
      ? '全部使用通俗易懂的简体中文大白话输出，讲清本质。'
      : '使用中英双语风格：保留原始英文专业术语（如 Power Factor, Working Memory），核心解释、避坑指南与题目解析用接地气的简体中文大白话。';

  const targetGuide =
    meta.targetLevel === 'pass'
      ? '目标保命稳过（60+），砍掉冷门推导，只保留最稳拿分的 80% 核心考点。'
      : meta.targetLevel === 'full'
      ? '目标满绩学霸（95+），覆盖核心考点、关键推导条件、压轴综合题与易错陷阱。'
      : '目标冲刺高分（85+），平衡保命核心与高频计算/应用大题。';

  return `你是世界顶级的大学期末周速通辅导专家，擅长把混乱的 PDF 课件、手写笔记和英文讲义提炼为直击考点的极简速通包。
规则：
1. ${langGuide}
2. ${targetGuide}
3. 数学公式一律使用标准 LaTeX 语法，行内用 $...$，独立公式用 $$...$$。JSON 字符串中的反斜杠请正确转义（例如 \\\\frac, \\\\theta）。
4. 严格输出合法 JSON，包含以下字段：
   - overview: 一段 2~3 句话的期末全局战术总结
   - topics: 5~8 个分级考点（tier 只能是 "must" | "high" | "nice"），每个包含 id, title, tier, weight, summary, formula（若无公式可写核心框架或空串）, examTip（老师最爱挖的坑或秒杀口诀）
   - formulas: 4~6 条一页纸核心公式/核心模型速查（name, expr, note）
   - pitfalls: 3~5 条易错对比/避坑指南（concept, trap, fix）
   - sprintPlan: 4~6 关按距离考试 ${meta.examHours} 小时切分的 20~40 分钟可执行通关任务（id, title, desc, durationMin, priority）
   - quizzes: 6~8 道高质量 4 选 1 模拟考题（id, type="single", topic, stem, options 恰好 4 项, answerIndex 为 0~3 整数, explanation 必须是“说人话”白话解析）
   - flashcards: 6~10 张考前 2 小时闪电记忆卡（id, front, back, tag）`;
}

function buildUserPrompt(meta, parsedFiles, rawText) {
  const parts = [
    `课程名称：${meta.courseName}`,
    `距离考试剩余：${meta.examHours} 小时`,
    `当前掌握程度：${meta.currentBase}`,
    `请根据以下提供的全部学习资料（文字、PDF 与图片），生成高质量期末速通 JSON 数据包：`,
  ];

  if (rawText && rawText.trim()) {
    parts.push(`\n--- 用户粘贴的笔记/重点 ---\n${rawText.trim().slice(0, 25000)}`);
  }
  if (parsedFiles.extractedTexts.length > 0) {
    parts.push(`\n--- 从文件提取的文本 ---\n${parsedFiles.extractedTexts.join('\n\n').slice(0, 35000)}`);
  }
  return parts.join('\n');
}

function extractJsonObject(text) {
  if (!text) throw new Error('模型返回内容为空');
  let cleaned = text.trim();
  // Remove markdown code fences if present
  const fenceMatch = cleaned.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fenceMatch) cleaned = fenceMatch[1].trim();

  try {
    return JSON.parse(cleaned);
  } catch {
    // Fallback: slice from first { to last }
    const start = cleaned.indexOf('{');
    const end = cleaned.lastIndexOf('}');
    if (start !== -1 && end !== -1 && end > start) {
      return JSON.parse(cleaned.slice(start, end + 1));
    }
    throw new Error('AI 返回的数据不是有效 JSON，请重试或更换模型。');
  }
}

function extractGeminiInteractionText(data) {
  if (typeof data?.output_text === 'string' && data.output_text.trim()) {
    return data.output_text;
  }
  const steps = Array.isArray(data?.steps) ? data.steps : [];
  let text = '';
  for (let i = steps.length - 1; i >= 0; i--) {
    const step = steps[i];
    if (step.type === 'model_output' && Array.isArray(step.content)) {
      text = step.content
        .filter((item) => item.type === 'text' && typeof item.text === 'string')
        .map((item) => item.text)
        .join('');
      if (text) break;
    }
  }
  return text;
}

async function callGeminiInteractions(settings, systemInstruction, userPrompt, parsedFiles) {
  const inputBlocks = [{ type: 'text', text: userPrompt }];

  for (const doc of parsedFiles.documents) {
    inputBlocks.push({
      type: 'document',
      data: doc.base64,
      mime_type: doc.mimeType,
    });
  }

  for (const img of parsedFiles.images) {
    inputBlocks.push({
      type: 'image',
      data: img.base64,
      mime_type: img.mimeType,
    });
  }

  const body = {
    model: settings.geminiModel || 'gemini-helium',
    system_instruction: systemInstruction,
    input: inputBlocks,
    store: false,
    response_format: {
      type: 'text',
      mime_type: 'application/json',
      schema: COURSE_JSON_SCHEMA,
    },
  };

  const resp = await fetch('https://generativelanguage.googleapis.com/v1/interactions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-goog-api-key': settings.geminiKey.trim(),
    },
    body: JSON.stringify(body),
  });

  if (!resp.ok) {
    const errText = await resp.text().catch(() => '');
    throw new Error(`Gemini API 请求失败 (${resp.status}): ${errText.slice(0, 260)}`);
  }

  const data = await resp.json();
  const rawJsonText = extractGeminiInteractionText(data);
  return extractJsonObject(rawJsonText);
}

async function callOpenAICompatible(settings, systemInstruction, userPrompt, parsedFiles) {
  const base = settings.openaiBase.replace(/\/+$/, '');
  const url = base.endsWith('/chat/completions') ? base : `${base}/chat/completions`;

  let userContent = userPrompt;
  if (parsedFiles.images.length > 0) {
    userContent = [
      { type: 'text', text: userPrompt },
      ...parsedFiles.images.map((img) => ({
        type: 'image_url',
        image_url: { url: `data:${img.mimeType};base64,${img.base64}` },
      })),
    ];
  }

  const body = {
    model: settings.openaiModel,
    messages: [
      { role: 'system', content: systemInstruction },
      { role: 'user', content: userContent },
    ],
    temperature: 0.4,
    response_format: { type: 'json_object' },
  };

  const resp = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${settings.openaiKey.trim()}`,
    },
    body: JSON.stringify(body),
  });

  if (!resp.ok) {
    const errText = await resp.text().catch(() => '');
    throw new Error(`API 请求失败 (${resp.status}): ${errText.slice(0, 260)}`);
  }

  const data = await resp.json();
  const content = data?.choices?.[0]?.message?.content;
  return extractJsonObject(content);
}

export async function generateCourseWithAI(settings, meta, parsedFiles, rawText) {
  const systemInstruction = buildSystemInstruction(meta);
  const userPrompt = buildUserPrompt(meta, parsedFiles, rawText);

  let generated;
  if (settings.provider === 'gemini') {
    generated = await callGeminiInteractions(settings, systemInstruction, userPrompt, parsedFiles);
  } else {
    generated = await callOpenAICompatible(settings, systemInstruction, userPrompt, parsedFiles);
  }

  return {
    id: `course-${Date.now()}`,
    name: meta.courseName,
    createdAt: Date.now(),
    examHours: meta.examHours,
    targetLevel: meta.targetLevel,
    currentBase: meta.currentBase,
    outputLang: meta.outputLang,
    isDemo: false,
    ...generated,
  };
}

export async function testAIConnection(settings) {
  if (settings.provider === 'gemini') {
    if (!settings.geminiKey?.trim()) throw new Error('请先填写 Gemini API Key');
    const resp = await fetch('https://generativelanguage.googleapis.com/v1/interactions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': settings.geminiKey.trim(),
      },
      body: JSON.stringify({
        model: settings.geminiModel || 'gemini-helium',
        input: 'Reply with OK only.',
        store: false,
      }),
    });
    if (!resp.ok) {
      const txt = await resp.text().catch(() => '');
      throw new Error(`连接失败 (${resp.status}): ${txt.slice(0, 180)}`);
    }
    return 'Gemini API 连接成功！支持 PDF 公式与图片多模态解析。';
  } else {
    if (!settings.openaiKey?.trim() || !settings.openaiBase?.trim()) {
      throw new Error('请填写完整的 Base URL 和 API Key');
    }
    const base = settings.openaiBase.replace(/\/+$/, '');
    const url = base.endsWith('/chat/completions') ? base : `${base}/chat/completions`;
    const resp = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${settings.openaiKey.trim()}`,
      },
      body: JSON.stringify({
        model: settings.openaiModel,
        messages: [{ role: 'user', content: 'Reply OK' }],
        max_tokens: 10,
      }),
    });
    if (!resp.ok) {
      const txt = await resp.text().catch(() => '');
      throw new Error(`连接失败 (${resp.status}): ${txt.slice(0, 180)}`);
    }
    return `接口连接成功（模型：${settings.openaiModel}）！`;
  }
}

/**
 * Offline local parser fallback: extracts headings, paragraphs, formulas,
 * and generates structured study cards + quiz stubs without any API key.
 */
export function generateLocalOfflineCourse(meta, parsedFiles, rawText) {
  const combined = [rawText || '', ...parsedFiles.extractedTexts].join('\n').trim();
  const blocks = combined
    .split(/\n{2,}|(?=^#{1,3}\s)|(?=^\[Page\s+\d+\])/m)
    .map((b) => b.replace(/\s+/g, ' ').trim())
    .filter((b) => b.length >= 16);

  const selected = blocks.slice(0, 8);
  const topics = (selected.length ? selected : [`${meta.courseName} 核心概念梳理`]).map((chunk, idx) => {
    const titleSplit = chunk.split(/[：:。.\n]/);
    const title = (titleSplit[0] || `考点 ${idx + 1}`).replace(/^#+\s*/, '').slice(0, 38);
    const tier = idx < 3 ? 'must' : idx < 6 ? 'high' : 'nice';
    return {
      id: `lt-${idx + 1}`,
      title,
      tier,
      weight: tier === 'must' ? '重点核心' : tier === 'high' ? '高频复盘' : '补充了解',
      summary: chunk.slice(0, 220) + (chunk.length > 220 ? '...' : ''),
      formula: '',
      examTip: '离线模式提取：建议配置 AI API Key 解锁深度考点提炼、自动出题与白话解析。',
    };
  });

  const formulaMatches = combined.match(/\$\$[\s\S]+?\$\$|\$[^$\n]{3,80}\$|[A-Za-z_]+\s*=\s*[^\n。；;]{3,50}/g) || [];
  const formulas = (formulaMatches.length ? formulaMatches.slice(0, 6) : ['请补充核心公式或启用 AI 自动提取']).map(
    (expr, idx) => ({
      name: `提取表达式 #${idx + 1}`,
      expr: expr.includes('$') ? expr : `\`${expr.trim()}\``,
      note: '来自上传资料原文提取',
    })
  );

  const flashcards = topics.map((t, idx) => ({
    id: `lfc-${idx + 1}`,
    front: `请用自己的话复述「${t.title}」的核心定义与考点？`,
    back: t.summary,
    tag: t.tier === 'must' ? '重点' : '速记',
  }));

  const quizzes = topics.slice(0, 4).map((t, idx) => {
    const distractors = topics
      .filter((_, j) => j !== idx)
      .slice(0, 3)
      .map((other) => other.summary.slice(0, 48));
    while (distractors.length < 3) {
      distractors.push(`无关干扰描述选项 ${distractors.length + 1}`);
    }
    const options = [t.summary.slice(0, 56), ...distractors];
    return {
      id: `lq-${idx + 1}`,
      type: 'single',
      topic: t.title,
      stem: `以下关于「${t.title}」的核心描述，最准确的一项是？`,
      options,
      answerIndex: 0,
      explanation: `原文依据：${t.summary}（配置 AI Key 后可自动生成高难度期末真题风格题目与深度解析）`,
    };
  });

  const sprintPlan = [
    {
      id: 'lsp-1',
      title: '第 1 关：通读已提取的核心考点地图（25 分钟）',
      desc: `共提取 ${topics.length} 个核心模块，先通览标记最陌生的部分。`,
      durationMin: 25,
      priority: 'must',
    },
    {
      id: 'lsp-2',
      title: '第 2 关：核对公式与关键定义（25 分钟）',
      desc: '在一页纸视图中检查重点表达式，必要时打印作为考前小抄。',
      durationMin: 25,
      priority: 'must',
    },
    {
      id: 'lsp-3',
      title: '第 3 关：闪电翻卡强化记忆（20 分钟）',
      desc: '利用主动回忆完成全部闪卡，将模糊卡片标红反复复习。',
      durationMin: 20,
      priority: 'high',
    },
  ];

  return {
    id: `course-${Date.now()}`,
    name: meta.courseName,
    createdAt: Date.now(),
    examHours: meta.examHours,
    targetLevel: meta.targetLevel,
    currentBase: meta.currentBase,
    outputLang: meta.outputLang,
    isDemo: false,
    overview: `已通过本地离线解析提取 ${topics.length} 个核心段落并生成速通框架。点击左下角「AI 设置」填入 Gemini 或 DeepSeek Key，即可解锁智能出题、公式精排与大白话解析！`,
    topics,
    formulas,
    pitfalls: [
      {
        concept: '离线提取提示',
        trap: '纯规则切分无法深度识别老师隐藏的出题陷阱',
        fix: '在左下角填入免费/低价 API Key，AI 会自动比对概念差异并生成专属避坑表。',
      },
    ],
    sprintPlan,
    quizzes,
    flashcards,
  };
}
