import { escapeHtml, formatRichText, renderMathIn } from '../mathRender.js';

export function renderQuizView(container, ctx) {
  const { course, quizState, onSetMode, onSelectOption, onNext, onPrev, onResetQuiz } = ctx;

  const wrongIds = course.progress.wrongQuizIds || [];
  const pool =
    quizState.mode === 'wrong'
      ? course.quizzes.filter((q) => wrongIds.includes(q.id))
      : course.quizzes;

  const safeIndex = Math.min(Math.max(0, quizState.index), Math.max(0, pool.length - 1));
  const currentQ = pool[safeIndex];

  container.innerHTML = `
    <div class="quiz-header-bar">
      <div class="filter-pills">
        <button class="filter-pill ${quizState.mode === 'all' ? 'active' : ''}" data-qmode="all">
          ⚔ 全部模拟题 (${course.quizzes.length})
        </button>
        <button class="filter-pill ${quizState.mode === 'wrong' ? 'active' : ''}" data-qmode="wrong">
          🚑 错题急救箱 (${wrongIds.length})
        </button>
      </div>
      <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
        <div class="combo-pill">🔥 ${quizState.combo} 连击 · 最高 ${course.progress.maxCombo || 0}</div>
        <button class="btn btn-ghost btn-sm" id="btn-reset-quiz">↺ 重置作答</button>
      </div>
    </div>

    ${
      !currentQ
        ? `
      <div class="card empty-state">
        <div class="empty-state-icon">${quizState.mode === 'wrong' ? '🎉' : '📝'}</div>
        <h3 style="margin:0 0 6px;">${quizState.mode === 'wrong' ? '太强了！错题急救箱已全部清空' : '当前课程还没有题目'}</h3>
        <p style="margin:0 0 16px;font-size:13.5px;">${
          quizState.mode === 'wrong'
            ? '所有曾经做错的题都已经攻克，去闪电翻卡最后过一遍吧！'
            : '点击左上角「投喂课件」让 AI 根据你的 PDF/笔记自动出题。'
        }</p>
        ${quizState.mode === 'wrong' ? '<button class="btn btn-primary" id="btn-back-all-quiz">回到全部题库</button>' : ''}
      </div>
    `
        : renderQuestionCard(currentQ, safeIndex, pool.length, quizState)
    }
  `;

  renderMathIn(container);

  container.querySelectorAll('[data-qmode]').forEach((btn) => {
    btn.addEventListener('click', () => onSetMode(btn.dataset.qmode));
  });

  container.querySelector('#btn-back-all-quiz')?.addEventListener('click', () => onSetMode('all'));
  container.querySelector('#btn-reset-quiz')?.addEventListener('click', onResetQuiz);

  container.querySelectorAll('.quiz-opt').forEach((btn) => {
    btn.addEventListener('click', () => {
      onSelectOption(currentQ, Number(btn.dataset.optIndex));
    });
  });

  container.querySelector('#btn-quiz-prev')?.addEventListener('click', onPrev);
  container.querySelector('#btn-quiz-next')?.addEventListener('click', () => onNext(pool.length));
}

function renderQuestionCard(q, index, total, quizState) {
  const letters = ['A', 'B', 'C', 'D'];
  const picked = quizState.pickedMap[q.id];
  const hasAnswered = picked !== undefined;
  const isCorrect = hasAnswered && picked === q.answerIndex;
  const pct = Math.round(((index + 1) / total) * 100);

  return `
    <div class="quiz-card">
      <div class="quiz-q-meta">
        <div style="display:flex;align-items:center;gap:8px;">
          <span class="pill pill-primary">第 ${index + 1} / ${total} 题</span>
          <span class="pill pill-neutral">${escapeHtml(q.topic || '核心考点')}</span>
        </div>
        <span style="font-size:12px;color:var(--text-muted);">快捷键：1~4 选答案 · Enter 下一题</span>
      </div>

      <div class="progress-bar" style="margin-bottom:20px;">
        <div class="progress-fill" style="width:${pct}%"></div>
      </div>

      <div class="quiz-stem">${formatRichText(q.stem)}</div>

      <div class="quiz-options">
        ${q.options
          .map((opt, idx) => {
            let stateCls = '';
            if (hasAnswered) {
              if (idx === q.answerIndex) stateCls = 'correct';
              else if (idx === picked) stateCls = 'wrong';
            }
            return `
              <button class="quiz-opt ${stateCls}" data-opt-index="${idx}" ${hasAnswered ? 'disabled' : ''}>
                <span class="quiz-opt-key">${letters[idx] || idx + 1}</span>
                <span style="flex:1;">${formatRichText(opt)}</span>
              </button>
            `;
          })
          .join('')}
      </div>

      ${
        hasAnswered
          ? `
        <div class="quiz-explanation">
          <div class="quiz-explanation-title" style="color:${isCorrect ? 'var(--emerald)' : 'var(--danger)'};">
            ${isCorrect ? '✅ 回答正确！连击 +1' : `❌ 答错了，正确答案是 ${letters[q.answerIndex]}（已自动加入错题急救箱）`}
          </div>
          <div>${formatRichText(q.explanation)}</div>
        </div>
      `
          : ''
      }

      <div class="quiz-footer">
        <button class="btn btn-soft" id="btn-quiz-prev" ${index === 0 ? 'disabled' : ''}>← 上一题</button>
        <button class="btn btn-primary" id="btn-quiz-next">
          ${index === total - 1 ? '回到第 1 题 ↺' : '下一题 →'}
        </button>
      </div>
    </div>
  `;
}
