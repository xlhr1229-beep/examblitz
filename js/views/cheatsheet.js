import { escapeHtml, formatRichText, renderMathIn } from '../mathRender.js';

export function renderCheatSheetView(container, ctx) {
  const { course, tierFilter, onFilterChange, onOpenPoster } = ctx;

  const filteredTopics =
    tierFilter === 'all' ? course.topics : course.topics.filter((t) => t.tier === tierFilter);

  const mustCount = course.topics.filter((t) => t.tier === 'must').length;
  const highCount = course.topics.filter((t) => t.tier === 'high').length;

  container.innerHTML = `
    <div class="toolbar-row no-print">
      <div class="filter-pills">
        <button class="filter-pill ${tierFilter === 'all' ? 'active' : ''}" data-tier="all">全部考点 (${course.topics.length})</button>
        <button class="filter-pill ${tierFilter === 'must' ? 'active' : ''}" data-tier="must">🔥 必考保命 (${mustCount})</button>
        <button class="filter-pill ${tierFilter === 'high' ? 'active' : ''}" data-tier="high">⚡ 高频冲刺 (${highCount})</button>
        <button class="filter-pill ${tierFilter === 'nice' ? 'active' : ''}" data-tier="nice">💡 补充加分</button>
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;">
        <button class="btn btn-soft btn-sm" id="btn-export-cs-poster">🖼 生成手机/小红书速记图</button>
        <button class="btn btn-primary btn-sm" id="btn-print-cs">🖨 打印 / 导出 A4 一页纸 PDF</button>
      </div>
    </div>

    <article class="cheatsheet-paper">
      <header class="paper-header">
        <div>
          <h2 class="paper-title">${escapeHtml(course.name)}</h2>
          <div class="paper-meta">ExamBlitz 考前急救一页纸 · 共 ${course.topics.length} 个核心考点 · ${course.formulas.length} 条速查公式 · ${course.pitfalls.length} 个防踩坑对比</div>
        </div>
        <div class="pill pill-primary">距考试 ${course.examHours} 小时</div>
      </header>

      <section class="paper-section">
        <h3 class="paper-section-title">01 · 分级考点地图 (Priority Syllabus Map)</h3>
        <div class="topics-grid">
          ${filteredTopics
            .map((topic) => {
              const tierCls = topic.tier === 'must' ? 'tier-must' : topic.tier === 'high' ? 'tier-high' : 'tier-nice';
              const pillCls = topic.tier === 'must' ? 'pill-must' : topic.tier === 'high' ? 'pill-high' : 'pill-primary';
              const label = topic.weight || (topic.tier === 'must' ? '必考保命' : topic.tier === 'high' ? '高频冲刺' : '补充');
              return `
                <div class="topic-card ${tierCls}">
                  <div class="topic-top">
                    <h4 class="topic-name">${formatRichText(topic.title)}</h4>
                    <span class="pill ${pillCls}">${escapeHtml(label)}</span>
                  </div>
                  <p class="topic-summary">${formatRichText(topic.summary)}</p>
                  ${topic.formula ? `<div class="topic-formula">${formatRichText(topic.formula)}</div>` : ''}
                  ${topic.examTip ? `<div class="topic-tip"><strong>⚡ 避坑/秒杀：</strong>${formatRichText(topic.examTip)}</div>` : ''}
                </div>
              `;
            })
            .join('')}
        </div>
      </section>

      ${
        course.formulas.length
          ? `
        <section class="paper-section">
          <h3 class="paper-section-title">02 · 一页纸核心公式与模型速查 (Formula & Key Models)</h3>
          <div class="formula-grid">
            ${course.formulas
              .map(
                (f) => `
              <div class="formula-box">
                <div class="formula-name">${formatRichText(f.name)}</div>
                <div class="formula-expr">${formatRichText(f.expr)}</div>
                <div class="formula-note">${formatRichText(f.note)}</div>
              </div>
            `
              )
              .join('')}
          </div>
        </section>
      `
          : ''
      }

      ${
        course.pitfalls.length
          ? `
        <section class="paper-section" style="margin-bottom:0;">
          <h3 class="paper-section-title">03 · 老师最爱挖的易错陷阱对比表 (Common Exam Traps)</h3>
          <table class="pitfalls-table">
            <thead>
              <tr>
                <th style="width:24%;">易混淆概念 / 题型</th>
                <th style="width:32%;">❌ 常见翻车踩坑</th>
                <th style="width:44%;">✅ 考场秒杀正解</th>
              </tr>
            </thead>
            <tbody>
              ${course.pitfalls
                .map(
                  (p) => `
                <tr>
                  <td><strong>${formatRichText(p.concept)}</strong></td>
                  <td style="color:#991b1b;">${formatRichText(p.trap)}</td>
                  <td style="color:#065f46;">${formatRichText(p.fix)}</td>
                </tr>
              `
                )
                .join('')}
            </tbody>
          </table>
        </section>
      `
          : ''
      }
    </article>
  `;

  renderMathIn(container);

  container.querySelectorAll('.filter-pill').forEach((btn) => {
    btn.addEventListener('click', () => onFilterChange(btn.dataset.tier));
  });

  container.querySelector('#btn-print-cs')?.addEventListener('click', () => {
    window.print();
  });

  container.querySelector('#btn-export-cs-poster')?.addEventListener('click', () => {
    onOpenPoster('cheatsheet');
  });
}
