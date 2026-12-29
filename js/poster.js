/**
 * High-resolution 3:4 Canvas poster generator (900x1200)
 * Suitable for Xiaohongshu check-in posts, WeChat Moments, or phone lock screen study cards.
 */

function wrapText(ctx, text, x, y, maxWidth, lineHeight, maxLines = 4) {
  const chars = String(text || '').split('');
  let line = '';
  let linesDrawn = 0;

  for (let i = 0; i < chars.length; i++) {
    const testLine = line + chars[i];
    if (ctx.measureText(testLine).width > maxWidth && line.length > 0) {
      linesDrawn++;
      if (linesDrawn >= maxLines) {
        ctx.fillText(line.slice(0, -1) + '…', x, y);
        return y + lineHeight;
      }
      ctx.fillText(line, x, y);
      line = chars[i];
      y += lineHeight;
    } else {
      line = testLine;
    }
  }
  if (line) {
    ctx.fillText(line, x, y);
    y += lineHeight;
  }
  return y;
}

function drawRoundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function stripLatexForCanvas(text = '') {
  return String(text)
    .replace(/\$\$?/g, '')
    .replace(/\\text\{([^}]+)\}/g, '$1')
    .replace(/\\mathbf\{([^}]+)\}/g, '$1')
    .replace(/\\frac\{([^}]+)\}\{([^}]+)\}/g, '($1)/($2)')
    .replace(/\\sqrt\{([^}]+)\}/g, '√($1)')
    .replace(/\\angle/g, '∠')
    .replace(/\\theta/g, 'θ')
    .replace(/\\omega/g, 'ω')
    .replace(/\\Omega/g, 'Ω')
    .replace(/\\pi/g, 'π')
    .replace(/\\cos/g, 'cos')
    .replace(/\\sin/g, 'sin')
    .replace(/\\tan/g, 'tan')
    .replace(/\\approx/g, '≈')
    .replace(/\\pm/g, '±')
    .replace(/\\times/g, '×')
    .replace(/\\quad/g, '  ')
    .replace(/\\,/g, ' ')
    .replace(/\^\\circ/g, '°')
    .replace(/\*\*([^*]+)\*\*/g, '$1');
}

export function renderBattleReportPoster(canvas, course) {
  const W = 900;
  const H = 1200;
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  // Clean Apple-academic gradient background
  const grad = ctx.createLinearGradient(0, 0, W, H);
  grad.addColorStop(0, '#f8faff');
  grad.addColorStop(1, '#eef2ff');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  // Subtle top accent bar
  const topGrad = ctx.createLinearGradient(0, 0, W, 0);
  topGrad.addColorStop(0, '#2563eb');
  topGrad.addColorStop(1, '#4f46e5');
  ctx.fillStyle = topGrad;
  ctx.fillRect(0, 0, W, 14);

  // Main white paper card
  drawRoundedRect(ctx, 56, 68, W - 112, H - 136, 32);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.strokeStyle = '#e2e8f0';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Header Badge
  drawRoundedRect(ctx, 102, 118, 250, 42, 21);
  ctx.fillStyle = '#eff6ff';
  ctx.fill();
  ctx.fillStyle = '#2563eb';
  ctx.font = '700 20px Inter, "Noto Sans SC", sans-serif';
  ctx.fillText('⚡ EXAMBLITZ 期末战报', 124, 146);

  // Date
  const dateStr = new Date().toLocaleDateString('zh-CN');
  ctx.fillStyle = '#94a3b8';
  ctx.font = '600 20px Inter, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(dateStr, W - 102, 146);
  ctx.textAlign = 'left';

  // Course Title
  ctx.fillStyle = '#0f172a';
  ctx.font = '800 40px Inter, "Noto Sans SC", sans-serif';
  let curY = wrapText(ctx, course.name, 102, 224, W - 204, 52, 2);

  // Stats calculation
  const sprintsTotal = course.sprintPlan.length || 1;
  const sprintsDone = course.progress.completedSprints.length;
  const sprintPct = Math.round((sprintsDone / sprintsTotal) * 100);

  const quizTotal = course.quizzes.length;
  const answeredValues = Object.values(course.progress.answeredQuizMap || {});
  const quizCorrect = answeredValues.filter((v) => v === true).length;
  const quizPct = quizTotal ? Math.round((quizCorrect / quizTotal) * 100) : 0;

  const fcTotal = course.flashcards.length;
  const fcMastered = Object.values(course.progress.flashcardRatings || {}).filter((v) => v === 'good').length;

  const stats = [
    { label: '急救关卡进度', val: `${sprintPct}%`, sub: `${sprintsDone} / ${sprintsTotal} 关已完成`, color: '#2563eb', bg: '#eff6ff' },
    { label: '刷题正确率', val: `${quizPct}%`, sub: `最高连击 ${course.progress.maxCombo || 0} Combo`, color: '#059669', bg: '#ecfdf5' },
    { label: '闪电卡攻克', val: `${fcMastered}/${fcTotal}`, sub: '标绿秒懂卡片数', color: '#d97706', bg: '#fffbeb' },
    { label: '累计专注时长', val: `${course.progress.pomodoroMinutes || 0}m`, sub: `距考试 ${course.examHours} 小时`, color: '#7c3aed', bg: '#f5f3ff' },
  ];

  const cardW = (W - 204 - 24) / 2;
  const cardH = 162;
  const startY = curY + 26;

  stats.forEach((st, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const cx = 102 + col * (cardW + 24);
    const cy = startY + row * (cardH + 22);

    drawRoundedRect(ctx, cx, cy, cardW, cardH, 22);
    ctx.fillStyle = st.bg;
    ctx.fill();

    ctx.fillStyle = '#475569';
    ctx.font = '600 20px Inter, "Noto Sans SC", sans-serif';
    ctx.fillText(st.label, cx + 26, cy + 44);

    ctx.fillStyle = st.color;
    ctx.font = '800 50px Inter, sans-serif';
    ctx.fillText(st.val, cx + 26, cy + 106);

    ctx.fillStyle = '#64748b';
    ctx.font = '500 18px Inter, "Noto Sans SC", sans-serif';
    ctx.fillText(st.sub, cx + 26, cy + 140);
  });

  // Top 3 Must-Know Topics summary
  let secY = startY + cardH * 2 + 64;
  ctx.fillStyle = '#0f172a';
  ctx.font = '700 24px Inter, "Noto Sans SC", sans-serif';
  ctx.fillText('🔥 已锁定必考核心考点', 102, secY);
  secY += 36;

  const mustTopics = course.topics.slice(0, 3);
  mustTopics.forEach((t) => {
    drawRoundedRect(ctx, 102, secY, W - 204, 62, 14);
    ctx.fillStyle = '#f8fafc';
    ctx.fill();
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = '#dc2626';
    ctx.font = '700 18px Inter, "Noto Sans SC", sans-serif';
    ctx.fillText('●', 124, secY + 38);

    ctx.fillStyle = '#1e293b';
    ctx.font = '600 21px Inter, "Noto Sans SC", sans-serif';
    wrapText(ctx, t.title, 150, secY + 38, W - 270, 26, 1);
    secY += 74;
  });

  // Footer Branding
  ctx.fillStyle = '#94a3b8';
  ctx.font = '600 19px Inter, "Noto Sans SC", sans-serif';
  ctx.fillText('Generated by ExamBlitz · 大学生期末周速通仪', 102, H - 104);

  ctx.fillStyle = '#2563eb';
  ctx.font = '700 19px Inter, "Noto Sans SC", sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText('期末稳过 · 绝不挂科', W - 102, H - 104);
  ctx.textAlign = 'left';
}

export function renderCheatSheetPoster(canvas, course) {
  const W = 900;
  const H = 1280;
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, W, H);

  // Header band
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, W, 178);

  ctx.fillStyle = '#60a5fa';
  ctx.font = '700 18px Inter, "Noto Sans SC", sans-serif';
  ctx.fillText('EXAMBLITZ · ONE-PAGE CHEAT SHEET', 54, 52);

  ctx.fillStyle = '#ffffff';
  ctx.font = '800 34px Inter, "Noto Sans SC", sans-serif';
  wrapText(ctx, course.name, 54, 102, W - 108, 44, 2);

  let y = 224;

  // Must-Know Formulas / Key Points
  ctx.fillStyle = '#2563eb';
  ctx.font = '800 22px Inter, "Noto Sans SC", sans-serif';
  ctx.fillText('01 / 核心必考要点与公式', 54, y);
  y += 22;

  const topItems = course.topics.slice(0, 5);
  topItems.forEach((topic) => {
    drawRoundedRect(ctx, 54, y, W - 108, 128, 16);
    ctx.fillStyle = '#f8fafc';
    ctx.fill();
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Accent strip
    ctx.fillStyle = topic.tier === 'must' ? '#dc2626' : '#d97706';
    drawRoundedRect(ctx, 54, y, 8, 128, 4);
    ctx.fill();

    ctx.fillStyle = '#0f172a';
    ctx.font = '700 22px Inter, "Noto Sans SC", sans-serif';
    wrapText(ctx, topic.title, 82, y + 36, W - 170, 28, 1);

    ctx.fillStyle = '#475569';
    ctx.font = '500 18px Inter, "Noto Sans SC", sans-serif';
    const cleanDesc = stripLatexForCanvas(topic.formula || topic.summary);
    wrapText(ctx, cleanDesc, 82, y + 70, W - 170, 26, 2);

    y += 142;
  });

  // Pitfalls section
  y += 14;
  ctx.fillStyle = '#dc2626';
  ctx.font = '800 22px Inter, "Noto Sans SC", sans-serif';
  ctx.fillText('02 / 考场防踩坑红线', 54, y);
  y += 22;

  const pitfalls = course.pitfalls.slice(0, 2);
  pitfalls.forEach((p) => {
    drawRoundedRect(ctx, 54, y, W - 108, 86, 14);
    ctx.fillStyle = '#fef2f2';
    ctx.fill();
    ctx.fillStyle = '#991b1b';
    ctx.font = '700 19px Inter, "Noto Sans SC", sans-serif';
    wrapText(ctx, `⚠ ${p.concept}：${stripLatexForCanvas(p.fix)}`, 76, y + 34, W - 152, 28, 2);
    y += 98;
  });

  // Footer
  ctx.fillStyle = '#94a3b8';
  ctx.font = '600 18px Inter, "Noto Sans SC", sans-serif';
  ctx.fillText('ExamBlitz · 存手机锁屏，考前 10 分钟最后扫一眼！', 54, H - 38);
}
