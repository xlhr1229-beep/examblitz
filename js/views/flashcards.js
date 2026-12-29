import { escapeHtml, formatRichText, renderMathIn } from '../mathRender.js';

export function renderFlashcardsView(container, ctx) {
  const { course, fcState, onSetMode, onFlip, onRate, onJump } = ctx;

  const ratings = course.progress.flashcardRatings || {};
  const urgentPool = course.flashcards.filter((c) => ratings[c.id] !== 'good');
  const pool = fcState.mode === 'urgent' ? urgentPool : course.flashcards;

  const safeIdx = Math.min(Math.max(0, fcState.index), Math.max(0, pool.length - 1));
  const card = pool[safeIdx];

  const goodCount = course.flashcards.filter((c) => ratings[c.id] === 'good').length;
  const hardCount = course.flashcards.filter((c) => ratings[c.id] === 'hard').length;

  container.innerHTML = `
    <div class="toolbar-row">
      <div class="filter-pills">
        <button class="filter-pill ${fcState.mode === 'all' ? 'active' : ''}" data-fcmode="all">
          🃏 全部闪卡 (${course.flashcards.length})
        </button>
        <button class="filter-pill ${fcState.mode === 'urgent' ? 'active' : ''}" data-fcmode="urgent">
          🔥 考前 2 小时未攻克 (${urgentPool.length})
        </button>
      </div>
      <div style="display:flex;gap:8px;align-items:center;">
        <span class="pill pill-good">已秒懂 ${goodCount}</span>
        <span class="pill pill-must">标红死角 ${hardCount}</span>
      </div>
    </div>

    ${
      !card
        ? `
      <div class="card empty-state">
        <div class="empty-state-icon">🏆</div>
        <h3 style="margin:0 0 6px;">所有闪卡已全部标绿秒懂！</h3>
        <p style="margin:0 0 16px;font-size:13.5px;">你可以切回「全部闪卡」做考前最后一次全量抽查，或者去「急救总览」导出通关战绩卡。</p>
        <button class="btn btn-primary" id="btn-fc-show-all">查看全部闪卡</button>
      </div>
    `
        : `
      <div class="flashcard-stage">
        <div style="display:flex;justify-content:space-between;align-items:center;font-size:13px;color:var(--text-secondary);">
          <span>卡片 <strong>${safeIdx + 1} / ${pool.length}</strong></span>
          <span>快捷键：Space 翻面 · 1 不会 / 2 模糊 / 3 秒懂</span>
        </div>

        <div class="flashcard-scene">
          <div id="fc-card-3d" class="flashcard-3d ${fcState.flipped ? 'flipped' : ''}">
            <div class="flashcard-face flashcard-front">
              <div class="fc-label">
                <span>QUESTION · 主动回忆</span>
                <span class="pill pill-primary">${escapeHtml(card.tag || '考点')}</span>
              </div>
              <div class="fc-content">${formatRichText(card.front)}</div>
              <div class="fc-hint">点击卡片或按空格键查看答案 ↻</div>
            </div>

            <div class="flashcard-face flashcard-back">
              <div class="fc-label">
                <span>ANSWER · 核心标准答案</span>
                ${renderRatingBadge(ratings[card.id])}
              </div>
              <div class="fc-content">${formatRichText(card.back)}</div>
              <div class="fc-hint">根据刚才回忆的流畅度，在下方打分 ↓</div>
            </div>
          </div>
        </div>

        <div class="fc-actions">
          <button class="fc-rate-btn btn-danger-soft" data-fc-rate="hard">
            1 · 救命不会
            <div style="font-size:11.5px;font-weight:500;margin-top:2px;">留进考前红牌区</div>
          </button>
          <button class="fc-rate-btn btn-amber-soft" data-fc-rate="vague">
            2 · 有点模糊
            <div style="font-size:11.5px;font-weight:500;margin-top:2px;">稍后再刷一遍</div>
          </button>
          <button class="fc-rate-btn btn-emerald-soft" data-fc-rate="good">
            3 · 秒懂斩杀
            <div style="font-size:11.5px;font-weight:500;margin-top:2px;">已彻底记住</div>
          </button>
        </div>

        <div style="display:flex;justify-content:center;gap:10px;margin-top:16px;">
          <button class="btn btn-ghost btn-sm" id="btn-fc-prev">← 上一张</button>
          <button class="btn btn-soft btn-sm" id="btn-fc-flip">↻ 翻转卡片</button>
          <button class="btn btn-ghost btn-sm" id="btn-fc-next">下一张 →</button>
        </div>
      </div>
    `
    }
  `;

  renderMathIn(container);

  container.querySelectorAll('[data-fcmode]').forEach((btn) => {
    btn.addEventListener('click', () => onSetMode(btn.dataset.fcmode));
  });
  container.querySelector('#btn-fc-show-all')?.addEventListener('click', () => onSetMode('all'));

  container.querySelector('#fc-card-3d')?.addEventListener('click', onFlip);
  container.querySelector('#btn-fc-flip')?.addEventListener('click', onFlip);
  container.querySelector('#btn-fc-prev')?.addEventListener('click', () => onJump(-1, pool.length));
  container.querySelector('#btn-fc-next')?.addEventListener('click', () => onJump(1, pool.length));

  container.querySelectorAll('[data-fc-rate]').forEach((btn) => {
    btn.addEventListener('click', () => onRate(card.id, btn.dataset.fcRate, pool.length));
  });
}

function renderRatingBadge(rating) {
  if (rating === 'good') return '<span class="pill pill-good">上次：秒懂</span>';
  if (rating === 'vague') return '<span class="pill pill-high">上次：模糊</span>';
  if (rating === 'hard') return '<span class="pill pill-must">上次：救命不会</span>';
  return '<span class="pill pill-neutral">首次学习</span>';
}
