import {
  loadCourses,
  saveCourses,
  getActiveCourseId,
  setActiveCourseId,
  loadSettings,
  saveSettings,
  isAIConfigured,
  normalizeCourse,
  exportCourseJson,
} from './storage.js';
import { parseUploadedFiles } from './fileParser.js';
import { generateCourseWithAI, generateLocalOfflineCourse, testAIConnection } from './aiService.js';
import { renderDashboardView } from './views/dashboard.js';
import { renderCheatSheetView } from './views/cheatsheet.js';
import { renderQuizView } from './views/quiz.js';
import { renderFlashcardsView } from './views/flashcards.js';
import { renderBattleReportPoster, renderCheatSheetPoster } from './poster.js';
import { playCorrectSound, playWrongSound, playCompleteSound } from './sound.js';
import { escapeHtml, renderMathIn } from './mathRender.js';
import { loadKatexAsync } from './lazyDeps.js';

// ============================================================================
// Application State
// ============================================================================

const state = {
  courses: loadCourses(),
  activeCourseId: null,
  activeTab: 'dashboard',
  settings: loadSettings(),

  // View sub-states
  tierFilter: 'all',
  quizState: { mode: 'all', index: 0, combo: 0, pickedMap: {} },
  fcState: { mode: 'all', index: 0, flipped: false },

  // Upload queue
  pendingFiles: [],

  // Pomodoro timer
  pomo: {
    totalSeconds: 25 * 60,
    remaining: 25 * 60,
    running: false,
    intervalId: null,
  },
};

state.activeCourseId = getActiveCourseId(state.courses);

function getActiveCourse() {
  return state.courses.find((c) => c.id === state.activeCourseId) || state.courses[0];
}

function persistCourses() {
  saveCourses(state.courses);
}

// ============================================================================
// Toast & Modals
// ============================================================================

function showToast(msg, type = 'info') {
  const wrap = document.getElementById('toast-container');
  const el = document.createElement('div');
  el.className = `toast ${type}`;
  el.textContent = msg;
  wrap.appendChild(el);
  setTimeout(() => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(6px)';
    el.style.transition = 'all 0.2s';
    setTimeout(() => el.remove(), 220);
  }, 3000);
}

function openModal(id) {
  document.getElementById(id)?.classList.remove('hidden');
}

function closeModal(id) {
  document.getElementById(id)?.classList.add('hidden');
}

function setLoading(show, title, desc) {
  const el = document.getElementById('loading-overlay');
  if (show) {
    if (title) document.getElementById('loading-title').textContent = title;
    if (desc) document.getElementById('loading-desc').textContent = desc;
    el.classList.remove('hidden');
  } else {
    el.classList.add('hidden');
  }
}

// ============================================================================
// Pomodoro Engine
// ============================================================================

function formatSeconds(sec) {
  const m = String(Math.floor(sec / 60)).padStart(2, '0');
  const s = String(sec % 60).padStart(2, '0');
  return `${m}:${s}`;
}

function updatePomoDisplays() {
  const formatted = formatSeconds(state.pomo.remaining);
  const mini = document.getElementById('mini-pomo-time');
  if (mini) mini.textContent = formatted;
  const main = document.getElementById('pomo-main-time');
  if (main) main.textContent = formatted;
}

function handlePomoAction(action, presetMinutes) {
  if (action === 'toggle') {
    if (state.pomo.running) {
      clearInterval(state.pomo.intervalId);
      state.pomo.running = false;
    } else {
      state.pomo.running = true;
      state.pomo.intervalId = setInterval(() => {
        state.pomo.remaining -= 1;
        if (state.pomo.remaining <= 0) {
          clearInterval(state.pomo.intervalId);
          state.pomo.running = false;
          const earnedMin = Math.round(state.pomo.totalSeconds / 60);
          state.pomo.remaining = state.pomo.totalSeconds;
          const course = getActiveCourse();
          if (course) {
            course.progress.pomodoroMinutes = (course.progress.pomodoroMinutes || 0) + earnedMin;
            persistCourses();
          }
          playCompleteSound();
          showToast(`🎉 完成 ${earnedMin} 分钟专注！已计入本课程累计时长`, 'success');
          renderAll();
        } else {
          updatePomoDisplays();
        }
      }, 1000);
    }
    renderActiveView();
  } else if (action === 'reset') {
    clearInterval(state.pomo.intervalId);
    state.pomo.running = false;
    state.pomo.remaining = state.pomo.totalSeconds;
    updatePomoDisplays();
    renderActiveView();
  } else if (action === 'preset' && presetMinutes) {
    clearInterval(state.pomo.intervalId);
    state.pomo.running = false;
    state.pomo.totalSeconds = presetMinutes * 60;
    state.pomo.remaining = presetMinutes * 60;
    updatePomoDisplays();
    renderActiveView();
  }
}

// ============================================================================
// Renderers
// ============================================================================

function renderSidebar() {
  const listEl = document.getElementById('course-list');
  listEl.innerHTML = state.courses
    .map((c) => {
      const active = c.id === state.activeCourseId;
      const done = c.progress.completedSprints.length;
      const total = c.sprintPlan.length || 1;
      const pct = Math.round((done / total) * 100);
      return `
        <div class="course-item ${active ? 'active' : ''}" data-course-id="${escapeHtml(c.id)}">
          <div style="min-width:0;flex:1;">
            <div class="course-item-title">${escapeHtml(c.name)}</div>
            <div class="course-item-meta">
              <span>⏰ ${c.examHours}h</span>
              <span>·</span>
              <span>通关 ${pct}%</span>
            </div>
          </div>
          ${
            state.courses.length > 1
              ? `<button class="course-item-del" data-del-course="${escapeHtml(c.id)}" title="删除课程">✕</button>`
              : ''
          }
        </div>
      `;
    })
    .join('');

  listEl.querySelectorAll('.course-item').forEach((el) => {
    el.addEventListener('click', (e) => {
      if (e.target.closest('[data-del-course]')) return;
      selectCourse(el.dataset.courseId);
      closeMobileSidebar();
    });
  });

  listEl.querySelectorAll('[data-del-course]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const id = btn.dataset.delCourse;
      if (!confirm('确定删除这门课程及其复习进度吗？')) return;
      state.courses = state.courses.filter((c) => c.id !== id);
      if (state.activeCourseId === id) {
        state.activeCourseId = state.courses[0]?.id || null;
        setActiveCourseId(state.activeCourseId);
      }
      persistCourses();
      renderAll();
      showToast('已删除课程');
    });
  });

  // Update AI Status pill
  const pill = document.getElementById('ai-status-pill');
  const txt = document.getElementById('ai-status-text');
  if (isAIConfigured(state.settings)) {
    pill.classList.add('connected');
    txt.textContent =
      state.settings.provider === 'gemini'
        ? `Gemini · ${state.settings.geminiModel}`
        : `已连 · ${state.settings.openaiModel}`;
  } else {
    pill.classList.remove('connected');
    txt.textContent = '演示模式（点设置配 AI）';
  }
}

function renderTopbar() {
  const course = getActiveCourse();
  if (!course) return;
  document.getElementById('active-course-title').textContent = course.name;
  document.getElementById('active-course-badges').innerHTML = `
    <span class="pill pill-neutral">${course.topics.length} 考点</span>
    <span class="pill pill-neutral">${course.quizzes.length} 模拟题</span>
    <span class="pill pill-neutral">${course.flashcards.length} 闪卡</span>
  `;

  const wrongCount = (course.progress.wrongQuizIds || []).length;
  const wrongBadge = document.getElementById('wrong-badge');
  if (wrongCount > 0) {
    wrongBadge.textContent = String(wrongCount);
    wrongBadge.classList.remove('hidden');
  } else {
    wrongBadge.classList.add('hidden');
  }

  document.querySelectorAll('.tab-btn').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.tab === state.activeTab);
  });
}

function renderActiveView() {
  const container = document.getElementById('view-container');
  const course = getActiveCourse();
  if (!course) return;

  if (state.activeTab === 'dashboard') {
    renderDashboardView(container, {
      course,
      pomoState: {
        running: state.pomo.running,
        formatted: formatSeconds(state.pomo.remaining),
      },
      onToggleSprint: (sprintId) => {
        const list = course.progress.completedSprints;
        const idx = list.indexOf(sprintId);
        if (idx >= 0) {
          list.splice(idx, 1);
        } else {
          list.push(sprintId);
          playCorrectSound(2);
        }
        persistCourses();
        renderAll();
      },
      onNavigate: (tab) => switchTab(tab),
      onUpdateExamHours: (hours) => {
        course.examHours = hours;
        persistCourses();
        renderAll();
        showToast(`倒计时已更新为 ${hours} 小时`, 'success');
      },
      onOpenPoster: (kind) => openPosterModal(kind),
      onPomoAction: handlePomoAction,
    });
  } else if (state.activeTab === 'cheatsheet') {
    renderCheatSheetView(container, {
      course,
      tierFilter: state.tierFilter,
      onFilterChange: (tier) => {
        state.tierFilter = tier;
        renderActiveView();
      },
      onOpenPoster: (kind) => openPosterModal(kind),
    });
  } else if (state.activeTab === 'quiz') {
    renderQuizView(container, {
      course,
      quizState: state.quizState,
      onSetMode: (mode) => {
        state.quizState.mode = mode;
        state.quizState.index = 0;
        renderActiveView();
      },
      onSelectOption: (q, optIndex) => {
        state.quizState.pickedMap[q.id] = optIndex;
        const ok = optIndex === q.answerIndex;
        course.progress.answeredQuizMap[q.id] = ok;

        const wrongIds = course.progress.wrongQuizIds;
        if (ok) {
          state.quizState.combo += 1;
          if (state.quizState.combo > (course.progress.maxCombo || 0)) {
            course.progress.maxCombo = state.quizState.combo;
          }
          const wIdx = wrongIds.indexOf(q.id);
          if (wIdx >= 0) {
            wrongIds.splice(wIdx, 1);
            showToast('✅ 错题已攻克，移出急救箱！', 'success');
          }
          playCorrectSound(state.quizState.combo);
        } else {
          state.quizState.combo = 0;
          if (!wrongIds.includes(q.id)) wrongIds.push(q.id);
          playWrongSound();
        }
        persistCourses();
        renderTopbar();
        renderActiveView();
      },
      onPrev: () => {
        state.quizState.index = Math.max(0, state.quizState.index - 1);
        renderActiveView();
      },
      onNext: (total) => {
        state.quizState.index = total > 0 ? (state.quizState.index + 1) % total : 0;
        renderActiveView();
      },
      onResetQuiz: () => {
        state.quizState.pickedMap = {};
        state.quizState.combo = 0;
        state.quizState.index = 0;
        renderActiveView();
        showToast('已重置本轮作答记录');
      },
    });
  } else if (state.activeTab === 'flashcards') {
    renderFlashcardsView(container, {
      course,
      fcState: state.fcState,
      onSetMode: (mode) => {
        state.fcState.mode = mode;
        state.fcState.index = 0;
        state.fcState.flipped = false;
        renderActiveView();
      },
      onFlip: () => {
        state.fcState.flipped = !state.fcState.flipped;
        renderActiveView();
      },
      onJump: (delta, total) => {
        if (!total) return;
        state.fcState.index = (state.fcState.index + delta + total) % total;
        state.fcState.flipped = false;
        renderActiveView();
      },
      onRate: (cardId, rating, total) => {
        course.progress.flashcardRatings[cardId] = rating;
        if (rating === 'good') playCorrectSound(1);
        persistCourses();
        state.fcState.flipped = false;
        if (state.fcState.mode === 'urgent' && rating === 'good') {
          state.fcState.index = Math.min(state.fcState.index, Math.max(0, total - 2));
        } else if (total > 0) {
          state.fcState.index = (state.fcState.index + 1) % total;
        }
        renderActiveView();
      },
    });
  }
}

function renderAll() {
  renderSidebar();
  renderTopbar();
  renderActiveView();
}

function selectCourse(id) {
  state.activeCourseId = id;
  setActiveCourseId(id);
  state.tierFilter = 'all';
  state.quizState = { mode: 'all', index: 0, combo: 0, pickedMap: {} };
  state.fcState = { mode: 'all', index: 0, flipped: false };
  renderAll();
}

function switchTab(tab) {
  state.activeTab = tab;
  renderTopbar();
  renderActiveView();
}

// ============================================================================
// Poster Modal
// ============================================================================

let currentPosterName = 'examblitz-card.png';

function openPosterModal(kind) {
  const course = getActiveCourse();
  if (!course) return;
  const canvas = document.getElementById('poster-canvas');
  const titleEl = document.getElementById('poster-modal-title');
  if (kind === 'cheatsheet') {
    titleEl.textContent = '考前急救一页纸 · 高清手机速记图';
    renderCheatSheetPoster(canvas, course);
    currentPosterName = `${course.name}-cheatsheet.png`;
  } else {
    titleEl.textContent = '期末通关战绩卡 · 打卡分享图';
    renderBattleReportPoster(canvas, course);
    currentPosterName = `${course.name}-report.png`;
  }
  openModal('modal-poster');
}

// ============================================================================
// Upload & Generation Flow
// ============================================================================

function renderFileChips() {
  const list = document.getElementById('file-chip-list');
  list.innerHTML = state.pendingFiles
    .map(
      (f, idx) => `
      <span class="file-chip">
        <span>${f.type.startsWith('image/') ? '🖼' : '📄'} ${escapeHtml(f.name)}</span>
        <span style="color:var(--text-muted);">(${(f.size / 1024).toFixed(0)} KB)</span>
        <button data-remove-file="${idx}" title="移除">✕</button>
      </span>
    `
    )
    .join('');

  list.querySelectorAll('[data-remove-file]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.pendingFiles.splice(Number(btn.dataset.removeFile), 1);
      renderFileChips();
    });
  });
}

function addFiles(fileList) {
  for (const file of Array.from(fileList)) {
    state.pendingFiles.push(file);
  }
  renderFileChips();
  // Auto-fill course name from first file if empty
  const nameInput = document.getElementById('in-course-name');
  if (!nameInput.value.trim() && state.pendingFiles.length > 0) {
    nameInput.value = state.pendingFiles[0].name.replace(/\.[^.]+$/, '');
  }
}

async function handleGenerateCourse(useAI) {
  const courseName = document.getElementById('in-course-name').value.trim();
  const examHours = Number(document.getElementById('in-exam-hours').value) || 36;
  const targetLevel = document.getElementById('in-target-level').value;
  const currentBase = document.getElementById('in-current-base').value;
  const outputLang = document.getElementById('in-output-lang').value;
  const rawText = document.getElementById('in-raw-text').value.trim();

  if (!courseName) {
    showToast('请先输入课程名称', 'error');
    return;
  }
  if (state.pendingFiles.length === 0 && !rawText) {
    showToast('请至少上传一份 PDF/图片文件，或粘贴一段复习文字', 'error');
    return;
  }

  if (useAI && !isAIConfigured(state.settings)) {
    showToast('请先配置 AI API Key（或点左侧「快速本地离线解析」试体验）', 'error');
    openSettingsModal();
    return;
  }

  const meta = { courseName, examHours, targetLevel, currentBase, outputLang };

  try {
    setLoading(
      true,
      useAI ? 'AI 正在深度阅读课件与公式...' : '正在本地离线解析文本结构...',
      useAI
        ? '正在提炼必考分级地图、一页纸公式表、模拟真题与闪电翻卡（约 15~40 秒）'
        : '正在快速提取章节段落与速记卡片框架'
    );

    const parsedFiles = await parseUploadedFiles(state.pendingFiles);
    if (parsedFiles.warnings.length > 0) {
      showToast(parsedFiles.warnings[0]);
    }

    const rawCourse = useAI
      ? await generateCourseWithAI(state.settings, meta, parsedFiles, rawText)
      : generateLocalOfflineCourse(meta, parsedFiles, rawText);

    const course = normalizeCourse(rawCourse);
    state.courses.unshift(course);
    persistCourses();

    // Reset upload modal inputs
    state.pendingFiles = [];
    renderFileChips();
    document.getElementById('in-course-name').value = '';
    document.getElementById('in-raw-text').value = '';

    closeModal('modal-upload');
    selectCourse(course.id);
    switchTab('cheatsheet');
    playCompleteSound();
    showToast(`⚡ 《${course.name}》期末速通包已生成！`, 'success');
  } catch (err) {
    console.error(err);
    showToast(err.message || '生成失败，请检查网络或 API 设置', 'error');
  } finally {
    setLoading(false);
  }
}

// ============================================================================
// Settings Modal
// ============================================================================

function syncSettingsProviderUI() {
  const provider = document.getElementById('set-provider').value;
  document.getElementById('settings-gemini-fields').classList.toggle('hidden', provider !== 'gemini');
  document.getElementById('settings-openai-fields').classList.toggle('hidden', provider !== 'openai');
}

function openSettingsModal() {
  document.getElementById('set-provider').value = state.settings.provider;
  document.getElementById('set-gemini-model').value = state.settings.geminiModel;
  document.getElementById('set-gemini-key').value = state.settings.geminiKey;
  document.getElementById('set-openai-base').value = state.settings.openaiBase;
  document.getElementById('set-openai-model').value = state.settings.openaiModel;
  document.getElementById('set-openai-key').value = state.settings.openaiKey;
  syncSettingsProviderUI();
  openModal('modal-settings');
}

function readSettingsForm() {
  return {
    provider: document.getElementById('set-provider').value,
    geminiModel: document.getElementById('set-gemini-model').value,
    geminiKey: document.getElementById('set-gemini-key').value.trim(),
    openaiBase: document.getElementById('set-openai-base').value.trim(),
    openaiModel: document.getElementById('set-openai-model').value.trim(),
    openaiKey: document.getElementById('set-openai-key').value.trim(),
  };
}

// ============================================================================
// Mobile Sidebar & Global Events
// ============================================================================

function openMobileSidebar() {
  document.getElementById('sidebar').classList.add('open');
  document.getElementById('sidebar-backdrop').classList.add('open');
}

function closeMobileSidebar() {
  document.getElementById('sidebar').classList.remove('open');
  document.getElementById('sidebar-backdrop').classList.remove('open');
}

function bindGlobalEvents() {
  // Tabs
  document.querySelectorAll('.tab-btn').forEach((btn) => {
    btn.addEventListener('click', () => switchTab(btn.dataset.tab));
  });

  // Mobile sidebar
  document.getElementById('btn-open-sidebar')?.addEventListener('click', openMobileSidebar);
  document.getElementById('btn-close-sidebar')?.addEventListener('click', closeMobileSidebar);
  document.getElementById('sidebar-backdrop')?.addEventListener('click', closeMobileSidebar);

  // Quick pomodoro jump
  document.getElementById('btn-open-pomo')?.addEventListener('click', () => switchTab('dashboard'));

  // Modal close buttons
  document.querySelectorAll('[data-close-modal]').forEach((btn) => {
    btn.addEventListener('click', () => closeModal(btn.dataset.closeModal));
  });
  document.querySelectorAll('.modal-overlay').forEach((overlay) => {
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) overlay.classList.add('hidden');
    });
  });

  // Upload modal trigger & dropzone
  document.getElementById('btn-new-course')?.addEventListener('click', () => {
    const warn = document.getElementById('upload-warning');
    if (!isAIConfigured(state.settings)) {
      warn.textContent =
        '提示：当前尚未配置 AI Key。你可以点击左下角「AI 设置」填入 Gemini / DeepSeek Key 解锁全自动出题，也可以直接点下方「快速本地离线解析」先体验流程。';
      warn.classList.remove('hidden');
    } else {
      warn.classList.add('hidden');
    }
    openModal('modal-upload');
  });

  const dropzone = document.getElementById('dropzone');
  const fileInput = document.getElementById('in-files');
  dropzone.addEventListener('click', () => fileInput.click());
  fileInput.addEventListener('change', (e) => {
    addFiles(e.target.files);
    fileInput.value = '';
  });
  dropzone.addEventListener('dragover', (e) => {
    e.preventDefault();
    dropzone.classList.add('dragover');
  });
  dropzone.addEventListener('dragleave', () => dropzone.classList.remove('dragover'));
  dropzone.addEventListener('drop', (e) => {
    e.preventDefault();
    dropzone.classList.remove('dragover');
    addFiles(e.dataTransfer.files);
  });

  document.getElementById('btn-generate-ai')?.addEventListener('click', () => handleGenerateCourse(true));
  document.getElementById('btn-generate-local')?.addEventListener('click', () => handleGenerateCourse(false));

  // Settings modal
  document.getElementById('btn-open-settings')?.addEventListener('click', openSettingsModal);
  document.getElementById('set-provider')?.addEventListener('change', syncSettingsProviderUI);

  document.querySelectorAll('[data-preset-base]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.getElementById('set-openai-base').value = btn.dataset.presetBase;
      document.getElementById('set-openai-model').value = btn.dataset.presetModel;
    });
  });

  document.getElementById('btn-save-settings')?.addEventListener('click', () => {
    state.settings = readSettingsForm();
    saveSettings(state.settings);
    closeModal('modal-settings');
    renderSidebar();
    showToast('AI 设置已保存到本地浏览器', 'success');
  });

  document.getElementById('btn-clear-key')?.addEventListener('click', () => {
    state.settings.geminiKey = '';
    state.settings.openaiKey = '';
    saveSettings(state.settings);
    closeModal('modal-settings');
    renderSidebar();
    showToast('已清除 API Key，恢复演示体验模式');
  });

  document.getElementById('btn-test-ai')?.addEventListener('click', async () => {
    const temp = readSettingsForm();
    const btn = document.getElementById('btn-test-ai');
    btn.disabled = true;
    btn.textContent = '测试中...';
    try {
      const msg = await testAIConnection(temp);
      showToast(`✅ ${msg}`, 'success');
    } catch (err) {
      showToast(`❌ ${err.message}`, 'error');
    } finally {
      btn.disabled = false;
      btn.textContent = '测试连接';
    }
  });

  // Share / Export / Import Course JSON
  document.getElementById('btn-export-json')?.addEventListener('click', () => {
    const course = getActiveCourse();
    if (!course) return;
    exportCourseJson(course);
    showToast('已导出课程分享包（.json），发给室友点击「导入」即可一起复习！', 'success');
  });

  const importInput = document.getElementById('input-import-json');
  document.getElementById('btn-import-json')?.addEventListener('click', () => importInput.click());
  importInput.addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const parsed = JSON.parse(await file.text());
      const course = normalizeCourse({ ...parsed, id: `imported-${Date.now()}` });
      state.courses.unshift(course);
      persistCourses();
      selectCourse(course.id);
      showToast(`成功导入课程：《${course.name}》`, 'success');
    } catch {
      showToast('导入失败：文件不是有效的 ExamBlitz JSON 包', 'error');
    } finally {
      importInput.value = '';
    }
  });

  // Poster download
  document.getElementById('btn-download-poster')?.addEventListener('click', () => {
    const canvas = document.getElementById('poster-canvas');
    const link = document.createElement('a');
    link.download = currentPosterName.replace(/[\\/:*?"<>|]+/g, '_');
    link.href = canvas.toDataURL('image/png');
    link.click();
    showToast('已下载高清 PNG 图片！', 'success');
  });

  // Keyboard shortcuts for Quiz & Flashcards
  window.addEventListener('keydown', (e) => {
    const tag = document.activeElement?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    if (!document.querySelector('.modal-overlay:not(.hidden)')) {
      if (state.activeTab === 'quiz') {
        const idx = ['1', '2', '3', '4'].indexOf(e.key);
        if (idx >= 0) {
          const btn = document.querySelector(`.quiz-opt[data-opt-index="${idx}"]`);
          if (btn && !btn.disabled) btn.click();
        } else if (e.key === 'Enter' || e.key === 'ArrowRight') {
          document.getElementById('btn-quiz-next')?.click();
        } else if (e.key === 'ArrowLeft') {
          document.getElementById('btn-quiz-prev')?.click();
        }
      } else if (state.activeTab === 'flashcards') {
        if (e.code === 'Space') {
          e.preventDefault();
          document.getElementById('btn-fc-flip')?.click();
        } else if (e.key === '1') {
          document.querySelector('[data-fc-rate="hard"]')?.click();
        } else if (e.key === '2') {
          document.querySelector('[data-fc-rate="vague"]')?.click();
        } else if (e.key === '3') {
          document.querySelector('[data-fc-rate="good"]')?.click();
        } else if (e.key === 'ArrowRight') {
          document.getElementById('btn-fc-next')?.click();
        } else if (e.key === 'ArrowLeft') {
          document.getElementById('btn-fc-prev')?.click();
        }
      }
    }
  });
}

// ============================================================================
// Boot
// ============================================================================

bindGlobalEvents();
renderAll();
updatePomoDisplays();

// Load KaTeX asynchronously in the background without ever blocking initial page load
loadKatexAsync(() => {
  const vc = document.getElementById('view-container');
  if (vc) renderMathIn(vc);
});
