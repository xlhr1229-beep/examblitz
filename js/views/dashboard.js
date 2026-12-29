import { escapeHtml, formatRichText, renderMathIn } from '../mathRender.js';

export function renderDashboardView(container, ctx) {
  const { course, pomoState, onToggleSprint, onNavigate, onUpdateExamHours, onOpenPoster, onPomoAction } = ctx;

  const sprintsTotal = course.sprintPlan.length;
  const sprintsDone = course.progress.completedSprints.length;
  const sprintPct = sprintsTotal ? Math.round((sprintsDone / sprintsTotal) * 100) : 0;

  const quizTotal = course.quizzes.length;
  const answered = Object.entries(course.progress.answeredQuizMap || {});
  const quizCorrect = answered.filter(([, ok]) => ok).length;
  const wrongCount = (course.progress.wrongQuizIds || []).length;

  const fcTotal = course.flashcards.length;
  const fcMastered = Object.values(course.progress.flashcardRatings || {}).filter((r) => r === 'good').length;
  const fcHard = Object.values(course.progress.flashcardRatings || {}).filter((r) => r === 'hard').length;

  const targetText =
    course.targetLevel === 'pass' ? '保命稳过 60+' : course.targetLevel === 'full' ? '满绩冲刺 95+' : '冲刺高分 85+';

  container.innerHTML = `
    <div class="hero-banner">
      <div>
        <div style="display:flex;align-items:center;gap:8px;margin-bottom:8px;flex-wrap:wrap;">
          <span class="pill pill-primary">🎯 ${targetText}</span>
          <span class="pill pill-must">⏰ 距考试 ${course.examHours} 小时</span>
          ${course.isDemo ? '<span class="pill pill-neutral">内置双语演示课程</span>' : ''}
        </div>
        <h2 class="hero-title">${escapeHtml(course.name)}</h2>
        <p class="hero-summary">${formatRichText(course.overview)}</p>
      </div>
      <div class="hero-actions">
        <button class="btn btn-primary" id="dash-go-cheatsheet">📄 看一页纸考纲</button>
        <button class="btn btn-outline" id="dash-go-quiz">⚔ 开始刷题</button>
        <button class="btn btn-soft" id="dash-export-report">🏆 生成战绩卡</button>
      </div>
    </div>

    <div class="stats-grid">
      <div class="stat-card">
        <div class="stat-label">距离开考倒计时</div>
        <div class="stat-value" style="display:flex;align-items:baseline;gap:6px;">
          <span>${course.examHours}h</span>
          <button id="btn-edit-hours" class="btn btn-ghost btn-sm" style="padding:2px 6px;font-size:11.5px;">修改</button>
        </div>
        <div class="stat-foot">建议每 25 分钟攻克一个核心关卡</div>
      </div>

      <div class="stat-card">
        <div class="stat-label">急救副本进度</div>
        <div class="stat-value">${sprintPct}%</div>
        <div class="progress-bar"><div class="progress-fill" style="width:${sprintPct}%"></div></div>
        <div class="stat-foot">已完成 ${sprintsDone} / ${sprintsTotal} 个阶段关卡</div>
      </div>

      <div class="stat-card">
        <div class="stat-label">模拟刷题掌握</div>
        <div class="stat-value">${quizCorrect} / ${quizTotal}</div>
        <div class="stat-foot">最高 ${course.progress.maxCombo || 0} 连击 · ${wrongCount > 0 ? `<span style="color:var(--danger);font-weight:600;">${wrongCount} 题待急救</span>` : '暂无错题'}</div>
      </div>

      <div class="stat-card">
        <div class="stat-label">闪电翻卡记忆</div>
        <div class="stat-value">${fcMastered} / ${fcTotal}</div>
        <div class="stat-foot">${fcHard > 0 ? `<span style="color:var(--danger);font-weight:600;">${fcHard} 张标红死角</span>` : '考前 2 小时重点轰炸'}</div>
      </div>
    </div>

    <div class="dashboard-split">
      <div class="card">
        <div class="card-header">
          <div>
            <h3 class="card-title">🗺 期末倒计时急救副本</h3>
            <p class="card-sub">把焦虑切成可勾选的 25 分钟小关，打勾即可推进通关率</p>
          </div>
          <span class="pill pill-good">${sprintsDone}/${sprintsTotal} 已通关</span>
        </div>

        <div class="sprint-list">
          ${course.sprintPlan
            .map((sp) => {
              const done = course.progress.completedSprints.includes(sp.id);
              const badgeCls = sp.priority === 'must' ? 'pill-must' : sp.priority === 'high' ? 'pill-high' : 'pill-neutral';
              const badgeText = sp.priority === 'must' ? '必刷' : sp.priority === 'high' ? '高频' : '加分';
              return `
                <div class="sprint-item ${done ? 'done' : ''}" data-sprint-id="${escapeHtml(sp.id)}">
                  <div class="sprint-check">${done ? '✓' : ''}</div>
                  <div style="flex:1;min-width:0;">
                    <div class="sprint-title">${formatRichText(sp.title)}</div>
                    <div class="sprint-desc">${formatRichText(sp.desc)}</div>
                    <div class="sprint-meta">
                      <span class="pill ${badgeCls}">${badgeText}</span>
                      <span class="pill pill-neutral">⏱ 预计 ${sp.durationMin || 25} 分钟</span>
                    </div>
                  </div>
                </div>
              `;
            })
            .join('')}
        </div>
      </div>

      <div style="display:flex;flex-direction:column;gap:18px;">
        <div class="card">
          <div class="card-header">
            <div>
              <h3 class="card-title">⏱ 极限专注番茄钟</h3>
              <p class="card-sub">本课程已累计专注 <strong>${course.progress.pomodoroMinutes || 0}</strong> 分钟</p>
            </div>
          </div>

          <div class="pomo-display">
            <div class="pomo-time" id="pomo-main-time">${pomoState.formatted}</div>
            <div class="pomo-status">${pomoState.running ? '🔥 专注冲刺中，远离手机！' : '选好一关任务，点击开始计时'}</div>
            <div class="pomo-controls">
              <button class="btn btn-primary" id="btn-pomo-toggle">${pomoState.running ? '⏸ 暂停' : '▶ 开始专注'}</button>
              <button class="btn btn-soft" id="btn-pomo-reset">↺ 重置</button>
            </div>
            <div class="pomo-presets">
              <button class="chip-btn" data-pomo-min="15">15 分钟速记</button>
              <button class="chip-btn" data-pomo-min="25">25 分钟标准</button>
              <button class="chip-btn" data-pomo-min="45">45 分钟刷卷</button>
            </div>
          </div>
        </div>

        <div class="card">
          <div class="card-header">
            <h3 class="card-title">⚡ 考前高效速通建议</h3>
          </div>
          <div style="font-size:13px;color:var(--text-secondary);display:flex;flex-direction:column;gap:8px;">
            <div>1. <strong>先看「考纲 & 一页纸」</strong>：只背标红「必考保命」考点，别一头扎进教材第一页。</div>
            <div>2. <strong>立刻切「刷题闯关」</strong>：主动做题提取的记忆留存率是死读 PPT 的 3 倍。</div>
            <div>3. <strong>考前 2 小时只看「错题 + 标红闪卡」</strong>：把时间全部压在最可能丢分的死角上。</div>
          </div>
        </div>
      </div>
    </div>
  `;

  renderMathIn(container);

  container.querySelector('#dash-go-cheatsheet')?.addEventListener('click', () => onNavigate('cheatsheet'));
  container.querySelector('#dash-go-quiz')?.addEventListener('click', () => onNavigate('quiz'));
  container.querySelector('#dash-export-report')?.addEventListener('click', () => onOpenPoster('report'));

  container.querySelector('#btn-edit-hours')?.addEventListener('click', () => {
    const val = prompt('请输入距离考试剩余小时数（例如 18）：', String(course.examHours));
    if (val !== null) {
      const n = Math.max(1, Math.min(720, parseInt(val, 10) || course.examHours));
      onUpdateExamHours(n);
    }
  });

  container.querySelectorAll('.sprint-item').forEach((el) => {
    el.addEventListener('click', () => {
      onToggleSprint(el.dataset.sprintId);
    });
  });

  container.querySelector('#btn-pomo-toggle')?.addEventListener('click', () => onPomoAction('toggle'));
  container.querySelector('#btn-pomo-reset')?.addEventListener('click', () => onPomoAction('reset'));
  container.querySelectorAll('[data-pomo-min]').forEach((btn) => {
    btn.addEventListener('click', () => onPomoAction('preset', Number(btn.dataset.pomoMin)));
  });
}
