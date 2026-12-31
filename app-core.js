// Lumina v40 — Core State, Storage, Sync & Dashboard
const GITHUB_CONFIG = {
owner: 'lumina-design2025',
repo: 'lumina-',
branch: 'main',
folders: {
anatomy: '1. anatomy',
oral: '2. oral',
pathology: '3. pathology',
microbiology: '4. microbiology'
}
};
const AUDIO_EXTENSIONS = ['.mp3', '.m4a', '.wav', '.ogg', '.aac', '.webm', '.opus', '.flac', '.3gp', '.amr'];
const VIDEO_EXTENSIONS = ['.mp4', '.m4v', '.mov', '.ogv', '.mkv', '.avi', '.mpeg', '.mpg', '.wmv', '.flv', '.ts'];
const VIDEO_PLAYBACK_SPEEDS = [0.75, 1, 1.25, 1.5, 1.75, 2];
const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];
const SUBJECT_SVGS = {
anatomy: '<svg class="svg-ic" viewBox="0 0 24 24"><circle cx="12" cy="5" r="3"/><path d="M6.5 8a2 2 0 0 0-1.905 1.46L2.1 18.5A2 2 0 0 0 4 21h16a2 2 0 0 0 1.925-2.54L19.4 9.5A2 2 0 0 0 17.48 8Z"/></svg>',
oral: '<svg class="svg-ic" viewBox="0 0 24 24"><path d="M12 3C8.5 3 6 5.5 6 8.5c0 2.5 1 4.5 1.5 7.5.4 2.5 1 5 2.2 5s1.5-3.5 2.3-3.5 1.1 3.5 2.3 3.5 1.8-2.5 2.2-5c.5-3 1.5-5 1.5-7.5C18 5.5 15.5 3 12 3z"/></svg>',
pathology: '<svg class="svg-ic" viewBox="0 0 24 24"><path d="M6 18h8"/><path d="M3 22h18"/><path d="M14 22a7 7 0 1 0 0-14h-1"/><path d="M9 14h2"/><path d="M9 12a2 2 0 0 1-2-2V6h6v4a2 2 0 0 1-2 2Z"/></svg>',
microbiology: '<svg class="svg-ic" viewBox="0 0 24 24"><circle cx="12" cy="12" r="5"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3m-2.93-7.07-2.12 2.12M7.05 16.95l-2.12 2.12m0-14.14 2.12 2.12m9.9 9.9 2.12 2.12"/></svg>'
};
const SUBJECTS = [
{ id: 'anatomy', name: 'Anatomy', en: 'Head & Neck Anatomy', color: '#0d9488', desc: 'Head & Neck Anatomy' },
{ id: 'oral', name: 'Oral', en: 'Oral Biology & Physiology', color: '#0284c7', desc: 'Oral Biology & Physiology' },
{ id: 'pathology', name: 'Pathology', en: 'General Pathology', color: '#be123c', desc: 'General Pathology' },
{ id: 'microbiology', name: 'Microbiology', en: 'General Microbiology', color: '#6d28d9', desc: 'General Microbiology' }
];
const SUBJECTS_BY_ID = Object.fromEntries(SUBJECTS.map(s => [s.id, s]));
let currentVaultId = '';
let currentSubject = null;
let currentTab = 'files';
let currentCategory = 'lectures';
let currentLectureSub = 'lectures';
let currentTagFilter = '';
let currentSortOrder = 'desc';
let db = null;
let localItems = [];
let githubItems = [];
let allItems = [];
let isInitialSyncing = true;
let latestTreeSha = '';
let recentCommitTimesMap = {};
let seenFileTimesMap = {};
let isRecentSyncInFlight = false;
let pendingItem = null;
let linkTargetTab = 'files';
const activeDownloadIds = new Set();
let pendingIosDownload = null;
let previewObjectUrls = [];
let currentAudioObj = null;
let currentPlayingId = null;
let currentAudioUrl = '';
let currentPlaybackRate = 1;
let audioRequestSeq = 0;
let splitRequestSeq = { left: 0, right: 0 };
let audioWatchdogTimer = null;
let audioUserPaused = false;
let audioFocusRetryTimer = null;
let audioFocusRetryCount = 0;
let isStartingQuiz = false;
let previewRequestSeq = 0;
let pomoEndTime = 0;
let quizExamEndTime = 0;
let deferredInstallPrompt = null;
let completedMap = {};
let highYieldMap = {};
let audioProgressMap = {};
let videoProgressMap = {};
let offlineSavedIds = {};
let notesMap = {};
let sketchesMap = {};
let bookmarksMap = {};
let quizHistoryMap = {};
let examDatesMap = {};
let mistakeBankMap = {};
let gpaCourses = [];
let scratchpadText = '';
let scratchpadImage = '';
let comparisonTablesMap = {};
let megaPresetsMap = {};
let pendingBookmark = null;
let pdfBookmarksMap = {};
let dailyActivityMap = {};
let subjectOrderIds = ['anatomy', 'oral', 'pathology', 'microbiology'];
let customOrderMap = {};
let audioClipsMap = {};
let slideAudioLinksMap = {};
let recentHistoryExpanded = false;
let recentHistoryFilterSub = 'all';
let recentHistoryLimit = 30;
let splitSyncLocked = false;
let splitSyncingGuard = false;
let pinnedItemIds = [];
let pinnedBarCollapsed = false;
let subjectLastTabMap = {};
let streakRestDays = [];
let currentAccentColor = 'teal';
let compactDensityMode = false;
let listScrollMemory = {};
let pendingBackupImportData = null;
let audioSkipStep = 10;
let audioPlayQueue = [];
let studyFontScale = 1.0;
let warmDimEnabled = false;
let leftHandedMode = false;
let focusTimerMode = 'pomodoro';
let swRunning = false;
let swElapsedSec = 0;
let swStartedAt = 0;
let swInterval = null;
let ambientNoiseType = 'off';
let ambientNoiseVol = 0.35;
let ambientAudioCtx = null;
let ambientGainNode = null;
let ambientSourceNode = null;
let hold2xPrevRate = null;
let hold2xTargetEl = null;
let isBatchOfflineRunning = false;
let batchOfflineCancel = false;
let fcState = null;
let studyTouchLocked = false;
let splitViewActive = false;
let voiceBoostEnabled = false;
let boostAudioCtx = null;
let boostFilterNode = null;
let boostGainNode = null;
let boostConnectedToEl = null;
let bgAudioElement = null;
let abLoopState = { itemId: null, a: null, b: null };
let sleepTimerTimeout = null;
let sleepTimerMins = 0;
const POMO_RING_R = 92;
const POMO_RING_C = 2 * Math.PI * POMO_RING_R;
const POMO_DIAL_STUDY_MAX = 90;
const POMO_DIAL_BASE_SCALE = 105;
let pomoStudyMins = 25;
let pomoBreakMins = 5;
let pomoPhase = 'study';
let pomoAutoBreak = true;
let pomoSessionsCompleted = 0;
let pomoTotalSec = 25 * 60;
let pomoRemainingSec = 25 * 60;
let pomoRunning = false;
let pomoInterval = null;
let pomoDialDragging = false;
let pomoDialInitialized = false;
let draftQuestions = [];
let draftQuestionImageData = '';
let quizImageZoomPct = 100;
let activeQuiz = null;
let activeQuizAnswers = {};
let activeQuizFlagged = {};
let quizShuffleQuestions = false;
let quizShuffleOptions = false;
let quizShowExplanations = true;
let quizExamMode = false;
let quizCustomDurationMins = 0;
let pendingQuizSetup = null;
let quizExamSubmitted = false;
let quizExamTimerSec = 0;
let quizExamInterval = null;
let quizFilterFlaggedOnly = false;
let questionsPerPage = 6;
let currentQuizPage = 1;
let quizSessionOpenedAt = 0;
let quizElapsedTicker = null;
let pendingRestoreQuizId = null;
let megaSelectedIdsBySubject = {};
let megaPerQuizCountsBySubject = {};
let megaPerQuizDiffBySubject = {};
let megaLectureSearchQuery = '';
let mediaRecorder = null;
let recordedChunks = [];
let recStream = null;
let recTimerInterval = null;
let recSeconds = 0;
let recPaused = false;
let audioCtx = null;
let analyser = null;
let waveAnimFrame = null;

let currentLang = 'ar';
let luminaLangObserver = null;
function isEnglishUI() { return currentLang === 'en'; }
function getUiLocale() { return isEnglishUI() ? 'en-US' : 'ar-JO'; }
let luminaEnPackPromise = null;
function clearLangBootMask() {
try { document.documentElement.classList.remove('lumina-lang-booting'); } catch (e) {}
}
function ensureEnglishPackLoaded() {
if (window.__LUMINA_I18N_EN_LOADED__ && window.EN_EXACT_MAP && window.EN_PATTERNS) {
return Promise.resolve(true);
}
if (luminaEnPackPromise) return luminaEnPackPromise;
luminaEnPackPromise = new Promise((resolve) => {
try {
const existing = document.querySelector('script[src*="app-i18n-en.js"]');
if (existing) {
if (window.__LUMINA_I18N_EN_LOADED__ && window.EN_EXACT_MAP && window.EN_PATTERNS) {
resolve(true);
return;
}
existing.addEventListener('load', () => resolve(true), { once: true });
existing.addEventListener('error', () => { luminaEnPackPromise = null; resolve(false); }, { once: true });
setTimeout(() => {
if (window.__LUMINA_I18N_EN_LOADED__ && window.EN_EXACT_MAP) resolve(true);
else { luminaEnPackPromise = null; resolve(false); }
}, 3000);
return;
}
const s = document.createElement('script');
s.src = './app-i18n-en.js?v=v40';
s.async = true;
s.onload = () => resolve(true);
s.onerror = () => { luminaEnPackPromise = null; resolve(false); };
document.head.appendChild(s);
} catch (e) {
luminaEnPackPromise = null;
resolve(false);
}
});
return luminaEnPackPromise;
}
function translateUiText(raw) {
if (typeof raw !== 'string' || !raw || !/[\u0600-\u06FF]/.test(raw)) return raw;
const exactMap = window.EN_EXACT_MAP;
const patterns = window.EN_PATTERNS;
if (!exactMap || !patterns) return raw;
const lead = raw.match(/^\s*/)[0];
const trail = raw.match(/\s*$/)[0];
const core = raw.trim();
if (Object.prototype.hasOwnProperty.call(exactMap, core)) {
return lead + exactMap[core] + trail;
}
for (let i = 0; i < patterns.length; i++) {
const re = patterns[i][0];
const rep = patterns[i][1];
if (re.test(core)) {
const out = core.replace(re, rep);
if (out !== core) {
const nested = /[\u0600-\u06FF]/.test(out) ? out.replace(' • تخزين محمي ✓', ' • Protected Storage ✓').replace('SW قديم (حدّث مرتين)', 'Old SW (Refresh twice)').replace('SW غير مسجّل بعد', 'SW not registered yet').replace(/SW (v\d+) نشط ✓/, 'SW $1 active ✓').replace(' • catalog.json: غير متاح', ' • catalog.json: unavailable') : out;
return lead + nested + trail;
}
}
}
return raw;
}
function luminaConfirm(msg) {
return window.confirm(isEnglishUI() ? translateUiText(msg) : msg);
}
function luminaPrompt(msg, defVal) {
return window.prompt(
isEnglishUI() ? translateUiText(msg) : msg,
isEnglishUI() ? translateUiText(defVal || '') : defVal
);
}
const SKIP_I18N_SELECTOR = 'script,style,noscript,.saved-note-body,.q-text,.q-opt-btn,.q-explanation,.fc-main-text,.fc-answer-box,.item-title,#previewTitle,#activeQuizTitle,#miniPlayerTitle,.preview-text-box,.q-image-caption';
function isInsideUserContent(node) {
let el = node && node.nodeType === 1 ? node : (node && node.parentElement);
if (!el || typeof el.closest !== 'function') return false;
if (el.tagName === 'TEXTAREA' || el.tagName === 'SCRIPT' || el.tagName === 'STYLE') return true;
return !!el.closest(SKIP_I18N_SELECTOR);
}
function applyLanguageToNode(root, toEn) {
if (!root) return;
const attrs = [['title', 'luminaArTitle'], ['placeholder', 'luminaArPlaceholder'], ['aria-label', 'luminaArAria']];
const processEl = (el) => {
if (!el || el.nodeType !== 1) return;
const tag = el.tagName;
if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'SVG' || tag === 'PATH') return;
if (el.id === 'langToggleBtn' || el.id === 'langToggleCode') return;
for (let i = 0; i < attrs.length; i++) {
const aName = attrs[i][0];
const dKey = attrs[i][1];
if (!el.hasAttribute(aName)) continue;
if (toEn) {
const cur = el.getAttribute(aName) || '';
if (/[\u0600-\u06FF]/.test(cur)) {
const translated = translateUiText(cur);
if (translated !== cur) {
if (el.dataset[dKey] === undefined) el.dataset[dKey] = cur;
el.setAttribute(aName, translated);
}
}
} else if (el.dataset && el.dataset[dKey] !== undefined) {
el.setAttribute(aName, el.dataset[dKey]);
delete el.dataset[dKey];
}
}
};
if (root.nodeType === 1) processEl(root);
if (root.querySelectorAll) {
root.querySelectorAll('[title],[placeholder],[aria-label]').forEach(processEl);
}
try {
const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
let tNode;
while ((tNode = walker.nextNode())) {
if (isInsideUserContent(tNode)) continue;
if (toEn) {
const cur = tNode.nodeValue || '';
if (!/[\u0600-\u06FF]/.test(cur)) continue;
const translated = translateUiText(cur);
if (translated !== cur) {
if (tNode._luminaAr === undefined) tNode._luminaAr = cur;
tNode.nodeValue = translated;
}
} else if (tNode._luminaAr !== undefined) {
tNode.nodeValue = tNode._luminaAr;
delete tNode._luminaAr;
}
}
} catch (e) {}
}
let luminaLangObserverActive = false;
function ensureLangObserver() {
if (typeof MutationObserver === 'undefined' || !document.body) return;
if (!luminaLangObserver) {
luminaLangObserver = new MutationObserver((mutations) => {
if (!isEnglishUI()) return;
for (let i = 0; i < mutations.length; i++) {
const m = mutations[i];
if (m.type === 'childList') {
m.addedNodes.forEach(n => {
if (n.nodeType === 1) applyLanguageToNode(n, true);
else if (n.nodeType === 3 && !isInsideUserContent(n)) {
const cur = n.nodeValue || '';
if (/[\u0600-\u06FF]/.test(cur)) {
const tr = translateUiText(cur);
if (tr !== cur) { if (n._luminaAr === undefined) n._luminaAr = cur; n.nodeValue = tr; }
}
}
});
} else if (m.type === 'characterData' && m.target && !isInsideUserContent(m.target)) {
const cur = m.target.nodeValue || '';
if (/[\u0600-\u06FF]/.test(cur)) {
const tr = translateUiText(cur);
if (tr !== cur) { if (m.target._luminaAr === undefined) m.target._luminaAr = cur; m.target.nodeValue = tr; }
}
}
}
});
}
if (isEnglishUI()) {
if (!luminaLangObserverActive) {
luminaLangObserver.observe(document.body, { childList: true, subtree: true, characterData: true });
luminaLangObserverActive = true;
}
} else if (luminaLangObserverActive) {
luminaLangObserver.disconnect();
luminaLangObserverActive = false;
}
}
function updateLangButtonUI() {
const btn = document.getElementById('langToggleBtn');
const code = document.getElementById('langToggleCode');
const isEn = isEnglishUI();
if (code) code.textContent = isEn ? 'ع' : 'EN';
if (btn) {
btn.classList.toggle('is-en', isEn);
btn.title = isEn ? 'التبديل إلى العربية — Switch to Arabic' : 'التبديل إلى الإنجليزية — Switch to English';
btn.setAttribute('aria-label', isEn ? 'Switch language to Arabic' : 'Switch language to English');
}
}
function applyLanguageRefreshUI(isEn, notify) {
ensureLangObserver();
applyLanguageToNode(document.body, isEn);
applyComfortPreferencesUI();
updateSortOrderUI();
updatePomodoroUI();
updateStopwatchUI();
updateMiniQueueUI();
if (allItems.length) {
renderDashboard();
if (currentSubject) renderSubjectView();
if (activeQuiz) { updateQuizControlButtons(); renderActiveQuiz(); }
refreshSearchIfActive();
}
if (document.getElementById('luminaGuideModal') && document.getElementById('luminaGuideModal').classList.contains('open')) {
renderGuideModalPage();
}
if (document.getElementById('flashcardsModal') && document.getElementById('flashcardsModal').classList.contains('open')) {
renderFlashcardView();
}
if (document.getElementById('weeklySummaryModal') && document.getElementById('weeklySummaryModal').classList.contains('open')) {
openWeeklySummaryModal();
}
if (document.getElementById('backupModal') && document.getElementById('backupModal').classList.contains('open')) {
updateOfflineStorageStats();
runSpeedAndSwDiagnostics(false);
}
if (isEn) applyLanguageToNode(document.body, true);
if (notify) {
showToast(isEn ? 'Switched to English ✓' : 'تم التبديل إلى العربية ✓');
}
}
function setAppLanguage(lang, notify = true) {
currentLang = (lang === 'en') ? 'en' : 'ar';
safeStorageSet('lumina_lang', currentLang);
const isEn = isEnglishUI();
document.documentElement.lang = isEn ? 'en' : 'ar';
document.documentElement.dir = isEn ? 'ltr' : 'rtl';
document.title = isEn ? 'Lumina | Dental Study Vault' : 'Lumina | خزنة طب الأسنان الدراسية';
updateLangButtonUI();
if (isEn && !(window.__LUMINA_I18N_EN_LOADED__ && window.EN_EXACT_MAP && window.EN_PATTERNS)) {
ensureEnglishPackLoaded().then((ok) => {
if (currentLang !== 'en') { clearLangBootMask(); return; }
if (!ok) {
clearLangBootMask();
if (notify) showToast('تعذر تحميل حزمة اللغة الإنجليزية — تحقق من الاتصال');
return;
}
applyLanguageRefreshUI(true, notify);
clearLangBootMask();
});
return;
}
applyLanguageRefreshUI(isEn, notify);
clearLangBootMask();
}
function initLanguage() {
const saved = safeStorageGet('lumina_lang', 'ar');
setAppLanguage(saved === 'en' ? 'en' : 'ar', false);
}
function toggleAppLanguage() {
setAppLanguage(isEnglishUI() ? 'ar' : 'en', true);
}

function toggleStudyTouchLock() {
studyTouchLocked = !studyTouchLocked;
const btn = document.getElementById('studyLockBtn');
const banner = document.getElementById('studyLockBanner');
if (btn) btn.classList.toggle('locked', studyTouchLocked);
if (banner) banner.classList.toggle('hidden', !studyTouchLocked);
showToast(studyTouchLocked ? 'تم تفعيل قفل التعديل العرضي' : 'تم فتح قفل التعديل');
}
function guardTouchLock() {
if (studyTouchLocked) {
showToast('قفل التعديل العرضي مفعّل — افتحه أولاً من الأعلى');
return true;
}
return false;
}
function safeStorageGet(key, fallback = '') {
try {
const v = localStorage.getItem(key);
return v === null ? fallback : v;
} catch (e) { return fallback; }
}
function isLocalStorageWritable() {
try {
const probe = '__lumina_probe__';
localStorage.setItem(probe, '1');
localStorage.removeItem(probe);
return true;
} catch (e) { return false; }
}
function pruneDisposableLocalCaches(preserveKey) {
const disposable = ['lumina_recent_commits_v1', 'lumina_seen_files_v1', 'lumina_gh_cache'];
if (db) {
disposable.push('lumina_sketches_v1', 'lumina_scratchpad_img_v1');
}
disposable.forEach(k => {
if (k !== preserveKey) {
try { localStorage.removeItem(k); } catch (e) {}
}
});
}
function safeStorageSet(key, val) {
try {
localStorage.setItem(key, val);
return true;
} catch (e) {
pruneDisposableLocalCaches(key);
try {
localStorage.setItem(key, val);
return true;
} catch (e2) {
return false;
}
}
}
function safeStorageRemove(key) {
try { localStorage.removeItem(key); } catch (e) {}
}
function parseLenientJson(rawText) {
const cleaned = String(rawText || '').replace(/^\uFEFF/, '').trim();
try {
return JSON.parse(cleaned);
} catch (firstErr) {
const fixed = cleaned.replace(/,\s*([}\]])/g, '$1');
try {
return JSON.parse(fixed);
} catch (secondErr) {
return null;
}
}
}
function isSafeImageDataUrl(str) {
return typeof str === 'string' && /^data:image\/(?:png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=]+$/i.test(str.trim());
}
function sanitizeHttpUrl(raw) {
if (typeof raw !== 'string') return '';
let s = raw.trim();
if (!s) return '';
if (!/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(s)) s = 'https://' + s;
try {
const u = new URL(s);
if (u.protocol === 'http:' || u.protocol === 'https:') return u.href;
} catch (e) {}
return '';
}
function sanitizePlainObject(obj) {
if (!obj || typeof obj !== 'object' || Array.isArray(obj)) return {};
const clean = {};
Object.keys(obj).forEach(k => {
if (k === '__proto__' || k === 'constructor' || k === 'prototype') return;
clean[k] = obj[k];
});
return clean;
}
function getActiveViewRoot() {
const sv = document.getElementById('searchView');
if (sv && !sv.classList.contains('hidden')) return sv;
const sp = document.getElementById('splitStudyContainer');
if (splitViewActive && sp && !sp.classList.contains('hidden')) return sp;
const sub = document.getElementById('subjectView');
if (sub && !sub.classList.contains('hidden')) return sub;
return document;
}
function hasMultiViewDuplicateIds() {
if (splitViewActive) return true;
const sv = document.getElementById('searchView');
return !!(sv && !sv.classList.contains('hidden'));
}
function getAllMatchingEls(domId) {
if (!domId) return [];
if (!hasMultiViewDuplicateIds()) {
const single = document.getElementById(domId);
return single ? [single] : [];
}
const safeAttr = String(domId).replace(/\\/g, '\\\\').replace(/"/g, '\\"');
try {
return Array.from(document.querySelectorAll(`[id="${safeAttr}"]`));
} catch (e) {
const single = document.getElementById(domId);
return single ? [single] : [];
}
}
function getScopedEl(domId) {
if (!domId) return null;
if (!hasMultiViewDuplicateIds()) {
return document.getElementById(domId);
}
const root = getActiveViewRoot();
if (root && root !== document) {
const safeAttr = String(domId).replace(/\\/g, '\\\\').replace(/"/g, '\\"');
try {
const found = root.querySelector(`[id="${safeAttr}"]`);
if (found) return found;
} catch (e) {}
}
return document.getElementById(domId);
}
function openExternalItem(id) {
const item = allItemsById.get(id);
if (!item) return;
const safe = sanitizeHttpUrl(item.url || '');
if (!safe) { showToast('الرابط غير صالح أو غير آمن'); return; }
window.open(safe, '_blank', 'noopener,noreferrer');
}
function refreshSearchIfActive() {
const inp = document.getElementById('globalSearch');
const q = inp ? inp.value.trim() : '';
if (q) handleSearch(q);
}
async function fetchWithTimeout(url, options = {}, timeoutMs = 12000) {
const ctrl = new AbortController();
const timer = setTimeout(() => ctrl.abort(), timeoutMs);
const externalSignal = options.signal;
if (externalSignal) {
if (externalSignal.aborted) { clearTimeout(timer); ctrl.abort(); }
else externalSignal.addEventListener('abort', () => ctrl.abort(), { once: true });
}
try {
return await fetch(url, { ...options, signal: ctrl.signal });
} finally {
clearTimeout(timer);
}
}
function setupPWA() {
try {
let iconDataUrl = '';
try { iconDataUrl = sessionStorage.getItem('lumina_pwa_icon_192') || ''; } catch (e) {}
if (!iconDataUrl) {
const canvas = document.createElement('canvas');
canvas.width = 192;
canvas.height = 192;
const ctx = canvas.getContext('2d');
ctx.scale(192 / 512, 192 / 512);
const grad = ctx.createLinearGradient(0, 0, 512, 512);
grad.addColorStop(0, '#070a0f');
grad.addColorStop(0.55, '#111a26');
grad.addColorStop(1, '#0d262b');
ctx.fillStyle = grad;
if (ctx.roundRect) {
ctx.beginPath();
ctx.roundRect(0, 0, 512, 512, 112);
ctx.fill();
} else {
ctx.fillRect(0, 0, 512, 512);
}
ctx.strokeStyle = 'rgba(255,255,255,0.22)';
ctx.lineWidth = 8;
if (ctx.roundRect) {
ctx.beginPath();
ctx.roundRect(14, 14, 484, 484, 100);
ctx.stroke();
}
const halo = ctx.createRadialGradient(256, 226, 20, 256, 226, 175);
halo.addColorStop(0, 'rgba(45, 212, 191, 0.22)');
halo.addColorStop(1, 'rgba(45, 212, 191, 0)');
ctx.fillStyle = halo;
ctx.fillRect(40, 40, 432, 432);
ctx.save();
ctx.translate(96, 62);
ctx.scale(10, 10);
const lGrad = ctx.createLinearGradient(7.5, 6.5, 24.5, 25.5);
lGrad.addColorStop(0, '#2dd4bf');
lGrad.addColorStop(1, '#38bdf8');
ctx.fillStyle = lGrad;
ctx.beginPath();
ctx.moveTo(9.9, 6.5);
ctx.bezierCurveTo(11.23, 6.5, 12.3, 7.57, 12.3, 8.9);
ctx.lineTo(12.3, 18.9);
ctx.quadraticCurveTo(12.3, 20.7, 14.1, 20.7);
ctx.lineTo(21.1, 20.7);
ctx.bezierCurveTo(22.43, 20.7, 23.5, 21.77, 23.5, 23.1);
ctx.bezierCurveTo(23.5, 24.43, 22.43, 25.5, 21.1, 25.5);
ctx.lineTo(11.1, 25.5);
ctx.bezierCurveTo(9.11, 25.5, 7.5, 23.89, 7.5, 21.9);
ctx.lineTo(7.5, 8.9);
ctx.bezierCurveTo(7.5, 7.57, 8.57, 6.5, 9.9, 6.5);
ctx.closePath();
ctx.fill();
ctx.fillStyle = '#7dd3fc';
ctx.beginPath();
ctx.moveTo(21.2, 6.5);
ctx.quadraticCurveTo(21.55, 10.65, 25.7, 11.2);
ctx.quadraticCurveTo(21.55, 11.75, 21.2, 15.9);
ctx.quadraticCurveTo(20.85, 11.75, 16.7, 11.2);
ctx.quadraticCurveTo(20.85, 10.65, 21.2, 6.5);
ctx.closePath();
ctx.fill();
ctx.restore();
ctx.fillStyle = '#f1f5f9';
ctx.font = '800 54px sans-serif';
ctx.textAlign = 'center';
ctx.fillText('LUMINA', 256, 428);
iconDataUrl = canvas.toDataURL('image/png');
try { sessionStorage.setItem('lumina_pwa_icon_192', iconDataUrl); } catch (e) {}
}
document.getElementById('appleIconLink').href = iconDataUrl;
const manifest = {
name: 'Lumina — خزنة طب الأسنان الدراسية',
short_name: 'Lumina',
start_url: window.location.href.split('#')[0],
display: 'standalone',
background_color: '#06080c',
theme_color: '#0b1118',
icons: [{ src: iconDataUrl, sizes: '192x192', type: 'image/png', purpose: 'any maskable' }]
};
const manifestBlob = new Blob([JSON.stringify(manifest)], { type: 'application/manifest+json' });
document.getElementById('manifestLink').href = URL.createObjectURL(manifestBlob);
} catch (e) {}
window.addEventListener('beforeinstallprompt', (e) => {
e.preventDefault();
deferredInstallPrompt = e;
const banner = document.getElementById('installBanner');
if (banner && !window.matchMedia('(display-mode: standalone)').matches) {
banner.classList.remove('hidden');
}
});
window.addEventListener('appinstalled', () => {
deferredInstallPrompt = null;
const banner = document.getElementById('installBanner');
if (banner) banner.classList.add('hidden');
showToast('تم تثبيت تطبيق Lumina بنجاح');
});
}
async function triggerInstallApp() {
if (deferredInstallPrompt) {
deferredInstallPrompt.prompt();
const choice = await deferredInstallPrompt.userChoice;
if (choice && choice.outcome === 'accepted') {
document.getElementById('installBanner').classList.add('hidden');
}
deferredInstallPrompt = null;
} else {
showToast('لتثبيت التطبيق: اضغط على قائمة المتصفح (⋮ أو مشاركة) ثم اختر "إضافة إلى الشاشة الرئيسية"');
}
}
function loadUserStorage(preserveDbSketches = false) {
try { completedMap = JSON.parse(localStorage.getItem('lumina_completed_v1') || '{}') || {}; } catch (e) { completedMap = {}; }
try { highYieldMap = JSON.parse(localStorage.getItem('lumina_high_yield_v1') || '{}') || {}; } catch (e) { highYieldMap = {}; }
try { audioProgressMap = JSON.parse(localStorage.getItem('lumina_audio_pos_v1') || '{}') || {}; } catch (e) { audioProgressMap = {}; }
try { videoProgressMap = sanitizePlainObject(JSON.parse(localStorage.getItem('lumina_video_pos_v1') || '{}')); } catch (e) { videoProgressMap = {}; }
try { notesMap = JSON.parse(localStorage.getItem('lumina_notes_v1') || '{}') || {}; } catch (e) { notesMap = {}; }
if (!preserveDbSketches || !db) {
try {
const rawSk = sanitizePlainObject(JSON.parse(localStorage.getItem('lumina_sketches_v1') || '{}'));
sketchesMap = {};
Object.keys(rawSk).forEach(k => { if (isSafeImageDataUrl(rawSk[k])) sketchesMap[k] = rawSk[k]; });
} catch (e) { sketchesMap = {}; }
}
try { bookmarksMap = JSON.parse(localStorage.getItem('lumina_bookmarks_v1') || '{}') || {}; } catch (e) { bookmarksMap = {}; }
try { quizHistoryMap = JSON.parse(localStorage.getItem('lumina_quiz_hist_v1') || '{}') || {}; } catch (e) { quizHistoryMap = {}; }
try { examDatesMap = JSON.parse(localStorage.getItem('lumina_exam_dates_v1') || '{}') || {}; } catch (e) { examDatesMap = {}; }
try { mistakeBankMap = JSON.parse(localStorage.getItem('lumina_mistakes_v1') || '{}') || {}; } catch (e) { mistakeBankMap = {}; }
try { gpaCourses = JSON.parse(localStorage.getItem('lumina_gpa_courses_v1') || '[]') || []; } catch (e) { gpaCourses = []; }
try { comparisonTablesMap = JSON.parse(localStorage.getItem('lumina_comp_tables_v1') || '{}') || {}; } catch (e) { comparisonTablesMap = {}; }
try { megaPresetsMap = sanitizePlainObject(JSON.parse(localStorage.getItem('lumina_mega_presets_v1') || '{}')); } catch (e) { megaPresetsMap = {}; }
try { pdfBookmarksMap = sanitizePlainObject(JSON.parse(localStorage.getItem('lumina_pdf_bm_v1') || '{}')); } catch (e) { pdfBookmarksMap = {}; }
try { dailyActivityMap = sanitizePlainObject(JSON.parse(localStorage.getItem('lumina_daily_activity_v1') || '{}')); } catch (e) { dailyActivityMap = {}; }
try {
const rawOrd = JSON.parse(localStorage.getItem('lumina_subject_order_v1') || '[]');
const validIds = SUBJECTS.map(s => s.id);
if (Array.isArray(rawOrd) && rawOrd.length) {
const cleanOrd = rawOrd.filter(id => validIds.includes(id));
validIds.forEach(id => { if (!cleanOrd.includes(id)) cleanOrd.push(id); });
subjectOrderIds = cleanOrd;
}
} catch (e) {}
const savedSkip = parseInt(safeStorageGet('lumina_audio_skip_v1', '10'), 10);
audioSkipStep = [5, 10, 30].includes(savedSkip) ? savedSkip : 10;
const savedScale = parseFloat(safeStorageGet('lumina_font_scale_v1', '1'));
studyFontScale = (isFinite(savedScale) && savedScale >= 0.8 && savedScale <= 1.35) ? Math.round(savedScale * 100) / 100 : 1;
warmDimEnabled = safeStorageGet('lumina_warm_dim_v1', '0') === '1';
leftHandedMode = safeStorageGet('lumina_handed_left_v1', '0') === '1';
applyComfortPreferencesUI();
latestTreeSha = safeStorageGet('lumina_gh_tree_sha', '') || '';
try {
const rc = JSON.parse(safeStorageGet('lumina_recent_commits_v1', '{}') || '{}');
if (rc && typeof rc === 'object' && rc.times && typeof rc.times === 'object') {
recentCommitTimesMap = sanitizePlainObject(rc.times);
}
} catch (e) { recentCommitTimesMap = {}; }
try {
const rawSeen = safeStorageGet('lumina_seen_files_v1', '');
if (rawSeen) {
seenFileTimesMap = sanitizePlainObject(JSON.parse(rawSeen));
}
} catch (e) { seenFileTimesMap = {}; }
scratchpadText = safeStorageGet('lumina_scratchpad_txt_v1', '');
if (!preserveDbSketches || !db) {
scratchpadImage = safeStorageGet('lumina_scratchpad_img_v1', '');
}
try { customOrderMap = sanitizePlainObject(JSON.parse(localStorage.getItem('lumina_custom_order_v1') || '{}')); } catch (e) { customOrderMap = {}; }
try { audioClipsMap = sanitizePlainObject(JSON.parse(localStorage.getItem('lumina_audio_clips_v1') || '{}')); } catch (e) { audioClipsMap = {}; }
try { slideAudioLinksMap = sanitizePlainObject(JSON.parse(localStorage.getItem('lumina_slide_audio_links_v1') || '{}')); } catch (e) { slideAudioLinksMap = {}; }
try { const rawPins = JSON.parse(localStorage.getItem('lumina_pinned_items_v1') || '[]'); pinnedItemIds = Array.isArray(rawPins) ? rawPins.map(String).slice(0, 6) : []; } catch (e) { pinnedItemIds = []; }
pinnedBarCollapsed = safeStorageGet('lumina_pinned_collapsed_v1', '0') === '1';
try { subjectLastTabMap = sanitizePlainObject(JSON.parse(localStorage.getItem('lumina_sub_tabs_v1') || '{}')); } catch (e) { subjectLastTabMap = {}; }
try { const rawRd = JSON.parse(localStorage.getItem('lumina_streak_rest_v1') || '[]'); streakRestDays = Array.isArray(rawRd) ? rawRd.filter(d => /^\d{4}-\d{2}-\d{2}$/.test(String(d))) : []; } catch (e) { streakRestDays = []; }
const savedAccent = safeStorageGet('lumina_accent_v1', 'teal');
currentAccentColor = ['teal', 'blue', 'olive', 'crimson'].includes(savedAccent) ? savedAccent : 'teal';
compactDensityMode = safeStorageGet('lumina_density_v1', 'comfortable') === 'compact';
const savedSort = safeStorageGet('lumina_sort_order_v1', 'desc');
currentSortOrder = (savedSort === 'asc' || savedSort === 'desc') ? savedSort : 'desc';
updateSortOrderUI();
const savedPerPage = parseInt(safeStorageGet('lumina_quiz_per_page_v1', '6'), 10);
questionsPerPage = (savedPerPage >= 1 && savedPerPage <= 6) ? savedPerPage : 6;
try {
const qp = JSON.parse(safeStorageGet('lumina_quiz_prefs_v1', '{}') || '{}');
if (qp && typeof qp === 'object') {
if (typeof qp.examMode === 'boolean') quizExamMode = qp.examMode;
if (typeof qp.shuffleQuestions === 'boolean') quizShuffleQuestions = qp.shuffleQuestions;
if (typeof qp.shuffleOptions === 'boolean') quizShuffleOptions = qp.shuffleOptions;
if (typeof qp.showExplanations === 'boolean') quizShowExplanations = qp.showExplanations;
}
} catch (e) {}
updatePerPageUI();
}
function saveCompletedState() { safeStorageSet('lumina_completed_v1', JSON.stringify(completedMap)); }
function saveHighYieldState() { safeStorageSet('lumina_high_yield_v1', JSON.stringify(highYieldMap)); }
function saveAudioProgressState() { safeStorageSet('lumina_audio_pos_v1', JSON.stringify(audioProgressMap)); }
function saveVideoProgressState() { safeStorageSet('lumina_video_pos_v1', JSON.stringify(videoProgressMap)); }
function saveNotesState() { safeStorageSet('lumina_notes_v1', JSON.stringify(notesMap)); }
function saveSketchesState(changedId = null) {
if (db) {
if (changedId !== null && typeof changedId === 'string') {
if (sketchesMap[changedId]) dbPutSketch(changedId, sketchesMap[changedId]).catch(() => {});
else dbDeleteSketch(changedId).catch(() => {});
} else {
dbSyncAllSketchesFromMap().catch(() => {});
}
safeStorageRemove('lumina_sketches_v1');
return;
}
if (!safeStorageSet('lumina_sketches_v1', JSON.stringify(sketchesMap))) {
showToast('تنبيه: مساحة التخزين المحلية ممتلئة لحفظ رسومات إضافية');
}
}
function saveScratchpadImageState() {
if (db) {
if (scratchpadImage && isSafeImageDataUrl(scratchpadImage)) {
dbPutSketch('__scratchpad__', scratchpadImage).catch(() => {});
} else {
dbDeleteSketch('__scratchpad__').catch(() => {});
}
safeStorageRemove('lumina_scratchpad_img_v1');
return;
}
if (scratchpadImage) safeStorageSet('lumina_scratchpad_img_v1', scratchpadImage);
else safeStorageRemove('lumina_scratchpad_img_v1');
}
function saveBookmarksState() { safeStorageSet('lumina_bookmarks_v1', JSON.stringify(bookmarksMap)); }
function saveQuizHistoryState() { safeStorageSet('lumina_quiz_hist_v1', JSON.stringify(quizHistoryMap)); }
function saveExamDatesState() { safeStorageSet('lumina_exam_dates_v1', JSON.stringify(examDatesMap)); }
function saveMistakeBankState() { safeStorageSet('lumina_mistakes_v1', JSON.stringify(mistakeBankMap)); }
function saveGpaState() { safeStorageSet('lumina_gpa_courses_v1', JSON.stringify(gpaCourses)); }
function saveCompTablesState() { safeStorageSet('lumina_comp_tables_v1', JSON.stringify(comparisonTablesMap)); }
function saveMegaPresetsState() { safeStorageSet('lumina_mega_presets_v1', JSON.stringify(megaPresetsMap)); }
function savePdfBookmarksState() { safeStorageSet('lumina_pdf_bm_v1', JSON.stringify(pdfBookmarksMap)); }
function saveDailyActivityState() { safeStorageSet('lumina_daily_activity_v1', JSON.stringify(dailyActivityMap)); }
function saveSubjectOrderState() { safeStorageSet('lumina_subject_order_v1', JSON.stringify(subjectOrderIds)); }
function saveCustomOrderState() { safeStorageSet('lumina_custom_order_v1', JSON.stringify(customOrderMap)); }
function saveAudioClipsState() { safeStorageSet('lumina_audio_clips_v1', JSON.stringify(audioClipsMap)); }
function saveSlideAudioLinksState() { safeStorageSet('lumina_slide_audio_links_v1', JSON.stringify(slideAudioLinksMap)); }
function savePinnedItemsState() { safeStorageSet('lumina_pinned_items_v1', JSON.stringify(pinnedItemIds)); }
function saveSubjectLastTabState() { safeStorageSet('lumina_sub_tabs_v1', JSON.stringify(subjectLastTabMap)); }
function saveStreakRestDaysState() { safeStorageSet('lumina_streak_rest_v1', JSON.stringify(streakRestDays)); }
function isReviewDue(id) {
const val = completedMap[id];
if (!val || typeof val !== 'number') return false;
return ((Date.now() - val) / 86400000) >= 3;
}
function toggleItemCompleted(id, event) {
if (event) event.stopPropagation();
if (guardTouchLock()) return;
if (completedMap[id]) {
delete completedMap[id];
showToast('تمت إزالة علامة الإنجاز');
} else {
completedMap[id] = Date.now();
recordDailyCompletedLecture();
triggerHaptic(10);
showToast('تم تحديده كمكتمل ✓');
}
saveCompletedState();
renderDashboard();
if (currentSubject) renderSubjectView();
const q = document.getElementById('globalSearch').value.trim();
if (q) handleSearch(q);
}
function toggleItemHighYield(id, event) {
if (event) event.stopPropagation();
if (guardTouchLock()) return;
if (highYieldMap[id]) {
delete highYieldMap[id];
showToast('تمت إزالة علامة الأهمية');
} else {
highYieldMap[id] = true;
showToast('تم تمييزه كمهم جداً للامتحان ★');
}
saveHighYieldState();
if (currentSubject) renderSubjectLists();
const q = document.getElementById('globalSearch').value.trim();
if (q) handleSearch(q);
}
let sketchCtx = null;
let sketchDrawing = false;
let sketchColor = '#0f172a';
let sketchSize = 2.5;
let sketchInitialized = false;
function openScratchpadModal() {
document.getElementById('scratchpadTextarea').value = scratchpadText;
const st = document.getElementById('scratchpadStatus');
if (st) st.textContent = scratchpadText.trim() ? 'محفوظ تلقائياً ✓' : 'فارغ';
openModal('scratchpadModal');
if (!sketchInitialized) {
initSketchCanvas();
sketchInitialized = true;
}
}
function switchScratchpadMode(mode) {
const isText = mode === 'text';
document.getElementById('padTextPane').classList.toggle('hidden', !isText);
document.getElementById('padDrawPane').classList.toggle('hidden', isText);
document.getElementById('btnPadTextMode').className = isText ? 'btn btn-primary btn-sm' : 'btn btn-outline btn-sm';
document.getElementById('btnPadDrawMode').className = !isText ? 'btn btn-primary btn-sm' : 'btn btn-outline btn-sm';
if (!isText) resizeSketchCanvas();
}
function saveScratchpadText() {
scratchpadText = document.getElementById('scratchpadTextarea').value;
safeStorageSet('lumina_scratchpad_txt_v1', scratchpadText);
const st = document.getElementById('scratchpadStatus');
if (st) st.textContent = scratchpadText.trim() ? 'تم الحفظ تلقائياً ✓' : 'فارغ';
}
function copyScratchpadText() {
if (!scratchpadText || !scratchpadText.trim()) {
showToast('لا يوجد نص لنسخه');
return;
}
if (navigator.clipboard && navigator.clipboard.writeText) {
navigator.clipboard.writeText(scratchpadText).then(() => showToast('تم نسخ المسودة')).catch(() => fallbackCopy(scratchpadText, 'تم نسخ المسودة'));
} else {
fallbackCopy(scratchpadText, 'تم نسخ المسودة');
}
}
function clearScratchpadText() {
if (guardTouchLock()) return;
if (!scratchpadText.trim()) return;
if (!luminaConfirm('هل تريد مسح نص دفتر المسودات؟')) return;
scratchpadText = '';
const ta = document.getElementById('scratchpadTextarea');
if (ta) ta.value = '';
safeStorageRemove('lumina_scratchpad_txt_v1');
const st = document.getElementById('scratchpadStatus');
if (st) st.textContent = 'تم المسح';
showToast('تم مسح نص المسودة');
}
function initSketchCanvas() {
const canvas = document.getElementById('sketchCanvas');
if (!canvas) return;
sketchCtx = canvas.getContext('2d');
const getPos = (e) => {
const rect = canvas.getBoundingClientRect();
const clientX = e.touches ? e.touches[0].clientX : e.clientX;
const clientY = e.touches ? e.touches[0].clientY : e.clientY;
return { x: clientX - rect.left, y: clientY - rect.top };
};
const start = (e) => {
if (e.touches && e.touches.length > 1) return;
e.preventDefault();
sketchDrawing = true;
const pos = getPos(e);
sketchCtx.beginPath();
sketchCtx.moveTo(pos.x, pos.y);
sketchCtx.lineTo(pos.x + 0.1, pos.y + 0.1);
sketchCtx.strokeStyle = sketchColor;
sketchCtx.lineWidth = sketchSize;
sketchCtx.lineCap = 'round';
sketchCtx.stroke();
};
const move = (e) => {
if (!sketchDrawing) return;
if (e.touches && e.touches.length > 1) return;
e.preventDefault();
const pos = getPos(e);
sketchCtx.strokeStyle = sketchColor;
sketchCtx.lineWidth = sketchSize;
sketchCtx.lineCap = 'round';
sketchCtx.lineJoin = 'round';
sketchCtx.lineTo(pos.x, pos.y);
sketchCtx.stroke();
};
const end = () => {
if (!sketchDrawing) return;
sketchDrawing = false;
try {
let snap = '';
try {
const w = canvas.toDataURL('image/webp', 0.78);
if (w && w.startsWith('data:image/webp')) snap = w;
} catch (we) {}
if (!snap) snap = canvas.toDataURL('image/png');
scratchpadImage = snap;
saveScratchpadImageState();
} catch (err) {}
};
canvas.addEventListener('mousedown', start);
canvas.addEventListener('mousemove', move);
window.addEventListener('mouseup', end);
canvas.addEventListener('touchstart', start, { passive: false });
canvas.addEventListener('touchmove', move, { passive: false });
canvas.addEventListener('touchend', end);
}
function resizeSketchCanvas() {
const canvas = document.getElementById('sketchCanvas');
if (!canvas || !sketchCtx) return;
const rect = canvas.getBoundingClientRect();
if (rect.width > 0) {
canvas.width = rect.width;
canvas.height = 240;
sketchCtx.fillStyle = '#ffffff';
sketchCtx.fillRect(0, 0, canvas.width, canvas.height);
if (isSafeImageDataUrl(scratchpadImage)) {
const img = new Image();
img.onload = () => sketchCtx.drawImage(img, 0, 0, canvas.width, canvas.height);
img.src = scratchpadImage;
}
}
}
function setSketchTool(color, size) {
sketchColor = color;
sketchSize = size;
}
function clearSketchCanvas() {
if (guardTouchLock()) return;
const canvas = document.getElementById('sketchCanvas');
if (!canvas || !sketchCtx) return;
if (scratchpadImage && !luminaConfirm('هل تريد مسح سبورة الرسم السريع؟')) return;
sketchCtx.fillStyle = '#ffffff';
sketchCtx.fillRect(0, 0, canvas.width, canvas.height);
scratchpadImage = '';
saveScratchpadImageState();
showToast('تم مسح سبورة الرسم');
}
let draftTableRows = [['', '', ''], ['', '', '']];
function openComparisonTableModal() {
if (guardTouchLock()) return;
document.getElementById('ctTitleInput').value = '';
document.getElementById('ctCol0').value = 'Feature';
document.getElementById('ctCol1').value = '';
document.getElementById('ctCol2').value = '';
draftTableRows = [['', '', ''], ['', '', '']];
renderCompTableDraftRows();
openModal('compTableModal');
}
function addCompTableRow() {
draftTableRows.push(['', '', '']);
renderCompTableDraftRows();
}
function updateCompDraftCell(rIdx, cIdx, val) {
if (draftTableRows[rIdx]) draftTableRows[rIdx][cIdx] = val;
}
function renderCompTableDraftRows() {
const box = document.getElementById('ctRowsContainer');
if (!box) return;
box.innerHTML = draftTableRows.map((row, rIdx) => `
        <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px;margin-bottom:6px;">
          <input type="text" class="form-control" style="padding:7px 9px;font-size:12.5px;" value="${escapeAttr(row[0])}" placeholder="الصف ${rIdx + 1}" oninput="updateCompDraftCell(${rIdx}, 0, this.value)" />
          <input type="text" class="form-control" style="padding:7px 9px;font-size:12.5px;" value="${escapeAttr(row[1])}" placeholder="القيمة 1" oninput="updateCompDraftCell(${rIdx}, 1, this.value)" />
          <input type="text" class="form-control" style="padding:7px 9px;font-size:12.5px;" value="${escapeAttr(row[2])}" placeholder="القيمة 2" oninput="updateCompDraftCell(${rIdx}, 2, this.value)" />
        </div>
      `).join('');
}
function saveComparisonTable() {
if (guardTouchLock()) return;
const title = document.getElementById('ctTitleInput').value.trim() || 'جدول مقارنة';
const cols = [
document.getElementById('ctCol0').value.trim() || 'Feature',
document.getElementById('ctCol1').value.trim() || 'Item 1',
document.getElementById('ctCol2').value.trim() || 'Item 2'
];
const rows = draftTableRows.filter(r => r[0].trim() || r[1].trim() || r[2].trim());
if (!rows.length) {
showToast('أدخل صفاً واحداً على الأقل');
return;
}
if (!comparisonTablesMap[currentSubject]) comparisonTablesMap[currentSubject] = [];
comparisonTablesMap[currentSubject].push({ id: 'ct-' + Date.now(), title, cols, rows });
saveCompTablesState();
closeModal('compTableModal');
renderSubjectView();
showToast('تم حفظ جدول المقارنة بنجاح');
}
function deleteComparisonTable(ctId) {
if (guardTouchLock()) return;
if (!comparisonTablesMap[currentSubject]) return;
comparisonTablesMap[currentSubject] = comparisonTablesMap[currentSubject].filter(t => t.id !== ctId);
saveCompTablesState();
renderSubjectView();
}
function openRevisionSheetModal() {
const sub = SUBJECTS_BY_ID[currentSubject];
if (!sub) return;
const subItems = allItems.filter(i => i.subject === currentSubject);
const hyItems = subItems.filter(i => highYieldMap[i.id]);
const recBookmarks = subItems.filter(i => i.kind === 'recordings' && (bookmarksMap[i.id] || []).length);
const tables = comparisonTablesMap[currentSubject] || [];
const mistakes = mistakeBankMap[currentSubject] || [];
let html = `
        <div style="border-bottom:2px solid var(--primary);padding-bottom:10px;margin-bottom:14px;">
          <h2 style="font-size:19px;font-weight:800;">Lumina — ملخص ليلة الامتحان (${sub.name})</h2>
          <div style="font-size:12px;color:var(--text-muted);">${sub.en} • ${new Date().toLocaleDateString(getUiLocale())}</div>
        </div>
      `;
if (hyItems.length) {
html += `<h4 style="font-weight:800;margin:12px 0 6px;color:var(--warning);">★ المحاضرات والاختبارات ذات الأولوية العالية:</h4><ul style="padding-inline-start:18px;margin-bottom:12px;">` +
hyItems.map(i => `<li><strong>${escapeHtml(i.title)}</strong></li>`).join('') + `</ul>`;
}
if (tables.length) {
html += `<h4 style="font-weight:800;margin:12px 0 6px;color:var(--primary);">جداول المقارنة السريعة:</h4>` +
tables.map(t => `
            <div style="margin-bottom:12px;">
              <strong>${escapeHtml(t.title)}</strong>
              <table class="comp-table">
                <thead><tr><th>${escapeHtml(t.cols[0])}</th><th>${escapeHtml(t.cols[1])}</th><th>${escapeHtml(t.cols[2])}</th></tr></thead>
                <tbody>${t.rows.map(r => `<tr><td>${escapeHtml(r[0])}</td><td>${escapeHtml(r[1])}</td><td>${escapeHtml(r[2])}</td></tr>`).join('')}</tbody>
              </table>
            </div>
          `).join('');
}
const notedOrSketchedItems = subItems.filter(i => notesMap[i.id] || sketchesMap[i.id]);
if (notedOrSketchedItems.length) {
html += `<h4 style="font-weight:800;margin:12px 0 6px;color:var(--primary);">ملاحظاتك ورسوماتك على المحاضرات:</h4>` +
notedOrSketchedItems.map(i => `<div style="background:var(--surface-2);padding:8px 11px;border-radius:10px;margin-bottom:6px;">
            <strong>${escapeHtml(i.title)}:</strong> ${notesMap[i.id] ? escapeHtml(notesMap[i.id]) : ''}
            ${isSafeImageDataUrl(sketchesMap[i.id]) ? `<img src="${escapeAttr(sketchesMap[i.id])}" style="max-height:180px;max-width:100%;margin-top:6px;border-radius:8px;background:#fff;border:1px solid #ddd;display:block;" />` : ''}
          </div>`).join('');
}
if (recBookmarks.length) {
html += `<h4 style="font-weight:800;margin:12px 0 6px;color:var(--primary);">الدقائق المهمة المحفوظة من الريكوردات:</h4>` +
recBookmarks.map(r => `<div style="margin-bottom:6px;"><strong>${escapeHtml(r.title)}:</strong> ` +
(bookmarksMap[r.id] || []).map(b => `[${formatSeconds(b.time)}] ${escapeHtml(b.note)}`).join(' • ') + `</div>`).join('');
}
if (mistakes.length) {
html += `<h4 style="font-weight:800;margin:12px 0 6px;color:var(--danger);">أهم الأسئلة التي أخطأت فيها سابقاً (${mistakes.length}):</h4>` +
mistakes.slice(0, 15).map((m, idx) => `<div style="margin-bottom:8px;padding:8px;border:1px solid var(--border);border-radius:10px;">
            <div><strong>${idx + 1}.</strong> ${escapeHtml(m.question)}</div>
            <div style="color:var(--success);font-weight:700;">✓ ${escapeHtml(m.options[m.answer] || '')}</div>
          </div>`).join('');
}
if (scratchpadText.trim()) {
html += `<h4 style="font-weight:800;margin:12px 0 6px;">مسوداتك السريعة:</h4><div style="white-space:pre-wrap;background:var(--surface-2);padding:10px;border-radius:10px;">${escapeHtml(scratchpadText)}</div>`;
}
if (!hyItems.length && !tables.length && !notedOrSketchedItems.length && !recBookmarks.length && !mistakes.length && !scratchpadText.trim()) {
html += `<div class="empty-state" style="margin-top:10px;"><strong>لا توجد عناصر مضافة لملخص ليلة الامتحان بعد</strong><p style="font-size:12px;margin-top:5px;">ميّز المحاضرات المهمة بـ ★ أو أضف ملاحظاتك أو جداول مقارنة أو احفظ دقائق مهمة من الريكوردات لتتجمع هنا تلقائياً.</p></div>`;
}
const revTitleEl = document.getElementById('revisionSheetModalTitle');
if (revTitleEl) revTitleEl.textContent = 'ملخص ليلة الامتحان';
document.getElementById('revisionSheetPrintable').innerHTML = html;
openModal('revisionSheetModal');
}
function openBackupModal() {
cancelBackupImportPreview();
const ta = document.getElementById('syncCodeTextarea');
if (ta) ta.value = '';
openModal('backupModal');
updateOfflineStorageStats();
runSpeedAndSwDiagnostics(false);
}
function buildBackupPayload(includeSketches = true) {
const payload = {
app: 'Lumina',
version: 3,
exportedAt: new Date().toISOString(),
completedMap,
highYieldMap,
audioProgressMap,
videoProgressMap,
pdfPagesMemoryMap,
notesMap,
bookmarksMap,
quizHistoryMap,
examDatesMap,
mistakeBankMap,
gpaCourses,
gpaPrev: {
gpa: safeStorageGet('lumina_prev_gpa_v1', ''),
hours: safeStorageGet('lumina_prev_hours_v1', '')
},
comparisonTablesMap,
megaPresetsMap,
pdfBookmarksMap,
dailyActivityMap,
subjectOrderIds,
customOrderMap,
audioClipsMap,
slideAudioLinksMap,
pinnedItemIds,
streakRestDays,
accentColor: currentAccentColor,
density: compactDensityMode ? 'compact' : 'comfortable',
scratchpadText
};
if (includeSketches) payload.sketchesMap = sketchesMap;
return payload;
}
function applyImportedBackupData(data) {
if (!data || typeof data !== 'object' || Array.isArray(data) || data.app !== 'Lumina') {
return false;
}
if (data.completedMap && typeof data.completedMap === 'object') {
const rawComp = sanitizePlainObject(data.completedMap);
completedMap = {};
Object.keys(rawComp).forEach(k => {
const v = rawComp[k];
if (v === true) completedMap[k] = Date.now();
else if (typeof v === 'number' && isFinite(v) && v > 0) completedMap[k] = v;
});
saveCompletedState();
}
if (data.highYieldMap && typeof data.highYieldMap === 'object') {
const rawHy = sanitizePlainObject(data.highYieldMap);
highYieldMap = {};
Object.keys(rawHy).forEach(k => { if (rawHy[k]) highYieldMap[k] = true; });
saveHighYieldState();
}
if (data.audioProgressMap && typeof data.audioProgressMap === 'object') {
const rawAp = sanitizePlainObject(data.audioProgressMap);
audioProgressMap = {};
Object.keys(rawAp).forEach(k => {
const v = rawAp[k];
if (v && typeof v === 'object' && isFinite(Number(v.time))) {
audioProgressMap[k] = {
time: Math.max(0, Number(v.time)),
duration: Math.max(0, Number(v.duration) || 0),
updatedAt: Number(v.updatedAt) || Date.now()
};
}
});
saveAudioProgressState();
}
if (data.videoProgressMap && typeof data.videoProgressMap === 'object') {
const rawVp = sanitizePlainObject(data.videoProgressMap);
videoProgressMap = {};
Object.keys(rawVp).forEach(k => {
const v = rawVp[k];
if (v && typeof v === 'object' && isFinite(Number(v.time))) {
videoProgressMap[k] = {
time: Math.max(0, Number(v.time)),
duration: Math.max(0, Number(v.duration) || 0),
updatedAt: Number(v.updatedAt) || Date.now()
};
}
});
saveVideoProgressState();
}
if (data.pdfPagesMemoryMap && typeof data.pdfPagesMemoryMap === 'object') {
const rawPdf = sanitizePlainObject(data.pdfPagesMemoryMap);
pdfPagesMemoryMap = {};
Object.keys(rawPdf).forEach(k => {
const v = rawPdf[k];
if (typeof v === 'number' && isFinite(v) && v >= 1) {
pdfPagesMemoryMap[k] = { page: Math.round(v), total: 0, updatedAt: 0 };
} else if (v && typeof v === 'object' && isFinite(Number(v.page)) && Number(v.page) >= 1) {
pdfPagesMemoryMap[k] = {
page: Math.round(Number(v.page)),
total: Math.max(0, Math.round(Number(v.total) || 0)),
updatedAt: isFinite(Number(v.updatedAt)) ? Number(v.updatedAt) : 0
};
}
});
safeStorageSet('lumina_pdf_pages_v1', JSON.stringify(pdfPagesMemoryMap));
}
if (data.notesMap && typeof data.notesMap === 'object') {
const rawN = sanitizePlainObject(data.notesMap);
notesMap = {};
Object.keys(rawN).forEach(k => { if (typeof rawN[k] === 'string') notesMap[k] = rawN[k]; });
saveNotesState();
}
if (data.sketchesMap && typeof data.sketchesMap === 'object') {
const rawS = sanitizePlainObject(data.sketchesMap);
sketchesMap = {};
Object.keys(rawS).forEach(k => { if (isSafeImageDataUrl(rawS[k])) sketchesMap[k] = rawS[k]; });
saveSketchesState();
}
if (data.bookmarksMap && typeof data.bookmarksMap === 'object') {
const rawB = sanitizePlainObject(data.bookmarksMap);
bookmarksMap = {};
Object.keys(rawB).forEach(k => {
if (Array.isArray(rawB[k])) {
bookmarksMap[k] = rawB[k]
.filter(b => b && typeof b === 'object' && isFinite(Number(b.time)))
.map(b => ({ id: String(b.id || ('bm-' + Date.now())), time: Math.max(0, Number(b.time)), note: String(b.note || '') }));
}
});
saveBookmarksState();
}
if (data.quizHistoryMap && typeof data.quizHistoryMap === 'object') {
const rawQh = sanitizePlainObject(data.quizHistoryMap);
quizHistoryMap = {};
Object.keys(rawQh).forEach(k => {
const h = rawQh[k];
if (h && typeof h === 'object' && isFinite(Number(h.total)) && Number(h.total) > 0) {
const tot = Math.max(1, Math.round(Number(h.total)));
const clampPct = (p, fb) => isFinite(Number(p)) ? Math.max(0, Math.min(100, Math.round(Number(p)))) : fb;
const lastSc = isFinite(Number(h.lastScore)) ? Math.max(0, Math.min(tot, Math.round(Number(h.lastScore)))) : 0;
const bestSc = isFinite(Number(h.bestScore)) ? Math.max(0, Math.min(tot, Math.round(Number(h.bestScore)))) : lastSc;
const fallbackPct = Math.round((lastSc / tot) * 100);
const rawBestPct = h.bestPct !== undefined ? clampPct(h.bestPct, fallbackPct) : Math.min(100, Math.round((bestSc / tot) * 100));
const cleanFirstPct = clampPct(h.firstPct, fallbackPct);
const cleanLastPct = clampPct(h.lastPct, fallbackPct);
quizHistoryMap[k] = {
firstPct: cleanFirstPct,
lastPct: cleanLastPct,
bestPct: Math.max(rawBestPct, cleanLastPct),
lastScore: lastSc,
bestScore: bestSc,
total: tot,
attempts: Array.isArray(h.attempts) ? h.attempts.slice(-8).map(x => clampPct(x, fallbackPct)) : [cleanFirstPct, cleanLastPct],
date: isFinite(Number(h.date)) ? Number(h.date) : Date.now()
};
}
});
saveQuizHistoryState();
}
if (data.examDatesMap && typeof data.examDatesMap === 'object') {
const rawE = sanitizePlainObject(data.examDatesMap);
examDatesMap = {};
Object.keys(rawE).forEach(k => { if (typeof rawE[k] === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(rawE[k])) examDatesMap[k] = rawE[k]; });
saveExamDatesState();
}
if (data.mistakeBankMap && typeof data.mistakeBankMap === 'object') {
const rawM = sanitizePlainObject(data.mistakeBankMap);
mistakeBankMap = {};
Object.keys(rawM).forEach(k => { if (Array.isArray(rawM[k])) mistakeBankMap[k] = normalizeQuizData(rawM[k]); });
saveMistakeBankState();
}
if (Array.isArray(data.gpaCourses)) {
gpaCourses = data.gpaCourses
.filter(c => c && typeof c === 'object')
.map(c => ({ name: String(c.name || ''), hours: c.hours === '' ? '' : Number(c.hours) || 0, grade: c.grade === '' ? '' : Number(c.grade) || '' }));
saveGpaState();
}
if (data.gpaPrev && typeof data.gpaPrev === 'object') {
if (data.gpaPrev.gpa !== undefined) safeStorageSet('lumina_prev_gpa_v1', String(data.gpaPrev.gpa));
if (data.gpaPrev.hours !== undefined) safeStorageSet('lumina_prev_hours_v1', String(data.gpaPrev.hours));
}
if (data.comparisonTablesMap && typeof data.comparisonTablesMap === 'object') {
const rawC = sanitizePlainObject(data.comparisonTablesMap);
comparisonTablesMap = {};
Object.keys(rawC).forEach(k => {
if (Array.isArray(rawC[k])) {
comparisonTablesMap[k] = rawC[k]
.filter(t => t && typeof t === 'object' && Array.isArray(t.cols) && Array.isArray(t.rows))
.map(t => ({
id: String(t.id || ('ct-' + Date.now())),
title: String(t.title || ''),
cols: [String(t.cols[0] || ''), String(t.cols[1] || ''), String(t.cols[2] || '')],
rows: t.rows.filter(Array.isArray).map(r => [String(r[0] || ''), String(r[1] || ''), String(r[2] || '')])
}));
}
});
saveCompTablesState();
}
if (data.megaPresetsMap && typeof data.megaPresetsMap === 'object') {
const rawMp = sanitizePlainObject(data.megaPresetsMap);
megaPresetsMap = {};
Object.keys(rawMp).forEach(k => {
if (Array.isArray(rawMp[k])) {
megaPresetsMap[k] = rawMp[k]
.filter(p => p && typeof p === 'object' && typeof p.name === 'string' && Array.isArray(p.selectedIds))
.map(p => ({
id: String(p.id || ('mp-' + Date.now())),
name: String(p.name).trim().slice(0, 60),
totalCount: Math.max(1, Math.min(500, parseInt(p.totalCount, 10) || 15)),
selectedIds: p.selectedIds.map(String),
quotas: sanitizePlainObject(p.quotas),
diffs: sanitizePlainObject(p.diffs)
}))
.filter(p => p.name);
}
});
saveMegaPresetsState();
}
if (data.pdfBookmarksMap && typeof data.pdfBookmarksMap === 'object') {
const rawPbm = sanitizePlainObject(data.pdfBookmarksMap);
pdfBookmarksMap = {};
Object.keys(rawPbm).forEach(k => {
if (Array.isArray(rawPbm[k])) {
const cleanList = rawPbm[k]
.filter(b => b && typeof b === 'object' && isFinite(Number(b.page)) && Number(b.page) >= 1)
.map(b => ({ page: Math.max(1, Math.round(Number(b.page))), label: String(b.label || 'مهم').trim().slice(0, 40) }));
if (cleanList.length) pdfBookmarksMap[k] = cleanList;
}
});
savePdfBookmarksState();
}
if (data.dailyActivityMap && typeof data.dailyActivityMap === 'object') {
const rawDa = sanitizePlainObject(data.dailyActivityMap);
dailyActivityMap = {};
Object.keys(rawDa).forEach(k => {
if (!/^\d{4}-\d{2}-\d{2}$/.test(k)) return;
const v = rawDa[k];
if (v && typeof v === 'object') {
dailyActivityMap[k] = {
focusMins: Math.max(0, Math.round(Number(v.focusMins) || 0)),
questions: Math.max(0, Math.round(Number(v.questions) || 0)),
completed: Math.max(0, Math.round(Number(v.completed) || 0))
};
}
});
saveDailyActivityState();
}
if (Array.isArray(data.subjectOrderIds)) {
const validIds = SUBJECTS.map(s => s.id);
const cleanOrd = data.subjectOrderIds.filter(id => validIds.includes(id));
validIds.forEach(id => { if (!cleanOrd.includes(id)) cleanOrd.push(id); });
subjectOrderIds = cleanOrd;
saveSubjectOrderState();
}
if (data.customOrderMap && typeof data.customOrderMap === 'object') {
const rawCo = sanitizePlainObject(data.customOrderMap);
customOrderMap = {};
Object.keys(rawCo).forEach(k => {
const entry = rawCo[k];
if (entry && typeof entry === 'object' && Array.isArray(entry.ids)) {
customOrderMap[k] = {
active: !!entry.active,
ids: entry.ids.map(String).filter(Boolean).slice(0, 500)
};
}
});
saveCustomOrderState();
}
if (data.audioClipsMap && typeof data.audioClipsMap === 'object') {
const rawAc = sanitizePlainObject(data.audioClipsMap);
audioClipsMap = {};
Object.keys(rawAc).forEach(subId => {
if (Array.isArray(rawAc[subId])) {
audioClipsMap[subId] = rawAc[subId]
.filter(c => c && typeof c === 'object' && c.itemId && isFinite(Number(c.start)) && isFinite(Number(c.end)) && Number(c.end) > Number(c.start))
.map(c => ({
id: String(c.id || ('clip-' + Date.now())),
itemId: String(c.itemId),
start: Math.max(0, Number(c.start)),
end: Math.max(1, Number(c.end)),
note: String(c.note || 'مقطع مهم').trim().slice(0, 80)
}));
}
});
saveAudioClipsState();
}
if (data.slideAudioLinksMap && typeof data.slideAudioLinksMap === 'object') {
const rawSl = sanitizePlainObject(data.slideAudioLinksMap);
slideAudioLinksMap = {};
Object.keys(rawSl).forEach(pdfId => {
const entry = rawSl[pdfId];
if (entry && typeof entry === 'object') {
const links = Array.isArray(entry.links) ? entry.links
.filter(l => l && isFinite(Number(l.page)) && Number(l.page) >= 1 && isFinite(Number(l.time)) && Number(l.time) >= 0)
.map(l => ({ page: Math.round(Number(l.page)), time: Math.max(0, Number(l.time)) }))
.sort((a, b) => a.time - b.time) : [];
slideAudioLinksMap[pdfId] = { recId: String(entry.recId || ''), links };
}
});
saveSlideAudioLinksState();
}
if (Array.isArray(data.pinnedItemIds)) { pinnedItemIds = data.pinnedItemIds.map(String).slice(0, 6); savePinnedItemsState(); }
if (Array.isArray(data.streakRestDays)) { streakRestDays = data.streakRestDays.filter(d => /^\d{4}-\d{2}-\d{2}$/.test(String(d))); saveStreakRestDaysState(); }
if (typeof data.accentColor === 'string' && ['teal', 'blue', 'olive', 'crimson'].includes(data.accentColor)) { setAccentColor(data.accentColor, false); }
if (data.density === 'compact' || data.density === 'comfortable') { compactDensityMode = data.density === 'compact'; safeStorageSet('lumina_density_v1', data.density); applyComfortPreferencesUI(); }
if (typeof data.scratchpadText === 'string') {
scratchpadText = data.scratchpadText;
safeStorageSet('lumina_scratchpad_txt_v1', scratchpadText);
}
return true;
}
function exportProgressBackup() {
const backupObj = buildBackupPayload(true);
const blob = new Blob([JSON.stringify(backupObj, null, 2)], { type: 'application/json' });
const url = URL.createObjectURL(blob);
const a = document.createElement('a');
a.href = url;
a.download = `lumina-progress-backup-${new Date().toISOString().slice(0, 10)}.json`;
document.body.appendChild(a);
a.click();
document.body.removeChild(a);
setTimeout(() => { try { URL.revokeObjectURL(url); } catch (e) {} }, 60000);
markBackupCompletedNow();
showToast(isIOSDevice() ? 'اضغط «تنزيل» لحفظ النسخة الاحتياطية في الملفات' : 'تم تنزيل ملف النسخة الاحتياطية');
}
function importProgressBackup(event) {
if (guardTouchLock()) { event.target.value = ''; return; }
const file = event.target.files[0];
event.target.value = '';
if (!file) return;
if (file.size > 15 * 1024 * 1024) {
showToast('حجم ملف النسخة الاحتياطية كبير جداً (الحد الأقصى 15MB)');
return;
}
const reader = new FileReader();
reader.onload = () => {
try {
const data = JSON.parse(reader.result);
if (!data || typeof data !== 'object' || Array.isArray(data) || data.app !== 'Lumina') {
showToast('ملف النسخة الاحتياطية غير صالح');
return;
}
pendingBackupImportData = data;
renderBackupPreviewBox(data, file.name);
} catch (e) {
showToast('حدث خطأ أثناء قراءة الملف');
}
};
reader.readAsText(file);
}
function renderBackupPreviewBox(data, fileName) {
const box = document.getElementById('backupPreviewBox');
if (!box) return;
const doneCnt = (data.completedMap && typeof data.completedMap === 'object') ? Object.keys(data.completedMap).length : 0;
const notesCnt = (data.notesMap && typeof data.notesMap === 'object') ? Object.keys(data.notesMap).length : 0;
const quizCnt = (data.quizHistoryMap && typeof data.quizHistoryMap === 'object') ? Object.keys(data.quizHistoryMap).length : 0;
const bmCnt = (data.bookmarksMap && typeof data.bookmarksMap === 'object') ? Object.values(data.bookmarksMap).reduce((a, b) => a + (Array.isArray(b) ? b.length : 0), 0) : 0;
let expDate = '';
if (data.exportedAt) {
try { expDate = new Date(data.exportedAt).toLocaleDateString(getUiLocale(), { year: 'numeric', month: 'short', day: 'numeric' }); } catch (e) {}
}
box.classList.remove('hidden');
box.innerHTML = `
        <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap;">
          <strong style="font-size:12px;color:var(--primary);">معاينة النسخة قبل الاستعادة</strong>
          <span style="font-size:10.5px;color:var(--text-muted);font-weight:700;">${escapeHtml(expDate || fileName || '')}</span>
        </div>
        <div class="backup-preview-grid">
          <div class="backup-preview-stat"><span>محاضرات مكتملة</span><strong>${doneCnt}</strong></div>
          <div class="backup-preview-stat"><span>ملاحظات</span><strong>${notesCnt}</strong></div>
          <div class="backup-preview-stat"><span>اختبارات محلولة</span><strong>${quizCnt}</strong></div>
          <div class="backup-preview-stat"><span>علامات صوتية</span><strong>${bmCnt}</strong></div>
        </div>
        <div style="display:flex;gap:6px;justify-content:flex-end;">
          <button type="button" class="btn btn-outline btn-sm" onclick="cancelBackupImportPreview()">إلغاء</button>
          <button type="button" class="btn btn-primary btn-sm" onclick="confirmBackupImportPreview()">تأكيد الاستعادة ✓</button>
        </div>
      `;
}
function cancelBackupImportPreview() {
pendingBackupImportData = null;
const box = document.getElementById('backupPreviewBox');
if (box) { box.classList.add('hidden'); box.innerHTML = ''; }
}
function confirmBackupImportPreview() {
if (!pendingBackupImportData) return;
const data = pendingBackupImportData;
pendingBackupImportData = null;
const box = document.getElementById('backupPreviewBox');
if (box) { box.classList.add('hidden'); box.innerHTML = ''; }
if (!applyImportedBackupData(data)) {
showToast('ملف النسخة الاحتياطية غير صالح');
return;
}
closeModal('backupModal');
renderDashboard();
if (currentSubject) renderSubjectView();
refreshSearchIfActive();
showToast('تمت استعادة جميع إنجازاتك وملاحظاتك بأمان ✓');
}
function bytesToBase64Url(bytes) {
let binary = '';
const chunk = 0x8000;
for (let i = 0; i < bytes.length; i += chunk) {
binary += String.fromCharCode.apply(null, bytes.subarray(i, i + chunk));
}
return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}
function base64UrlToBytes(b64url) {
const std = String(b64url || '').replace(/-/g, '+').replace(/_/g, '/');
const pad = std.length % 4 === 0 ? '' : '='.repeat(4 - (std.length % 4));
const binary = atob(std + pad);
const out = new Uint8Array(binary.length);
for (let i = 0; i < binary.length; i++) out[i] = binary.charCodeAt(i);
return out;
}
async function generateAndCopySyncCode() {
try {
const jsonStr = JSON.stringify(buildBackupPayload(false));
const rawBytes = new TextEncoder().encode(jsonStr);
let code = '';
if (typeof CompressionStream !== 'undefined') {
try {
const cs = new CompressionStream('deflate-raw');
const writer = cs.writable.getWriter();
writer.write(rawBytes);
writer.close();
const compBuf = await new Response(cs.readable).arrayBuffer();
code = 'LUM1:' + bytesToBase64Url(new Uint8Array(compBuf));
} catch (ce) {
code = 'LUM0:' + bytesToBase64Url(rawBytes);
}
} else {
code = 'LUM0:' + bytesToBase64Url(rawBytes);
}
markBackupCompletedNow();
const ta = document.getElementById('syncCodeTextarea');
if (ta) { ta.value = code; ta.select(); }
if (navigator.clipboard && navigator.clipboard.writeText) {
navigator.clipboard.writeText(code).then(() => showToast('تم توليد ونسخ رمز المزامنة السريع ✓')).catch(() => fallbackCopy(code, 'تم توليد ونسخ رمز المزامنة السريع ✓'));
} else {
fallbackCopy(code, 'تم توليد ونسخ رمز المزامنة السريع ✓');
}
} catch (e) {
showToast('تعذر توليد رمز المزامنة، جرّب التصدير بملف .json');
}
}
async function importFromSyncCode() {
if (guardTouchLock()) return;
const ta = document.getElementById('syncCodeTextarea');
const raw = (ta ? ta.value : '').trim().replace(/\s+/g, '');
if (!raw) {
showToast('الصق رمز المزامنة أولاً');
return;
}
if (raw.length > 2 * 1024 * 1024) {
showToast('الرمز كبير جداً — استخدم استعادة ملف .json');
return;
}
try {
let jsonStr = '';
if (raw.startsWith('LUM1:')) {
if (typeof DecompressionStream === 'undefined') {
showToast('متصفحك لا يدعم فك ضغط هذا الرمز — استخدم ملف .json');
return;
}
const compBytes = base64UrlToBytes(raw.slice(5));
const ds = new DecompressionStream('deflate-raw');
const writer = ds.writable.getWriter();
writer.write(compBytes);
writer.close();
const outBuf = await new Response(ds.readable).arrayBuffer();
jsonStr = new TextDecoder('utf-8').decode(outBuf);
} else if (raw.startsWith('LUM0:')) {
const plainBytes = base64UrlToBytes(raw.slice(5));
jsonStr = new TextDecoder('utf-8').decode(plainBytes);
} else {
showToast('رمز المزامنة غير صالح (يجب أن يبدأ بـ LUM1: أو LUM0:)');
return;
}
let data = null;
try {
data = JSON.parse(jsonStr);
} catch (parseErr) {
console.warn('Lumina sync code JSON parse failed:', parseErr);
showToast('بيانات رمز المزامنة غير صالحة');
return;
}
if (!applyImportedBackupData(data)) {
showToast('بيانات رمز المزامنة غير صالحة');
return;
}
closeModal('backupModal');
renderDashboard();
if (currentSubject) renderSubjectView();
refreshSearchIfActive();
showToast('تمت مزامنة إنجازاتك وملاحظاتك بنجاح ✓');
} catch (e) {
showToast('تعذر قراءة رمز المزامنة — تأكد من نسخه بالكامل بدون نقص');
}
}
function openGpaModal() {
if (!gpaCourses.length) resetDefaultGpaCourses(false);
const pg = document.getElementById('prevGpaInput');
const ph = document.getElementById('prevHoursInput');
if (pg) pg.value = safeStorageGet('lumina_prev_gpa_v1', '');
if (ph) ph.value = safeStorageGet('lumina_prev_hours_v1', '');
renderGpaCourses();
calculateComprehensiveGPA();
openModal('gpaModal');
}
function resetDefaultGpaCourses(notify = true) {
if (notify && guardTouchLock()) return;
gpaCourses = [
{ name: 'Head & Neck Anatomy', hours: 3, grade: '' },
{ name: 'Oral Biology & Physiology', hours: 3, grade: '' },
{ name: 'General Pathology', hours: 3, grade: '' },
{ name: 'General Microbiology', hours: 3, grade: '' }
];
saveGpaState();
renderGpaCourses();
calculateComprehensiveGPA();
if (notify) showToast('تمت استعادة مواد الموقع الافتراضية');
}
function addGpaCourseRow(name = '', hours = 2, grade = '') {
gpaCourses.push({ name, hours, grade });
saveGpaState();
renderGpaCourses();
calculateComprehensiveGPA();
}
function removeGpaCourseRow(idx) {
if (guardTouchLock()) return;
gpaCourses.splice(idx, 1);
saveGpaState();
renderGpaCourses();
calculateComprehensiveGPA();
}
function updateGpaCourseField(idx, field, val) {
if (!gpaCourses[idx]) return;
gpaCourses[idx][field] = val;
saveGpaState();
calculateComprehensiveGPA();
}
function renderGpaCourses() {
const container = document.getElementById('gpaCoursesList');
if (!container) return;
container.innerHTML = gpaCourses.map((c, idx) => `
        <div class="gpa-row">
          <input type="text" value="${escapeAttr(c.name)}" placeholder="اسم المادة..." oninput="updateGpaCourseField(${idx}, 'name', this.value)" />
          <input type="number" step="0.5" min="0" max="20" dir="ltr" value="${escapeAttr(c.hours)}" placeholder="ساعات" oninput="updateGpaCourseField(${idx}, 'hours', this.value)" />
          <input type="number" step="0.1" min="0" max="100" dir="ltr" value="${escapeAttr(c.grade)}" placeholder="العلامة" oninput="updateGpaCourseField(${idx}, 'grade', this.value)" />
          <button class="btn btn-danger btn-sm" onclick="removeGpaCourseRow(${idx})">✕</button>
        </div>
      `).join('');
}
function calculateComprehensiveGPA() {
let semPoints = 0;
let semHours = 0;
gpaCourses.forEach(c => {
const h = parseFloat(c.hours);
const g = parseFloat(c.grade);
if (!isNaN(h) && h > 0 && !isNaN(g) && g >= 0) {
semPoints += h * g;
semHours += h;
}
});
const semAvg = semHours > 0 ? (semPoints / semHours) : 0;
document.getElementById('semGpaResult').textContent = semAvg.toFixed(2) + '%';
document.getElementById('semHoursResult').textContent = `${semHours} ساعة معتمدة`;
const prevGpaRaw = document.getElementById('prevGpaInput').value;
const prevHoursRaw = document.getElementById('prevHoursInput').value;
safeStorageSet('lumina_prev_gpa_v1', prevGpaRaw);
safeStorageSet('lumina_prev_hours_v1', prevHoursRaw);
const prevGpa = parseFloat(prevGpaRaw);
const prevHours = parseFloat(prevHoursRaw);
let totalPoints = semPoints;
let totalHours = semHours;
if (!isNaN(prevGpa) && prevGpa >= 0 && !isNaN(prevHours) && prevHours > 0) {
totalPoints += prevGpa * prevHours;
totalHours += prevHours;
}
const cumAvg = totalHours > 0 ? (totalPoints / totalHours) : 0;
document.getElementById('cumGpaResult').textContent = cumAvg.toFixed(2) + '%';
document.getElementById('cumHoursResult').textContent = `${totalHours} ساعة إجمالية`;
}
function initDB() {
return new Promise((resolve) => {
let settled = false;
const done = (val) => {
if (settled) return;
settled = true;
clearTimeout(timer);
resolve(val);
};
const timer = setTimeout(() => { done(null); }, 1500);
try {
if (!('indexedDB' in window) || !window.indexedDB) { db = null; done(null); return; }
const req = indexedDB.open('LuminaDentalVaultDB_v2', 3);
req.onupgradeneeded = (e) => {
const d = e.target.result;
if (!d.objectStoreNames.contains('items')) {
const store = d.createObjectStore('items', { keyPath: 'id' });
store.createIndex('vaultId', 'vaultId', { unique: false });
}
if (!d.objectStoreNames.contains('offlineCache')) {
d.createObjectStore('offlineCache', { keyPath: 'id' });
}
if (!d.objectStoreNames.contains('sketches')) {
d.createObjectStore('sketches', { keyPath: 'id' });
}
};
req.onsuccess = (e) => { db = e.target.result; done(db); };
req.onerror = () => { db = null; done(null); };
req.onblocked = () => { db = null; done(null); };
} catch (e) { db = null; done(null); }
});
}
function dbGetAllForVault(vaultId) {
if (!db) return Promise.resolve([]);
return new Promise((resolve) => {
try {
const tx = db.transaction('items', 'readonly');
const idx = tx.objectStore('items').index('vaultId');
const req = idx.getAll(vaultId);
req.onsuccess = () => resolve((req.result || []).sort((a, b) => b.createdAt - a.createdAt));
req.onerror = () => resolve([]);
} catch (e) { resolve([]); }
});
}
function dbAddItem(item) {
if (!db) { showToast('المتصفح الحالي لا يدعم الحفظ المحلي؛ افتح الرابط في Chrome أو Safari'); return Promise.resolve(); }
return new Promise((resolve, reject) => {
try {
const tx = db.transaction('items', 'readwrite');
tx.objectStore('items').put(item);
tx.oncomplete = () => resolve();
tx.onerror = () => reject(tx.error);
} catch (e) { resolve(); }
});
}
function dbDeleteItem(id) {
if (!db) return Promise.resolve();
return new Promise((resolve) => {
try {
const tx = db.transaction('items', 'readwrite');
tx.objectStore('items').delete(id);
tx.oncomplete = () => resolve();
tx.onerror = () => resolve();
} catch (e) { resolve(); }
});
}
function dbGetAllOffline() {
if (!db) return Promise.resolve([]);
return new Promise((resolve) => {
try {
const tx = db.transaction('offlineCache', 'readonly');
const req = tx.objectStore('offlineCache').getAll();
req.onsuccess = () => resolve(req.result || []);
req.onerror = () => resolve([]);
} catch (e) { resolve([]); }
});
}
function dbGetAllOfflineKeys() {
if (!db) return Promise.resolve([]);
return new Promise((resolve) => {
try {
const tx = db.transaction('offlineCache', 'readonly');
const store = tx.objectStore('offlineCache');
if (typeof store.getAllKeys === 'function') {
const req = store.getAllKeys();
req.onsuccess = () => resolve(req.result || []);
req.onerror = () => resolve([]);
} else {
const req = store.getAll();
req.onsuccess = () => resolve((req.result || []).map(x => x && x.id).filter(Boolean));
req.onerror = () => resolve([]);
}
} catch (e) { resolve([]); }
});
}
function dbGetOfflineItem(id) {
if (!db) return Promise.resolve(null);
return new Promise((resolve) => {
try {
const tx = db.transaction('offlineCache', 'readonly');
const req = tx.objectStore('offlineCache').get(id);
req.onsuccess = () => resolve(req.result || null);
req.onerror = () => resolve(null);
} catch (e) { resolve(null); }
});
}
function dbPutOfflineItem(entry) {
if (!db) return Promise.reject(new Error('No IndexedDB'));
return new Promise((resolve, reject) => {
try {
const tx = db.transaction('offlineCache', 'readwrite');
tx.objectStore('offlineCache').put(entry);
tx.oncomplete = () => resolve();
tx.onerror = () => reject(tx.error);
} catch (e) { reject(e); }
});
}
function dbDeleteOfflineItem(id) {
if (!db) return Promise.resolve();
return new Promise((resolve) => {
try {
const tx = db.transaction('offlineCache', 'readwrite');
tx.objectStore('offlineCache').delete(id);
tx.oncomplete = () => resolve();
tx.onerror = () => resolve();
} catch (e) { resolve(); }
});
}
function dbGetAllSketches() {
if (!db || !db.objectStoreNames.contains('sketches')) return Promise.resolve([]);
return new Promise((resolve) => {
try {
const tx = db.transaction('sketches', 'readonly');
const req = tx.objectStore('sketches').getAll();
req.onsuccess = () => resolve(req.result || []);
req.onerror = () => resolve([]);
} catch (e) { resolve([]); }
});
}
function dbPutSketch(id, dataUrl) {
if (!db || !db.objectStoreNames.contains('sketches')) return Promise.resolve();
return new Promise((resolve) => {
try {
const tx = db.transaction('sketches', 'readwrite');
tx.objectStore('sketches').put({ id: String(id), dataUrl, updatedAt: Date.now() });
tx.oncomplete = () => resolve();
tx.onerror = () => resolve();
} catch (e) { resolve(); }
});
}
function dbDeleteSketch(id) {
if (!db || !db.objectStoreNames.contains('sketches')) return Promise.resolve();
return new Promise((resolve) => {
try {
const tx = db.transaction('sketches', 'readwrite');
tx.objectStore('sketches').delete(String(id));
tx.oncomplete = () => resolve();
tx.onerror = () => resolve();
} catch (e) { resolve(); }
});
}
function dbSyncAllSketchesFromMap() {
if (!db || !db.objectStoreNames.contains('sketches')) return Promise.resolve();
return new Promise((resolve) => {
try {
const tx = db.transaction('sketches', 'readwrite');
const store = tx.objectStore('sketches');
store.clear();
Object.keys(sketchesMap).forEach(k => {
if (isSafeImageDataUrl(sketchesMap[k])) {
store.put({ id: String(k), dataUrl: sketchesMap[k], updatedAt: Date.now() });
}
});
if (scratchpadImage && isSafeImageDataUrl(scratchpadImage)) {
store.put({ id: '__scratchpad__', dataUrl: scratchpadImage, updatedAt: Date.now() });
}
tx.oncomplete = () => resolve();
tx.onerror = () => resolve();
} catch (e) { resolve(); }
});
}
async function hydrateAndMigrateSketchesFromDB() {
if (!db || !db.objectStoreNames.contains('sketches')) return;
try {
const stored = await dbGetAllSketches();
const dbMap = {};
let dbScratch = '';
stored.forEach(row => {
if (!row || !row.id || !isSafeImageDataUrl(row.dataUrl)) return;
if (row.id === '__scratchpad__') dbScratch = row.dataUrl;
else dbMap[row.id] = row.dataUrl;
});
let hadLegacy = false;
Object.keys(sketchesMap).forEach(k => {
if (isSafeImageDataUrl(sketchesMap[k]) && !dbMap[k]) {
dbMap[k] = sketchesMap[k];
hadLegacy = true;
}
});
if (!dbScratch && isSafeImageDataUrl(scratchpadImage)) {
dbScratch = scratchpadImage;
hadLegacy = true;
}
sketchesMap = dbMap;
if (dbScratch) scratchpadImage = dbScratch;
if (hadLegacy) {
await dbSyncAllSketchesFromMap();
}
if (safeStorageGet('lumina_sketches_v1', '') !== '') safeStorageRemove('lumina_sketches_v1');
if (safeStorageGet('lumina_scratchpad_img_v1', '') !== '') safeStorageRemove('lumina_scratchpad_img_v1');
} catch (e) {}
}
async function refreshOfflineIndex() {
const keys = await dbGetAllOfflineKeys();
offlineSavedIds = {};
keys.forEach(id => { if (id) offlineSavedIds[id] = true; });
}
async function toggleOfflineSave(id) {
if (guardTouchLock()) return;
const item = allItemsById.get(id);
if (!item || !item.isGitHub) return;
if (offlineSavedIds[id]) {
await dbDeleteOfflineItem(id);
delete offlineSavedIds[id];
showToast('تمت إزالة الملف من الذاكرة الأوفلاين');
if (currentSubject) renderSubjectLists();
refreshSearchIfActive();
return;
}
showToast('جاري حفظ الملف للعمل بدون إنترنت...');
try {
if (item.kind === 'quizzes') {
const bytes = await loadItemBytesFast(item);
const jsonData = parseLenientJson(new TextDecoder('utf-8').decode(bytes));
const questions = normalizeQuizData(jsonData, { subject: item.subject || currentSubject || '', ghPath: item.ghPath || '' });
await dbPutOfflineItem({ id, kind: 'quizzes', questions, savedAt: Date.now() });
} else {
const bytes = await loadItemBytesFast(item);
const blob = new Blob([bytes], { type: item.mimeType || 'application/octet-stream' });
await dbPutOfflineItem({ id, kind: item.kind, blob, mimeType: item.mimeType, savedAt: Date.now() });
}
offlineSavedIds[id] = true;
showToast('تم الحفظ للمذاكرة بدون إنترنت');
if (currentSubject) renderSubjectLists();
refreshSearchIfActive();
} catch (e) {
showToast('تعذر حفظ الملف أوفلاين، تحقق من الإنترنت');
}
}
async function refreshLocalData(skipIfEmpty = false) {
const prevLen = localItems.length;
localItems = await dbGetAllForVault(currentVaultId);
if (skipIfEmpty && prevLen === 0 && localItems.length === 0) return false;
mergeAndRender();
return true;
}
function calcAutoBreakMins(studyMins) {
const m = Math.max(0, Math.round(Number(studyMins) || 0));
if (m <= 0) return 0;
if (m < 15) return Math.max(1, Math.round(m / 5));
return Math.max(5, Math.min(30, Math.round(m / 30) * 5));
}
function formatMinutesAr(mins) {
const n = Math.max(0, Math.round(Number(mins) || 0));
if (n === 0) return 'بدون استراحة';
if (n === 1) return 'دقيقة';
if (n === 2) return 'دقيقتان';
if (n >= 3 && n <= 10) return `${n} دقائق`;
return `${n} دقيقة`;
}
function loadPomodoroPrefs() {
try {
const raw = safeStorageGet('lumina_pomo_prefs_v1', '');
if (raw) {
const p = JSON.parse(raw);
if (p && typeof p === 'object') {
if (isFinite(Number(p.studyMins))) {
pomoStudyMins = Math.max(0, Math.min(180, Math.round(Number(p.studyMins))));
}
if (isFinite(Number(p.breakMins))) {
pomoBreakMins = Math.max(0, Math.min(60, Math.round(Number(p.breakMins))));
}
if (typeof p.autoBreak === 'boolean') pomoAutoBreak = p.autoBreak;
}
}
} catch (e) {}
pomoPhase = 'study';
pomoTotalSec = pomoStudyMins * 60;
pomoRemainingSec = pomoTotalSec;
}
const LUMINA_TIMER_SESSION_KEY = 'lumina_timer_session_v1';
function getDateKeyFromTs(ts) {
const d = new Date(ts || Date.now());
return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
function saveFocusTimerSession() {
try {
const now = Date.now();
const payload = {
mode: focusTimerMode === 'stopwatch' ? 'stopwatch' : 'pomodoro',
pomoPhase: pomoPhase === 'break' ? 'break' : 'study',
pomoRunning: !!pomoRunning,
pomoEndTime: pomoRunning ? (Number(pomoEndTime) || 0) : 0,
pomoRemainingSec: Math.max(0, Math.round(Number(pomoRemainingSec) || 0)),
pomoTotalSec: Math.max(0, Math.round(Number(pomoTotalSec) || 0)),
pomoStudyMins: Math.max(0, Math.round(Number(pomoStudyMins) || 25)),
pomoBreakMins: Math.max(0, Math.round(Number(pomoBreakMins) || 5)),
pomoSessionsCompleted: Math.max(0, Math.round(Number(pomoSessionsCompleted) || 0)),
pomoSessionDay: getDateKeyFromTs(now),
swRunning: !!swRunning,
swElapsedSec: Math.max(0, Math.round(Number(swElapsedSec) || 0)),
swStartedAt: swRunning ? (Number(swStartedAt) || now) : 0,
savedAt: now
};
safeStorageSet(LUMINA_TIMER_SESSION_KEY, JSON.stringify(payload));
} catch (e) {}
}
function recordDailyFocusMinutesForDay(mins, dayKey) {
const m = Math.max(0, Math.round(Number(mins) || 0));
if (!m) return;
const key = (dayKey && /^\d{4}-\d{2}-\d{2}$/.test(dayKey)) ? dayKey : getDateKeyFromTs(Date.now());
if (!dailyActivityMap[key] || typeof dailyActivityMap[key] !== 'object') {
dailyActivityMap[key] = { focusMins: 0, questions: 0, completed: 0 };
}
dailyActivityMap[key].focusMins = (Number(dailyActivityMap[key].focusMins) || 0) + m;
saveDailyActivityState();
if (typeof updateDailyActivityUI === 'function') updateDailyActivityUI();
}
function restoreFocusTimerSession() {
const raw = safeStorageGet(LUMINA_TIMER_SESSION_KEY, '');
if (!raw) return;
try {
const snap = JSON.parse(raw);
if (!snap || typeof snap !== 'object') return;
const now = Date.now();
const todayKey = getDateKeyFromTs(now);
if (snap.pomoSessionDay === todayKey && isFinite(Number(snap.pomoSessionsCompleted))) {
pomoSessionsCompleted = Math.max(0, Math.round(Number(snap.pomoSessionsCompleted)));
} else {
pomoSessionsCompleted = 0;
}
if (isFinite(Number(snap.pomoStudyMins))) pomoStudyMins = Math.max(0, Math.min(180, Math.round(Number(snap.pomoStudyMins))));
if (isFinite(Number(snap.pomoBreakMins))) pomoBreakMins = Math.max(0, Math.min(60, Math.round(Number(snap.pomoBreakMins))));
pomoPhase = snap.pomoPhase === 'break' ? 'break' : 'study';
pomoTotalSec = Math.max(0, Math.round(Number(snap.pomoTotalSec) || ((pomoPhase === 'study' ? pomoStudyMins : pomoBreakMins) * 60)));
let restoredNotice = '';
if (snap.pomoRunning && Number(snap.pomoEndTime) > 0) {
const endTs = Number(snap.pomoEndTime);
const left = Math.ceil((endTs - now) / 1000);
if (left > 0) {
pomoRunning = true;
pomoEndTime = endTs;
pomoRemainingSec = left;
clearInterval(pomoInterval);
pomoInterval = setInterval(syncPomodoroWallClock, 500);
restoredNotice = 'تم استئناف مؤقت التركيز تلقائياً ✓';
} else {
pomoRunning = false;
pomoEndTime = 0;
if (pomoPhase === 'study') {
const creditMins = Math.max(1, Math.round((pomoTotalSec || pomoStudyMins * 60) / 60));
pomoSessionsCompleted++;
recordDailyFocusMinutesForDay(creditMins, getDateKeyFromTs(endTs));
if (pomoBreakMins > 0 && pomoAutoBreak) {
const breakEndTs = endTs + pomoBreakMins * 60 * 1000;
const breakLeft = Math.ceil((breakEndTs - now) / 1000);
if (breakLeft > 0) {
pomoPhase = 'break';
pomoTotalSec = pomoBreakMins * 60;
pomoRemainingSec = breakLeft;
pomoRunning = true;
pomoEndTime = breakEndTs;
clearInterval(pomoInterval);
pomoInterval = setInterval(syncPomodoroWallClock, 500);
restoredNotice = `اكتملت جلستك (${creditMins} د) وسُجّلت تلقائياً — جاري وقت الاستراحة ✓`;
} else {
pomoPhase = 'study';
pomoTotalSec = pomoStudyMins * 60;
pomoRemainingSec = pomoTotalSec;
restoredNotice = `اكتملت جلستك (${creditMins} د) أثناء الإغلاق وسُجّلت في إنجازك ✓`;
}
} else {
pomoPhase = pomoBreakMins > 0 ? 'break' : 'study';
pomoTotalSec = (pomoPhase === 'break' ? pomoBreakMins : pomoStudyMins) * 60;
pomoRemainingSec = pomoTotalSec;
restoredNotice = `اكتملت جلستك (${creditMins} د) أثناء الإغلاق وسُجّلت في إنجازك ✓`;
}
} else {
pomoPhase = 'study';
pomoTotalSec = pomoStudyMins * 60;
pomoRemainingSec = pomoTotalSec;
restoredNotice = 'انتهت الاستراحة — جاهز لجلسة تركيز جديدة';
}
}
} else if (isFinite(Number(snap.pomoRemainingSec)) && Number(snap.pomoRemainingSec) > 0 && Number(snap.pomoRemainingSec) <= pomoTotalSec) {
pomoRunning = false;
pomoEndTime = 0;
pomoRemainingSec = Math.round(Number(snap.pomoRemainingSec));
}
const savedSwElapsed = Math.max(0, Math.round(Number(snap.swElapsedSec) || 0));
const savedSwStart = Number(snap.swStartedAt) || 0;
if (snap.swRunning && savedSwStart > 0 && (now - savedSwStart) < 16 * 3600 * 1000) {
swElapsedSec = savedSwElapsed;
swStartedAt = savedSwStart;
swRunning = true;
clearInterval(swInterval);
swInterval = setInterval(updateStopwatchUI, 500);
if (!restoredNotice) restoredNotice = 'تم استئناف العدّاد المفتوح تلقائياً ✓';
} else if (savedSwElapsed > 0 && (now - (Number(snap.savedAt) || 0)) < 24 * 3600 * 1000) {
swElapsedSec = savedSwElapsed;
swRunning = false;
swStartedAt = 0;
}
focusTimerMode = snap.mode === 'stopwatch' ? 'stopwatch' : 'pomodoro';
const tabP = document.getElementById('pomoTabPomodoro');
const tabS = document.getElementById('pomoTabStopwatch');
const paneP = document.getElementById('pomodoroDialPane');
const paneS = document.getElementById('stopwatchPane');
if (tabP) tabP.classList.toggle('active', focusTimerMode === 'pomodoro');
if (tabS) tabS.classList.toggle('active', focusTimerMode === 'stopwatch');
if (paneP) paneP.classList.toggle('hidden', focusTimerMode !== 'pomodoro');
if (paneS) paneS.classList.toggle('hidden', focusTimerMode !== 'stopwatch');
syncPomodoroCustomInputs();
updatePomodoroUI();
if (typeof updateStopwatchUI === 'function') updateStopwatchUI();
saveFocusTimerSession();
if (restoredNotice) setTimeout(() => showToast(restoredNotice), 450);
} catch (e) {}
}
function savePomodoroPrefs() {
safeStorageSet('lumina_pomo_prefs_v1', JSON.stringify({
studyMins: pomoStudyMins,
breakMins: pomoBreakMins,
autoBreak: pomoAutoBreak
}));
}
function initPomodoroDial() {
if (pomoDialInitialized) return;
pomoDialInitialized = true;
loadPomodoroPrefs();
const ticksGroup = document.getElementById('pomoDialTicks');
if (ticksGroup) {
let svgParts = '';
for (let m = 0; m <= POMO_DIAL_STUDY_MAX; m += 5) {
const isMajor = (m % 15 === 0);
const angleDeg = (m / POMO_DIAL_BASE_SCALE) * 360;
const rad = (angleDeg - 90) * Math.PI / 180;
const r1 = isMajor ? 104 : 106;
const r2 = 110;
const x1 = (128 + r1 * Math.cos(rad)).toFixed(2);
const y1 = (128 + r1 * Math.sin(rad)).toFixed(2);
const x2 = (128 + r2 * Math.cos(rad)).toFixed(2);
const y2 = (128 + r2 * Math.sin(rad)).toFixed(2);
svgParts += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="${isMajor ? 'pomo-tick-major' : 'pomo-tick-minor'}" />`;
if (isMajor) {
const rl = 120;
const lx = (128 + rl * Math.cos(rad)).toFixed(2);
const ly = (128 + rl * Math.sin(rad)).toFixed(2);
svgParts += `<text x="${lx}" y="${ly}" class="pomo-tick-label">${m}</text>`;
}
}
ticksGroup.innerHTML = svgParts;
}
const dialSvg = document.getElementById('pomoDialSvg');
if (dialSvg) {
const applyPointerToDial = (clientX, clientY) => {
const rect = dialSvg.getBoundingClientRect();
if (!rect.width || !rect.height) return;
const cx = rect.left + rect.width / 2;
const cy = rect.top + rect.height / 2;
let deg = Math.atan2(clientY - cy, clientX - cx) * (180 / Math.PI) + 90;
if (deg < 0) deg += 360;
const maxStudyDeg = (POMO_DIAL_STUDY_MAX / POMO_DIAL_BASE_SCALE) * 360;
let rawMins;
if (deg > maxStudyDeg) {
rawMins = pomoStudyMins >= 45 ? POMO_DIAL_STUDY_MAX : 0;
} else {
rawMins = Math.round((deg / maxStudyDeg) * POMO_DIAL_STUDY_MAX);
}
if (pomoStudyMins <= 12 && rawMins >= 72) rawMins = 0;
else if (pomoStudyMins >= 78 && rawMins <= 18) rawMins = POMO_DIAL_STUDY_MAX;
rawMins = Math.max(0, Math.min(POMO_DIAL_STUDY_MAX, rawMins));
if (rawMins !== pomoStudyMins || pomoPhase !== 'study' || pomoRemainingSec !== rawMins * 60) {
pomoStudyMins = rawMins;
pomoBreakMins = calcAutoBreakMins(rawMins);
pomoPhase = 'study';
pomoTotalSec = pomoStudyMins * 60;
pomoRemainingSec = pomoTotalSec;
syncPomodoroCustomInputs();
updatePomodoroUI();
}
};
dialSvg.addEventListener('pointerdown', (e) => {
if (pomoRunning) {
showToast('أوقف المؤقت مؤقتاً لتعديل المدة من الحلقة');
return;
}
const rect = dialSvg.getBoundingClientRect();
const dx = e.clientX - (rect.left + rect.width / 2);
const dy = e.clientY - (rect.top + rect.height / 2);
const dist = Math.hypot(dx, dy);
const rRatio = dist / (rect.width / 2);
if (rRatio < 0.42 || rRatio > 1.15) return;
e.preventDefault();
pomoDialDragging = true;
dialSvg.classList.add('is-dragging');
if (dialSvg.setPointerCapture) {
try { dialSvg.setPointerCapture(e.pointerId); } catch (err) {}
}
applyPointerToDial(e.clientX, e.clientY);
});
dialSvg.addEventListener('pointermove', (e) => {
if (!pomoDialDragging || pomoRunning) return;
e.preventDefault();
applyPointerToDial(e.clientX, e.clientY);
});
const endDialDrag = (e) => {
if (!pomoDialDragging) return;
pomoDialDragging = false;
dialSvg.classList.remove('is-dragging');
if (e && dialSvg.releasePointerCapture) {
try { dialSvg.releasePointerCapture(e.pointerId); } catch (err) {}
}
savePomodoroPrefs();
};
dialSvg.addEventListener('pointerup', endDialDrag);
dialSvg.addEventListener('pointercancel', endDialDrag);
}
syncPomodoroCustomInputs();
updatePomodoroUI();
}
function openPomodoroModal() {
initPomodoroDial();
syncPomodoroCustomInputs();
updatePomodoroUI();
openModal('pomodoroModal');
}
function syncPomodoroCustomInputs() {
const sInp = document.getElementById('pomoCustomStudyInput');
const bInp = document.getElementById('pomoCustomBreakInput');
const autoBtn = document.getElementById('pomoAutoBreakBtn');
if (sInp) sInp.value = String(pomoStudyMins || 25);
if (bInp) bInp.value = String(pomoBreakMins);
if (autoBtn) {
autoBtn.classList.toggle('on', !!pomoAutoBreak);
autoBtn.textContent = pomoAutoBreak ? 'مفعّل ✓' : 'يدوي';
}
}
function togglePomodoroCustomPanel() {
const panel = document.getElementById('pomoCustomPanel');
const arrow = document.getElementById('pomoCustomArrow');
if (!panel) return;
const nowHidden = panel.classList.toggle('hidden');
if (arrow) arrow.textContent = nowHidden ? '▼' : '▲';
if (!nowHidden) syncPomodoroCustomInputs();
}
function stepPomoCustom(which, delta) {
const inp = document.getElementById(which === 'study' ? 'pomoCustomStudyInput' : 'pomoCustomBreakInput');
if (!inp) return;
const min = which === 'study' ? 1 : 0;
const max = which === 'study' ? 180 : 60;
const cur = parseInt(inp.value, 10);
const base = isNaN(cur) ? (which === 'study' ? 25 : 5) : cur;
inp.value = String(Math.max(min, Math.min(max, base + delta)));
}
function togglePomoAutoBreak() {
pomoAutoBreak = !pomoAutoBreak;
savePomodoroPrefs();
syncPomodoroCustomInputs();
}
function applyCustomPomodoro() {
const sInp = document.getElementById('pomoCustomStudyInput');
const bInp = document.getElementById('pomoCustomBreakInput');
const rawS = parseInt(sInp ? sInp.value : '25', 10);
const rawB = parseInt(bInp ? bInp.value : '5', 10);
if (isNaN(rawS) || rawS < 1) {
showToast('أدخل مدة جلسة صالحة (دقيقة واحدة على الأقل)');
return;
}
clearInterval(pomoInterval);
pomoInterval = null;
pomoRunning = false;
pomoEndTime = 0;
pomoStudyMins = Math.max(1, Math.min(180, rawS));
pomoBreakMins = isNaN(rawB) ? 0 : Math.max(0, Math.min(60, rawB));
pomoPhase = 'study';
pomoTotalSec = pomoStudyMins * 60;
pomoRemainingSec = pomoTotalSec;
savePomodoroPrefs();
saveFocusTimerSession();
syncPomodoroCustomInputs();
updatePomodoroUI();
const panel = document.getElementById('pomoCustomPanel');
const arrow = document.getElementById('pomoCustomArrow');
if (panel) panel.classList.add('hidden');
if (arrow) arrow.textContent = '▼';
showToast(`تم ضبط المؤقت: ${pomoStudyMins} د دراسة${pomoBreakMins > 0 ? ` + ${pomoBreakMins} د استراحة` : ''}`);
}
function switchPomodoroPhase(targetPhase, autoStart = false) {
if (targetPhase === 'break' && pomoBreakMins <= 0) {
showToast('لا توجد استراحة مضبوطة — حدّدها من «تحديد خاص» أو اسحب الحلقة');
return;
}
clearInterval(pomoInterval);
pomoInterval = null;
pomoRunning = false;
pomoEndTime = 0;
pomoPhase = targetPhase === 'break' ? 'break' : 'study';
pomoTotalSec = (pomoPhase === 'study' ? pomoStudyMins : pomoBreakMins) * 60;
pomoRemainingSec = pomoTotalSec;
if (autoStart && pomoRemainingSec > 0) {
pomoRunning = true;
pomoEndTime = Date.now() + pomoRemainingSec * 1000;
pomoInterval = setInterval(syncPomodoroWallClock, 500);
}
updatePomodoroUI();
saveFocusTimerSession();
}
function skipPomodoroPhase() {
if (pomoPhase === 'study' && pomoBreakMins > 0) {
switchPomodoroPhase('break', false);
showToast('تم التبديل إلى وقت الاستراحة');
} else {
switchPomodoroPhase('study', false);
showToast('تم التبديل إلى جلسة الدراسة');
}
}
function syncPomodoroWallClock() {
if (!pomoRunning || !pomoEndTime) return;
const left = Math.max(0, Math.ceil((pomoEndTime - Date.now()) / 1000));
pomoRemainingSec = left;
updatePomodoroUI();
if (left <= 0) {
clearInterval(pomoInterval);
pomoInterval = null;
pomoRunning = false;
pomoEndTime = 0;
playSoftChime();
if (pomoPhase === 'study') {
pomoSessionsCompleted++;
recordDailyFocusMinutes(pomoStudyMins);
if (pomoBreakMins > 0 && pomoAutoBreak) {
showToast(`أحسنت! انتهت الجلسة — بدأت استراحة ${pomoBreakMins} دقيقة`);
switchPomodoroPhase('break', true);
return;
}
if (pomoBreakMins > 0) {
pomoPhase = 'break';
pomoTotalSec = pomoBreakMins * 60;
pomoRemainingSec = pomoTotalSec;
showToast('انتهت جلسة الدراسة! اضغط لبدء الاستراحة');
} else {
pomoRemainingSec = pomoTotalSec;
showToast('انتهت جلسة الدراسة! أحسنت');
}
} else {
pomoPhase = 'study';
pomoTotalSec = pomoStudyMins * 60;
pomoRemainingSec = pomoTotalSec;
showToast('انتهت الاستراحة! جاهز لجلسة جديدة');
}
updatePomodoroUI();
saveFocusTimerSession();
}
}
function togglePomodoro() {
if (pomoRunning) {
syncPomodoroWallClock();
clearInterval(pomoInterval);
pomoInterval = null;
pomoRunning = false;
pomoEndTime = 0;
updatePomodoroUI();
saveFocusTimerSession();
} else {
if (pomoPhase === 'study' && pomoStudyMins <= 0) {
if (pomoBreakMins > 0) {
pomoPhase = 'break';
pomoTotalSec = pomoBreakMins * 60;
pomoRemainingSec = pomoTotalSec;
} else {
showToast('اسحب النقطة على الحلقة لتحديد مدة الجلسة أولاً');
return;
}
}
if (pomoRemainingSec <= 0) {
pomoTotalSec = (pomoPhase === 'study' ? pomoStudyMins : pomoBreakMins) * 60;
pomoRemainingSec = pomoTotalSec;
}
if (pomoRemainingSec <= 0) {
showToast('حدّد مدة صالحة أولاً');
return;
}
pomoRunning = true;
pomoEndTime = Date.now() + pomoRemainingSec * 1000;
updatePomodoroUI();
clearInterval(pomoInterval);
pomoInterval = setInterval(syncPomodoroWallClock, 500);
saveFocusTimerSession();
}
}
function resetPomodoro() {
clearInterval(pomoInterval);
pomoInterval = null;
pomoRunning = false;
pomoEndTime = 0;
pomoPhase = 'study';
pomoTotalSec = pomoStudyMins * 60;
pomoRemainingSec = pomoTotalSec;
updatePomodoroUI();
saveFocusTimerSession();
}
function updatePomodoroUI() {
const str = formatSeconds(pomoRemainingSec);
const headerTime = document.getElementById('pomoHeaderTime');
const headerBtn = document.getElementById('pomoHeaderBtn');
const bigTimer = document.getElementById('pomoBigTimer');
const modeLabel = document.getElementById('pomoModeLabel');
const dialHint = document.getElementById('pomoDialHint');
const phaseBadge = document.getElementById('pomoPhaseBadge');
const phaseBadgeText = document.getElementById('pomoPhaseBadgeText');
const startBtn = document.getElementById('pomoStartPauseBtn');
const switchBtn = document.getElementById('pomoSwitchPhaseBtn');
const studyValEl = document.getElementById('pomoStudyVal');
const breakValEl = document.getElementById('pomoBreakVal');
const legendStudy = document.getElementById('pomoLegendStudy');
const legendBreak = document.getElementById('pomoLegendBreak');
const sessionSub = document.getElementById('pomoSessionCountLabel');
const dialSvg = document.getElementById('pomoDialSvg');
const studyArc = document.getElementById('pomoStudyArc');
const breakArc = document.getElementById('pomoBreakArc');
const breakOutline = document.getElementById('pomoBreakArcOutline');
const knobGroup = document.getElementById('pomoKnobGroup');
const isBreak = pomoPhase === 'break';
const isPausedMidway = !pomoRunning && pomoRemainingSec > 0 && pomoRemainingSec < pomoTotalSec;
if (headerTime) headerTime.textContent = str;
if (headerBtn) headerBtn.classList.toggle('active', pomoRunning);
if (dialSvg) dialSvg.classList.toggle('is-breathing', pomoRunning);
updateDynamicBrowserTitle();
if (bigTimer) bigTimer.textContent = str;
if (modeLabel) {
modeLabel.textContent = pomoBreakMins > 0
? `${pomoStudyMins} د دراسة + ${pomoBreakMins} د استراحة`
: `${pomoStudyMins} د دراسة (بدون استراحة)`;
}
if (dialHint) {
if (pomoRunning) dialHint.textContent = isBreak ? 'استمتع باستراحتك...' : 'جاري التركيز...';
else if (isBreak) dialHint.textContent = 'مرحلة الاستراحة جاهزة';
else dialHint.textContent = 'اسحب النقطة على الحلقة (0 – 90 د)';
}
if (phaseBadge) phaseBadge.classList.toggle('is-break', isBreak);
if (phaseBadgeText) phaseBadgeText.textContent = isBreak ? 'وقت استراحة' : 'جلسة دراسة';
if (startBtn) {
if (pomoRunning) startBtn.textContent = 'إيقاف مؤقت';
else if (isPausedMidway) startBtn.textContent = 'استكمال';
else startBtn.textContent = isBreak ? 'بدء الاستراحة' : 'بدء الجلسة';
}
if (switchBtn) {
switchBtn.textContent = isBreak ? 'للجلسة' : 'للاستراحة';
switchBtn.classList.toggle('hidden', !isBreak && pomoBreakMins <= 0);
}
if (studyValEl) studyValEl.textContent = pomoStudyMins > 0 ? formatMinutesAr(pomoStudyMins) : '0 دقيقة';
if (breakValEl) breakValEl.textContent = formatMinutesAr(pomoBreakMins);
if (legendStudy) legendStudy.classList.toggle('is-active-study', !isBreak);
if (legendBreak) legendBreak.classList.toggle('is-active-break', isBreak);
if (sessionSub) {
sessionSub.textContent = pomoSessionsCompleted > 0
? `جلسات مكتملة اليوم: ${pomoSessionsCompleted} • اسحب النقطة لتعديل الوقت`
: 'اسحب النقطة لتحديد المدة (0 – 90 دقيقة)';
}
const dialMaxMins = Math.max(POMO_DIAL_BASE_SCALE, pomoStudyMins + pomoBreakMins);
const dialMaxSec = dialMaxMins * 60;
const studySecShown = isBreak ? 0 : Math.min(pomoRemainingSec, dialMaxSec);
const breakSecShown = isBreak ? Math.min(pomoRemainingSec, dialMaxSec) : (pomoBreakMins * 60);
const greenFrac = dialMaxSec > 0 ? Math.max(0, Math.min(1, studySecShown / dialMaxSec)) : 0;
const whiteFrac = dialMaxSec > 0 ? Math.max(0, Math.min(1 - greenFrac, breakSecShown / dialMaxSec)) : 0;
const greenDeg = greenFrac * 360;
const greenLen = greenFrac * POMO_RING_C;
const rawWhiteLen = whiteFrac * POMO_RING_C;
if (dialSvg) {
dialSvg.classList.toggle('is-locked-run', pomoRunning);
dialSvg.classList.toggle('is-break-phase', isBreak);
dialSvg.setAttribute('aria-valuenow', String(pomoStudyMins));
}
if (studyArc) {
if (greenLen > 0.5) {
studyArc.style.opacity = '1';
studyArc.setAttribute('stroke-dasharray', `${Math.max(1, greenLen - 1).toFixed(2)} ${POMO_RING_C.toFixed(2)}`);
studyArc.setAttribute('transform', 'rotate(-90 128 128)');
} else {
studyArc.style.opacity = '0';
studyArc.setAttribute('stroke-dasharray', `0 ${POMO_RING_C.toFixed(2)}`);
}
}
const showBoth = greenLen > 0.5 && rawWhiteLen > 0.5;
const whiteStartDeg = -90 + greenDeg + (showBoth ? 5.5 : 0);
const whiteTrimPx = showBoth ? Math.min(rawWhiteLen * 0.45, 20) : 0;
const whiteLen = Math.max(0, rawWhiteLen - whiteTrimPx);
[breakOutline, breakArc].forEach(el => {
if (!el) return;
if (whiteLen > 0.5) {
el.style.opacity = '1';
el.setAttribute('stroke-dasharray', `${whiteLen.toFixed(2)} ${POMO_RING_C.toFixed(2)}`);
el.setAttribute('transform', `rotate(${whiteStartDeg.toFixed(2)} 128 128)`);
} else {
el.style.opacity = '0';
el.setAttribute('stroke-dasharray', `0 ${POMO_RING_C.toFixed(2)}`);
}
});
if (knobGroup) {
const knobAngleDeg = isBreak ? (whiteFrac * 360) : greenDeg;
const rad = (knobAngleDeg - 90) * Math.PI / 180;
const kx = (128 + POMO_RING_R * Math.cos(rad)).toFixed(2);
const ky = (128 + POMO_RING_R * Math.sin(rad)).toFixed(2);
knobGroup.setAttribute('transform', `translate(${kx}, ${ky})`);
}
}
function playSoftChime() {
try {
const ctx = new (window.AudioContext || window.webkitAudioContext)();
const osc = ctx.createOscillator();
const gain = ctx.createGain();
osc.type = 'sine';
osc.frequency.setValueAtTime(587.33, ctx.currentTime);
osc.frequency.setValueAtTime(880, ctx.currentTime + 0.18);
gain.gain.setValueAtTime(0.15, ctx.currentTime);
gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.7);
osc.connect(gain);
gain.connect(ctx.destination);
osc.start();
osc.stop(ctx.currentTime + 0.75);
} catch (e) {}
}
function openExamDatesModal() {
SUBJECTS.forEach(s => {
const el = document.getElementById('examDate_' + s.id);
if (el) el.value = examDatesMap[s.id] || '';
});
openModal('examDatesModal');
}
function saveExamDates() {
if (guardTouchLock()) return;
SUBJECTS.forEach(s => {
const val = document.getElementById('examDate_' + s.id).value;
if (val) examDatesMap[s.id] = val;
else delete examDatesMap[s.id];
});
saveExamDatesState();
closeModal('examDatesModal');
renderExamCountdown();
showToast('تم حفظ مواعيد الامتحانات');
}
function renderExamCountdown() {
const container = document.getElementById('examCountdownList');
if (!container) return;
const now = new Date();
const todayUtc = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
container.innerHTML = getOrderedSubjects().map(sub => {
const dStr = examDatesMap[sub.id];
const parts = typeof dStr === 'string' ? dStr.match(/^(\d{4})-(\d{2})-(\d{2})$/) : null;
if (!parts) {
return `
            <div class="exam-chip" onclick="openExamDatesModal()" style="cursor:pointer;">
              <div class="ex-name">${sub.name}</div>
              <div class="ex-days" style="font-size:11.5px;color:var(--text-muted);">+ حدّد التاريخ</div>
            </div>
          `;
}
const targetUtc = Date.UTC(parseInt(parts[1], 10), parseInt(parts[2], 10) - 1, parseInt(parts[3], 10));
const diffDays = Math.round((targetUtc - todayUtc) / 86400000);
let label = diffDays > 1 ? `باقي ${diffDays} يوم` : (diffDays === 1 ? 'غداً' : (diffDays === 0 ? 'اليوم' : 'انتهى'));
return `
          <div class="exam-chip" onclick="openExamDatesModal()" style="cursor:pointer;border-color:${sub.color}55;">
            <div class="ex-name">${sub.name}</div>
            <div class="ex-days" style="color:${diffDays <= 3 && diffDays >= 0 ? 'var(--danger)' : sub.color};">${label}</div>
            <div class="ex-date">${dStr}</div>
          </div>
        `;
}).join('');
}
const naturalCollator = new Intl.Collator(undefined, { numeric: true, sensitivity: 'base' });
function normalizeSortKey(raw) {
return String(raw || '')
.replace(/[\u0660-\u0669]/g, d => String(d.charCodeAt(0) - 0x0660))
.replace(/[\u06F0-\u06F9]/g, d => String(d.charCodeAt(0) - 0x06F0))
.replace(/[_\-\.\/]+/g, ' ')
.replace(/([a-zA-Z\u0600-\u06FF])(\d)/g, '$1 $2')
.replace(/(\d)([a-zA-Z\u0600-\u06FF])/g, '$1 $2')
.replace(/\s+/g, ' ')
.trim();
}
function extractItemNumber(item) {
const raw = String((item && (item.title || item.fileName)) || '')
.replace(/[\u0660-\u0669]/g, d => String(d.charCodeAt(0) - 0x0660))
.replace(/[\u06F0-\u06F9]/g, d => String(d.charCodeAt(0) - 0x06F0));
const isYearLike = (v) => Number.isInteger(v) && v >= 1990 && v <= 2099;
const parsePair = (str) => {
const parts = String(str).split('.');
const primary = parseInt(parts[0], 10);
const secondary = parts.length > 1 ? parseInt(parts[1], 10) : 0;
if (!isFinite(primary)) return null;
return { primary, secondary: isFinite(secondary) ? secondary : 0 };
};
const partSubMatch = raw.match(/(?:^|[\s_\-\.\/\(\)\[\]])(?:part|p|جزء|الجزء)\s*[:\-_\.]?\s*(\d{1,2})(?:$|[\s_\-\.\/\(\)\[\]])/i);
const partSubNum = partSubMatch ? (parseInt(partSubMatch[1], 10) || 0) : 0;
const withPartSub = (pair) => {
if (!pair) return null;
if (pair.secondary === 0 && partSubNum > 0) return { primary: pair.primary, secondary: partSubNum };
return pair;
};
const primaryKwRe = /(?:(?:تفريغ|تفاريغ|تفريغات|تفرغ|transcripts?|محاضرات|محاضرة|محاضره|lectures?|lec|labs?|لابات|لاب|عملي|practical|prac|quiz(?:zes)?|exams?|tests?|mcqs?|اختبار|امتحان|كويز|أسئلة|اسئلة|recordings?|rec|ريكورد|تسجيل|slides?|سلايدات|سلايد|videos?|vid|فيديو|ch|chapter|session|unit|topic|sheet|week|#)\s*(?:رقم\s*)?[:\-_\.]?\s*|(?:^|[\s_\-\.\/\(\)\[\]])l\s*[:\-_\.]?\s*)(\d+(?:\.\d+)?)/gi;
let m;
let fallbackAfter = null;
while ((m = primaryKwRe.exec(raw)) !== null) {
const pair = parsePair(m[1]);
if (!pair) continue;
if (!isYearLike(pair.primary)) return withPartSub(pair);
if (!fallbackAfter) fallbackAfter = pair;
}
const beforeKwMatch = raw.match(/(\d+(?:\.\d+)?)\s*[:\-_\.]?\s*(?:تفريغ|تفاريغ|تفريغات|تفرغ|transcripts?|محاضرات|محاضرة|محاضره|lectures?|lec|labs?|لاب|عملي|quiz|exam|ريكورد|فيديو)/i);
if (beforeKwMatch) {
const pair = parsePair(beforeKwMatch[1]);
if (pair && !isYearLike(pair.primary)) return withPartSub(pair);
}
const allNums = raw.match(/\d+(?:\.\d+)?/g) || [];
for (const tok of allNums) {
const pair = parsePair(tok);
if (pair && !isYearLike(pair.primary)) return withPartSub(pair);
}
if (partSubNum > 0) return { primary: partSubNum, secondary: 0 };
if (fallbackAfter) return fallbackAfter;
if (allNums.length) return parsePair(allNums[0]);
return null;
}
function getOrderScopeKey(subjectId, tab, category, lectureSub) {
const sub = subjectId || currentSubject || '';
if (!sub) return '';
const t = tab || currentTab || 'files';
const c = (category || currentCategory) === 'labs' ? 'labs' : 'lectures';
if (t === 'files' && c === 'lectures') {
const ls = (lectureSub || currentLectureSub) === 'transcripts' ? 'transcripts' : 'lectures';
return `${sub}|files|lectures|${ls}`;
}
if (t === 'paired') return `${sub}|paired`;
return `${sub}|${t}|${c}`;
}
function isCustomOrderActiveForScope(scopeKey) {
if (!scopeKey) return false;
const entry = customOrderMap && customOrderMap[scopeKey];
return !!(entry && entry.active && Array.isArray(entry.ids) && entry.ids.length > 0);
}
function sortItemsSmartly(items, orderOverride, scopeKey) {
const list = Array.isArray(items) ? items : [];
const order = orderOverride || currentSortOrder || 'desc';
const dir = order === 'asc' ? 1 : -1;
const decorated = list.map(item => {
const raw = (item && (item.title || item.fileName)) || '';
return {
item,
num: extractItemNumber(item),
norm: normalizeSortKey(raw),
raw
};
});
decorated.sort((a, b) => {
if (a.num !== null && b.num !== null) {
if (a.num.primary !== b.num.primary) return (a.num.primary - b.num.primary) * dir;
if (a.num.secondary !== b.num.secondary) return (a.num.secondary - b.num.secondary) * dir;
} else if (a.num !== null) {
return -1;
} else if (b.num !== null) {
return 1;
}
const cmp = naturalCollator.compare(a.norm, b.norm);
if (cmp !== 0) return cmp * dir;
const rawCmp = naturalCollator.compare(a.raw, b.raw);
if (rawCmp !== 0) return rawCmp * dir;
return (((a.item && a.item.createdAt) || 0) - ((b.item && b.item.createdAt) || 0)) * dir;
});
const baseSorted = decorated.map(d => d.item);
if (!orderOverride && scopeKey && isCustomOrderActiveForScope(scopeKey)) {
const customIds = customOrderMap[scopeKey].ids;
const rankMap = new Map();
customIds.forEach((id, idx) => { if (!rankMap.has(id)) rankMap.set(id, idx); });
const pinned = [];
const rest = [];
baseSorted.forEach(it => {
const k = it && (it.id || it.title);
if (k && rankMap.has(k)) pinned.push(it);
else rest.push(it);
});
pinned.sort((a, b) => rankMap.get(a.id || a.title) - rankMap.get(b.id || b.title));
return pinned.concat(rest);
}
return baseSorted;
}
function normalizeArabicText(str) {
const s = String(str || '');
return typeof s.normalize === 'function' ? s.normalize('NFC') : s;
}
function isLabItem(item) {
if (!item) return false;
const tag = normalizeArabicText((item.tag || '').trim());
if (tag === 'عملي' || tag === 'لاب') return true;
const combined = normalizeArabicText([item.title || '', item.fileName || '', item.ghPath || ''].join(' ')).toLowerCase();
if (/(?:^|[\s_\-\.\/\(\)\[\]])(lab|labs|practical|prac)(?:$|[\s_\-\.\/\(\)\[\]0-9])/i.test(combined)) return true;
if (/(?:^|[\s_\-\.\/\(\)\[\]])(لاب|لابات|اللاب|اللابات|عملي|العملي|مختبر|المختبر)(?:$|[\s_\-\.\/\(\)\[\]0-9])/.test(combined)) return true;
if (/لاب\s*\d+|عملي\s*\d+|lab\s*\d+/i.test(combined)) return true;
return false;
}
function getTranscriptSectionLabel(subjectId) {
if (subjectId === 'pathology') return 'تفاريغ By Majeda';
if (subjectId === 'oral' || subjectId === 'anatomy') return 'تفاريغ By Enas';
return 'تفاريغ';
}
function isTranscriptItem(item) {
if (!item || item.kind !== 'files') return false;
const tag = normalizeArabicText((item.tag || '').trim());
if (tag === 'تفاريغ' || tag === 'تفريغ') return true;
const combined = normalizeArabicText([item.title || '', item.fileName || '', item.ghPath || ''].join(' ')).toLowerCase();
if (/(?:تفريغ|تفاريغ|تفريغات|تفرغ)/.test(combined)) return true;
if (/(?:^|[\s_\-\.\/\(\)\[\]])(transcript|transcripts)(?:$|[\s_\-\.\/\(\)\[\]0-9])/i.test(combined)) return true;
if (item.subject === 'pathology' && /(?:^|[\s_\-\.\/\(\)\[\]])(majeda|ماجدة|ماجده)(?:$|[\s_\-\.\/\(\)\[\]0-9])/i.test(combined)) return true;
if ((item.subject === 'oral' || item.subject === 'anatomy') && /(?:^|[\s_\-\.\/\(\)\[\]])(enas|إيناس|ايناس)(?:$|[\s_\-\.\/\(\)\[\]0-9])/i.test(combined)) return true;
return false;
}

function updateSortOrderUI() {
const btn = document.getElementById('sortOrderBtn');
const lbl = document.getElementById('sortOrderLabel');
const ic = document.getElementById('sortOrderIcon');
const customBtn = document.getElementById('customOrderBtn');
const customLbl = document.getElementById('customOrderBtnLabel');
const scopeKey = getOrderScopeKey();
const isCustom = isCustomOrderActiveForScope(scopeKey);
const isAsc = currentSortOrder === 'asc';
if (btn) btn.classList.toggle('is-asc', !isCustom && isAsc);
if (lbl) lbl.textContent = isAsc ? 'تصاعدي (الأقدم)' : 'تنازلي (الأحدث)';
if (ic) {
ic.innerHTML = isAsc
? '<path d="M3 6h5M3 12h9M3 18h13"/><path d="M18 18V6m0 0-3 3m3-3 3 3"/>'
: '<path d="M3 6h13M3 12h9M3 18h5"/><path d="M18 6v12m0 0-3-3m3 3 3-3"/>';
}
if (customBtn) customBtn.classList.toggle('is-active', isCustom);
if (customLbl) customLbl.textContent = isCustom ? 'ترتيب مخصص ✓' : 'ترتيب مخصص';
}
function toggleSortOrder() {
const scopeKey = getOrderScopeKey();
const wasCustom = isCustomOrderActiveForScope(scopeKey);
if (wasCustom && customOrderMap[scopeKey]) {
customOrderMap[scopeKey].active = false;
saveCustomOrderState();
} else {
currentSortOrder = currentSortOrder === 'desc' ? 'asc' : 'desc';
safeStorageSet('lumina_sort_order_v1', currentSortOrder);
}
updateSortOrderUI();
if (currentSubject) {
renderSubjectLists();
renderMegaSourceSelector();
}
const q = document.getElementById('globalSearch').value.trim();
if (q) handleSearch(q);
showToast(currentSortOrder === 'desc' ? 'الترتيب: تنازلي (الأحدث أولاً)' : 'الترتيب: تصاعدي (الأقدم أولاً)');
}
function setCategoryFilter(cat) {
currentCategory = (cat === 'labs') ? 'labs' : 'lectures';
const lecBtn = document.getElementById('catLecturesBtn');
const labBtn = document.getElementById('catLabsBtn');
if (lecBtn) lecBtn.classList.toggle('active', currentCategory === 'lectures');
if (labBtn) labBtn.classList.toggle('active', currentCategory === 'labs');
updateSubjectControlVisibility();
updateSortOrderUI();
updateSubjectBreadcrumbUI();
persistNavState();
renderSubjectLists();
}
function setLectureSubFilter(sub) {
currentLectureSub = (sub === 'transcripts') ? 'transcripts' : 'lectures';
const subLecBtn = document.getElementById('subLecturesBtn');
const subTrBtn = document.getElementById('subTranscriptsBtn');
if (subLecBtn) subLecBtn.classList.toggle('active', currentLectureSub === 'lectures');
if (subTrBtn) subTrBtn.classList.toggle('active', currentLectureSub === 'transcripts');
updateSortOrderUI();
updateSubjectBreadcrumbUI();
persistNavState();
renderSubjectLists();
}
function isAudioFilename(filename) {
const lower = (filename || '').toLowerCase();
return AUDIO_EXTENSIONS.some(ext => lower.endsWith(ext));
}
function isQuizFilename(filename) {
return (filename || '').toLowerCase().endsWith('.json');
}
function guessMimeFromName(filename) {
const lower = (filename || '').toLowerCase();
if (lower.endsWith('.pdf')) return 'application/pdf';
if (lower.endsWith('.png')) return 'image/png';
if (lower.endsWith('.jpg') || lower.endsWith('.jpeg')) return 'image/jpeg';
if (lower.endsWith('.webp')) return 'image/webp';
if (lower.endsWith('.gif')) return 'image/gif';
if (lower.endsWith('.ppt')) return 'application/vnd.ms-powerpoint';
if (lower.endsWith('.pptx')) return 'application/vnd.openxmlformats-officedocument.presentationml.presentation';
if (lower.endsWith('.doc')) return 'application/msword';
if (lower.endsWith('.docx')) return 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
if (lower.endsWith('.xls')) return 'application/vnd.ms-excel';
if (lower.endsWith('.xlsx')) return 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
if (lower.endsWith('.txt') || lower.endsWith('.md')) return 'text/plain';
if (lower.endsWith('.mp3')) return 'audio/mpeg';
if (lower.endsWith('.m4a')) return 'audio/mp4';
if (lower.endsWith('.wav')) return 'audio/wav';
if (lower.endsWith('.ogg') || lower.endsWith('.opus')) return 'audio/ogg';
if (lower.endsWith('.webm')) return 'audio/webm';
if (lower.endsWith('.mp4') || lower.endsWith('.m4v')) return 'video/mp4';
if (lower.endsWith('.mov')) return 'video/quicktime';
if (lower.endsWith('.ogv')) return 'video/ogg';
if (lower.endsWith('.mkv')) return 'video/x-matroska';
if (lower.endsWith('.avi')) return 'video/x-msvideo';
if (lower.endsWith('.mpeg') || lower.endsWith('.mpg')) return 'video/mpeg';
if (lower.endsWith('.wmv')) return 'video/x-ms-wmv';
if (lower.endsWith('.flv')) return 'video/x-flv';
if (lower.endsWith('.ts')) return 'video/mp2t';
if (lower.endsWith('.json')) return 'application/json';
return 'application/octet-stream';
}
function isPdfItem(item) {
return (item.mimeType === 'application/pdf') || ((item.fileName || '').toLowerCase().endsWith('.pdf'));
}
function isImageItem(item) {
const m = (item.mimeType || '').toLowerCase();
const n = (item.fileName || '').toLowerCase();
return m.startsWith('image/') || ['.png', '.jpg', '.jpeg', '.webp', '.gif'].some(e => n.endsWith(e));
}
function isOfficeItem(item) {
const n = (item.fileName || '').toLowerCase();
return ['.ppt', '.pptx', '.doc', '.docx', '.xls', '.xlsx'].some(e => n.endsWith(e));
}
function isTextItem(item) {
const m = (item.mimeType || '').toLowerCase();
const n = (item.fileName || '').toLowerCase();
return m.startsWith('text/') || n.endsWith('.txt') || n.endsWith('.md');
}
function isVideoFilename(filename) {
const lower = (filename || '').toLowerCase();
return VIDEO_EXTENSIONS.some(ext => lower.endsWith(ext));
}
function isVideoItem(item) {
if (!item || item.isLink || (item.kind !== 'recordings' && item.kind !== 'files')) return false;
const m = (item.mimeType || '').toLowerCase();
const n = (item.fileName || '').toLowerCase();
return m.startsWith('video/') || VIDEO_EXTENSIONS.some(ext => n.endsWith(ext));
}
function extractEmbeddableVideoInfo(rawUrl) {
const safe = sanitizeHttpUrl(rawUrl || '');
if (!safe) return null;
try {
const u = new URL(safe);
const host = u.hostname.toLowerCase().replace(/^www\./, '');
if (host === 'youtube.com' || host === 'm.youtube.com' || host === 'youtu.be' || host === 'youtube-nocookie.com') {
let vidId = '';
if (host === 'youtu.be') {
vidId = u.pathname.replace(/^\/+/, '').split('/')[0] || '';
} else if (u.pathname === '/watch') {
vidId = u.searchParams.get('v') || '';
} else if (u.pathname.startsWith('/shorts/') || u.pathname.startsWith('/embed/') || u.pathname.startsWith('/live/')) {
vidId = u.pathname.split('/')[2] || '';
}
if (/^[a-zA-Z0-9_-]{11}$/.test(vidId)) {
return {
provider: 'youtube',
embedUrl: `https://www.youtube-nocookie.com/embed/${vidId}?rel=0&modestbranding=1`
};
}
}
if (host === 'drive.google.com') {
const m = u.pathname.match(/^\/file\/d\/([a-zA-Z0-9_-]{10,80})/);
if (m) {
return {
provider: 'gdrive',
embedUrl: `https://drive.google.com/file/d/${m[1]}/preview`
};
}
}
const pathLower = u.pathname.toLowerCase();
if (VIDEO_EXTENSIONS.some(ext => pathLower.endsWith(ext))) {
return { provider: 'direct', embedUrl: safe };
}
} catch (e) {}
return null;
}
function isEmbeddableVideoLink(item) {
return !!(item && item.isLink && extractEmbeddableVideoInfo(item.url));
}
function cleanDisplayTitle(filename) {
return (filename || '').replace(/\.[^/.]+$/, '').replace(/[_-]+/g, ' ').trim();
}
function inferTagFromFilename(filename, fullPath = '') {
const lower = normalizeArabicText([filename || '', fullPath || ''].join(' ')).toLowerCase();
if (/(?:تفريغ|تفاريغ|تفريغات|تفرغ)/.test(lower) || /(?:^|[\s_\-\.\/\(\)\[\]])(transcript|transcripts)(?:$|[\s_\-\.\/\(\)\[\]0-9])/i.test(lower)) return 'تفاريغ';
if (lower.includes('ملخص') || lower.includes('summary') || lower.includes('note')) return 'ملخص';
if (lower.includes('سنوات') || lower.includes('past') || lower.includes('exam') || lower.includes('quiz') || lower.includes('اسئلة') || lower.includes('أسئلة')) return 'أسئلة سنوات';
if (/(?:^|[\s_\-\.\/])(lab|labs|practical|prac)(?:$|[\s_\-\.\/0-9])/i.test(lower) || lower.includes('عملي') || lower.includes('لاب') || lower.includes('مختبر')) return 'عملي';
return 'مشترك';
}
function buildGitHubItemFromPath(relPath, size = 0, idx = 0, downloadUrl = '') {
const exactPath = String(relPath || '').replace(/^\/+/, '');
const exactParts = exactPath.split('/');
if (exactParts.length < 2) return null;
const topFolderExact = exactParts[0];
const fileNameExact = exactParts[exactParts.length - 1];
if (!fileNameExact || fileNameExact.toLowerCase() === 'readme.md' || fileNameExact.startsWith('.')) return null;
const topFolder = normalizeArabicText(topFolderExact);
const fileName = normalizeArabicText(fileNameExact);
const cleanPath = normalizeArabicText(exactPath);
let subjectId = null;
for (const [sId, fName] of Object.entries(GITHUB_CONFIG.folders)) {
if (topFolder.toLowerCase() === normalizeArabicText(fName).toLowerCase()) {
subjectId = sId;
break;
}
}
if (!subjectId) return null;
const isAudio = isAudioFilename(fileName);
const isVideo = isVideoFilename(fileName);
const isQuiz = isQuizFilename(fileName);
const encPath = exactParts.map(p => encodeURIComponent(p)).join('/');
const rawUrl = downloadUrl || `https://raw.githubusercontent.com/${GITHUB_CONFIG.owner}/${GITHUB_CONFIG.repo}/${GITHUB_CONFIG.branch}/${encPath}`;
const pagesUrl = `./${encPath}`;
const jsdelivrUrl = `https://cdn.jsdelivr.net/gh/${GITHUB_CONFIG.owner}/${GITHUB_CONFIG.repo}@${GITHUB_CONFIG.branch}/${encPath}`;
return {
id: 'gh-' + subjectId + '-' + btoa(unescape(encodeURIComponent(exactPath))).replace(/=/g, ''),
subject: subjectId,
kind: isQuiz ? 'quizzes' : ((isAudio || isVideo) ? 'recordings' : 'files'),
title: cleanDisplayTitle(fileName),
fileName,
ghFolder: topFolder,
ghPath: cleanPath,
tag: isQuiz ? 'اختبار' : inferTagFromFilename(fileName, cleanPath),
mimeType: guessMimeFromName(fileName),
size: size || 0,
remoteUrl: rawUrl,
pagesUrl,
jsdelivrUrl,
orderIdx: idx,
isGitHub: true,
isLink: false,
createdAt: 0
};
}
function mergeFreshWithCachedGitHubItems(incomingList, existingList) {
const mergedMap = new Map();
const keyFor = (it) => normalizeArabicText((it && (it.ghPath || it.id)) || '').toLowerCase();
(Array.isArray(existingList) ? existingList : []).forEach(it => {
if (!it) return;
const k = keyFor(it);
if (k) mergedMap.set(k, it);
});
(Array.isArray(incomingList) ? incomingList : []).forEach(it => {
if (!it) return;
const k = keyFor(it);
if (!k) return;
const prev = mergedMap.get(k);
if (prev && Array.isArray(prev.questions) && prev.questions.length && !(Array.isArray(it.questions) && it.questions.length)) {
it.questions = prev.questions;
}
mergedMap.set(k, it);
});
return Array.from(mergedMap.values());
}
function parseCatalogPayloadToItems(data) {
const files = Array.isArray(data && data.files) ? data.files : [];
if (!files.length) return null;
const items = [];
const catalogTimes = {};
files.forEach((entry, idx) => {
if (!entry || !entry.path) return;
const built = buildGitHubItemFromPath(entry.path, Number(entry.size) || 0, idx);
if (built) {
items.push(built);
const ts = Number(entry.updatedAt) || 0;
if (ts > 0 && built.ghPath) catalogTimes[built.ghPath] = ts;
}
});
if (!items.length) return null;
if (Object.keys(catalogTimes).length > 0) {
recentCommitTimesMap = { ...recentCommitTimesMap, ...catalogTimes };
safeStorageSet('lumina_recent_commits_v1', JSON.stringify({
treeSha: String(data.sha || latestTreeSha || ''),
fetchedAt: Date.now(),
times: recentCommitTimesMap
}));
}
const prevCatalogSig = safeStorageGet('lumina_catalog_sig_v1', '');
const nextCatalogSig = `${String(data.sha || '')}:${Number(data.generatedAt) || 0}:${items.length}`;
if (data.sha) {
latestTreeSha = String(data.sha);
safeStorageSet('lumina_gh_tree_sha', latestTreeSha);
}
if (nextCatalogSig && nextCatalogSig !== prevCatalogSig) {
safeStorageSet('lumina_catalog_sig_v1', nextCatalogSig);
if (prevCatalogSig) {
triggerAutoCacheRefreshInBackground();
}
}
return items;
}
function computeGitHubItemsFingerprint(list) {
if (!Array.isArray(list) || !list.length) return '';
return list.length + ':' + list.map(it => `${it.id}|${it.size || 0}`).join(',');
}
function saveCompactGitHubCache(list) {
if (!Array.isArray(list)) return;
const compact = list.map(it => {
if (!it || typeof it !== 'object') return it;
const copy = { ...it };
if (Array.isArray(copy.questions)) {
copy.qCount = copy.questions.length;
delete copy.questions;
}
return copy;
});
safeStorageSet('lumina_gh_cache', JSON.stringify(compact));
}
async function fetchAllViaStaticCatalog(manual = false) {
const proto = typeof window !== 'undefined' && window.location ? window.location.protocol : '';
if (proto !== 'https:' && proto !== 'http:') throw new Error('Static catalog requires http/https');
const bust = Date.now();
const localCatalogUrl = './catalog.json';
const rawCatalogUrl = `https://raw.githubusercontent.com/${GITHUB_CONFIG.owner}/${GITHUB_CONFIG.repo}/${GITHUB_CONFIG.branch}/catalog.json?t=${bust}`;
const fetchOneCatalog = async (url, cacheMode, timeoutMs) => {
const res = await fetchWithTimeout(url, { cache: cacheMode, headers: { 'Accept': 'application/json' } }, timeoutMs);
if (!res.ok) throw new Error('Catalog HTTP ' + res.status);
const d = await res.json();
if (!d || !Array.isArray(d.files) || !d.files.length) throw new Error('Catalog empty');
return d;
};
const applyNewerCatalogIfNeeded = (winner, other) => {
if (!other || other === winner) return;
const winnerTs = Number(winner.generatedAt) || 0;
const winnerCount = Array.isArray(winner.files) ? winner.files.length : 0;
const oTs = Number(other.generatedAt) || 0;
const oCount = Array.isArray(other.files) ? other.files.length : 0;
if ((oTs > winnerTs) || (oTs === winnerTs && oCount !== winnerCount && oCount > 0)) {
const newerItems = parseCatalogPayloadToItems(other);
if (newerItems && computeGitHubItemsFingerprint(newerItems) !== computeGitHubItemsFingerprint(githubItems)) {
const prevIds = new Set(githubItems.map(it => it && it.id).filter(Boolean));
const prevQ = {};
githubItems.forEach(it => { if (it && Array.isArray(it.questions) && it.questions.length) prevQ[it.id] = it.questions; });
newerItems.forEach(it => { if (prevQ[it.id]) it.questions = prevQ[it.id]; });
githubItems = newerItems;
updateSeenFilesMap(githubItems, true);
saveCompactGitHubCache(githubItems);
safeStorageSet('lumina_gh_sync_ts', String(Date.now()));
mergeAndRender();
updateSyncIndicators('ok', `متصل • ${githubItems.length}`, `متصل — ${githubItems.length} عنصر مشترك`);
let added = 0;
githubItems.forEach(it => { if (it && it.id && !prevIds.has(it.id)) added++; });
if (added > 0) showToast(`تمت إضافة ${added} عنصر جديد تلقائياً ✓`);
}
}
};
let winner = null;
if (!manual) {
try {
winner = await fetchOneCatalog(localCatalogUrl, 'no-cache', 2800);
const lastRawChk = parseInt(safeStorageGet('lumina_raw_cat_ts', '0'), 10) || 0;
if ((Date.now() - lastRawChk) > 5000) {
safeStorageSet('lumina_raw_cat_ts', String(Date.now()));
setTimeout(() => {
if (!navigator.onLine || document.hidden) return;
fetchOneCatalog(rawCatalogUrl, 'no-store', 3500)
.then(other => applyNewerCatalogIfNeeded(winner, other))
.catch(() => {});
}, 1200);
}
} catch (e) {
winner = await fetchOneCatalog(rawCatalogUrl, 'no-store', 3800);
}
} else {
const pLocal = fetchOneCatalog(localCatalogUrl, 'no-cache', 3200);
const pRaw = fetchOneCatalog(rawCatalogUrl, 'no-store', 3500);
winner = await new Promise((resolve, reject) => {
let failures = 0;
const onOk = (val) => resolve(val);
const onErr = () => {
failures++;
if (failures >= 2) reject(new Error('No catalog available'));
};
pLocal.then(onOk, onErr);
pRaw.then(onOk, onErr);
});
pLocal.then(other => applyNewerCatalogIfNeeded(winner, other)).catch(() => {});
pRaw.then(other => applyNewerCatalogIfNeeded(winner, other)).catch(() => {});
}
const items = parseCatalogPayloadToItems(winner);
if (!items) {
console.warn('Lumina catalog parse returned no recognized items');
throw new Error('Catalog had no recognized subject items');
}
return items;
}
async function fetchAllViaJsDelivr() {
const url = `https://data.jsdelivr.com/v1/packages/gh/${GITHUB_CONFIG.owner}/${GITHUB_CONFIG.repo}@${GITHUB_CONFIG.branch}?structure=flat`;
const res = await fetchWithTimeout(url, { cache: 'no-store', headers: { 'Accept': 'application/json' } }, 10000);
if (!res.ok) throw new Error('jsDelivr HTTP ' + res.status);
const data = await res.json();
const files = Array.isArray(data && data.files) ? data.files : [];
const items = [];
files.forEach((f, idx) => {
const built = buildGitHubItemFromPath(f.name, f.size || 0, idx);
if (built) items.push(built);
});
return items;
}
async function fetchAllViaGitHubTree() {
const url = `https://api.github.com/repos/${GITHUB_CONFIG.owner}/${GITHUB_CONFIG.repo}/git/trees/${GITHUB_CONFIG.branch}?recursive=1`;
const res = await fetchWithTimeout(url, { cache: 'no-store', headers: { 'Accept': 'application/vnd.github.v3+json' } }, 10000);
if (res.status === 403 || res.status === 429) {
safeStorageSet('lumina_gh_rl_until', String(Date.now() + 2 * 60 * 1000));
throw new Error('GitHub Rate Limit ' + res.status);
}
if (!res.ok) throw new Error('GitHub Tree HTTP ' + res.status);
const data = await res.json();
if (data && data.truncated) throw new Error('GitHub Tree truncated');
if (data && typeof data.sha === 'string' && data.sha) {
latestTreeSha = data.sha;
safeStorageSet('lumina_gh_tree_sha', latestTreeSha);
}
safeStorageRemove('lumina_gh_rl_until');
const tree = Array.isArray(data && data.tree) ? data.tree : [];
const items = [];
tree.forEach((entry, idx) => {
if (entry.type !== 'blob') return;
const built = buildGitHubItemFromPath(entry.path, entry.size || 0, idx);
if (built) items.push(built);
});
return items;
}
async function fetchFolderFromGitHub(subjectId, folderPath, depth = 0) {
if (depth > 4) return [];
const encodedFolder = String(folderPath || '').split('/').filter(Boolean).map(p => encodeURIComponent(p)).join('/');
const apiUrl = `https://api.github.com/repos/${GITHUB_CONFIG.owner}/${GITHUB_CONFIG.repo}/contents/${encodedFolder}?ref=${GITHUB_CONFIG.branch}`;
const res = await fetchWithTimeout(apiUrl, { cache: 'no-store', headers: { 'Accept': 'application/vnd.github.v3+json' } }, 10000);
if (res.status === 403 || res.status === 429) {
safeStorageSet('lumina_gh_rl_until', String(Date.now() + 2 * 60 * 1000));
throw new Error('GitHub Rate Limit ' + res.status);
}
if (!res.ok) {
if (res.status === 404) return [];
throw new Error('HTTP ' + res.status);
}
const data = await res.json();
if (!Array.isArray(data)) return [];
const directFiles = data
.filter(entry => entry && entry.type === 'file')
.map((entry, idx) => buildGitHubItemFromPath(entry.path, entry.size || 0, idx, entry.download_url || ''))
.filter(Boolean);
const subDirs = data.filter(entry => entry && entry.type === 'dir' && entry.path && !String(entry.name || '').startsWith('.'));
if (!subDirs.length) return directFiles;
const nestedResults = await Promise.allSettled(
subDirs.map(dir => fetchFolderFromGitHub(subjectId, dir.path, depth + 1))
);
nestedResults.forEach(r => {
if (r.status === 'fulfilled' && Array.isArray(r.value)) {
directFiles.push(...r.value);
}
});
return directFiles;
}
function updateSyncIndicators(state, shortMsg, longMsg) {
const dots = [document.getElementById('syncDot'), document.getElementById('drawerSyncDot')];
dots.forEach(d => {
if (!d) return;
d.className = state === 'loading' ? 'sync-dot loading' : (state === 'error' ? 'sync-dot error' : 'sync-dot');
});
const heroTxt = document.getElementById('syncText');
const drawerTxt = document.getElementById('drawerSyncText');
if (heroTxt) heroTxt.textContent = shortMsg;
if (drawerTxt) drawerTxt.textContent = longMsg || shortMsg;
}
function normalizeMediaItem(item) {
if (!item || typeof item !== 'object') return item;
const fname = item.fileName || '';
const rawMime = (item.mimeType || '').toLowerCase();
if (!item.isLink && fname && (!rawMime || rawMime === 'application/octet-stream')) {
const guessed = guessMimeFromName(fname);
if (guessed && guessed !== 'application/octet-stream') item.mimeType = guessed;
}
const isVidFile = !item.isLink && (isVideoFilename(fname) || (item.mimeType || '').toLowerCase().startsWith('video/'));
const isVidLink = !!(item.isLink && extractEmbeddableVideoInfo(item.url));
if ((isVidFile || isVidLink) && item.kind !== 'recordings') {
item.kind = 'recordings';
}
return item;
}
function hydrateCachedGitHubItems(deferRender = false) {
const cached = safeStorageGet('lumina_gh_cache', '');
if (!cached) return false;
try {
const parsed = JSON.parse(cached);
if (Array.isArray(parsed) && parsed.length) {
let migrated = false;
githubItems = parsed.map(it => {
const prevKind = it && it.kind;
const prevMime = it && it.mimeType;
if (it && Array.isArray(it.questions)) {
it.qCount = it.questions.length;
delete it.questions;
migrated = true;
}
const norm = normalizeMediaItem(it);
if (norm && (norm.kind !== prevKind || norm.mimeType !== prevMime)) migrated = true;
return norm;
});
if (migrated) saveCompactGitHubCache(githubItems);
isInitialSyncing = false;
if (deferRender) {
allItems = [...githubItems, ...localItems];
rebuildAllItemsIndex();
itemsCacheVersion++;
} else {
mergeAndRender();
}
updateSyncIndicators('ok', `متصل • ${githubItems.length}`, `جاهز — ${githubItems.length} عنصر`);
return true;
}
} catch (e) {}
return false;
}
let isSyncInFlight = false;
async function syncGitHubFiles(manual = false) {
if (isSyncInFlight) return;
if (!manual && githubItems.length > 0) {
const lastTs = parseInt(safeStorageGet('lumina_gh_sync_ts', '0'), 10) || 0;
if (Date.now() - lastTs < 3 * 1000) {
updateSyncIndicators('ok', `متصل • ${githubItems.length}`, `متصل — ${githubItems.length} عنصر مشترك`);
return;
}
}
isSyncInFlight = true;
updateSyncIndicators('loading', 'مزامنة...', 'جاري جلب الملفات...');
try {
const rlUntil = parseInt(safeStorageGet('lumina_gh_rl_until', '0'), 10) || 0;
const isRateLimited = !manual && (Date.now() < rlUntil);
const strategies = isRateLimited
? [
{ name: 'catalog', authoritative: true, fn: () => fetchAllViaStaticCatalog(manual) },
{ name: 'jsdelivr', authoritative: false, fn: fetchAllViaJsDelivr },
{ name: 'github', authoritative: true, fn: fetchAllViaGitHubTree }
]
: [
{ name: 'catalog', authoritative: true, fn: () => fetchAllViaStaticCatalog(manual) },
{ name: 'github', authoritative: true, fn: fetchAllViaGitHubTree },
{ name: 'jsdelivr', authoritative: false, fn: fetchAllViaJsDelivr }
];
let fetched = null;
let fetchedAuthoritative = false;
let fetchedSource = '';
for (const strategy of strategies) {
try {
const list = await strategy.fn();
if (Array.isArray(list) && list.length > 0) {
fetched = list;
fetchedAuthoritative = strategy.authoritative;
fetchedSource = strategy.name;
break;
}
} catch (e) {}
}
if (!fetched && Date.now() >= (parseInt(safeStorageGet('lumina_gh_rl_until', '0'), 10) || 0)) {
try {
const entries = Object.entries(GITHUB_CONFIG.folders);
const settled = await Promise.allSettled(
entries.map(([subjectId, folderName]) => fetchFolderFromGitHub(subjectId, folderName, 0))
);
const allOk = settled.every(r => r.status === 'fulfilled');
const combined = settled
.filter(r => r.status === 'fulfilled' && Array.isArray(r.value))
.flatMap(r => r.value);
if (combined.length > 0) {
fetched = combined;
fetchedAuthoritative = allOk;
fetchedSource = 'github_folders';
}
} catch (e) {
fetched = null;
}
}
if (fetched !== null) {
const prevFingerprint = computeGitHubItemsFingerprint(githubItems);
const prevIdsSet = new Set(githubItems.map(it => it && it.id).filter(Boolean));
const hadPrevItems = prevIdsSet.size > 0;
const prevQuestionsById = {};
githubItems.forEach(it => {
if (it && Array.isArray(it.questions) && it.questions.length) {
prevQuestionsById[it.id] = it.questions;
}
});
fetched.forEach(it => {
if (prevQuestionsById[it.id]) it.questions = prevQuestionsById[it.id];
});
if (!fetchedAuthoritative && githubItems.length > 0) {
githubItems = mergeFreshWithCachedGitHubItems(fetched, githubItems);
} else {
githubItems = fetched;
}
let addedCount = 0;
if (hadPrevItems) {
githubItems.forEach(it => {
if (it && it.id && !prevIdsSet.has(it.id)) addedCount++;
});
}
const nextFingerprint = computeGitHubItemsFingerprint(githubItems);
const listChanged = !hadPrevItems || (nextFingerprint !== prevFingerprint) || isInitialSyncing;
isInitialSyncing = false;
safeStorageSet('lumina_gh_sync_ts', String(Date.now()));
if (listChanged) {
updateSeenFilesMap(githubItems, fetchedAuthoritative);
saveCompactGitHubCache(githubItems);
safeStorageSet('lumina_gh_cache_source', fetchedAuthoritative ? 'github' : (fetchedSource || 'cdn'));
mergeAndRender();
}
const statusShort = fetchedAuthoritative ? `متصل • ${githubItems.length}` : `متصل (CDN) • ${githubItems.length}`;
const statusLong = fetchedAuthoritative
? `متصل — ${githubItems.length} عنصر مشترك`
: `متصل عبر CDN الآمن — ${githubItems.length} عنصر`;
updateSyncIndicators('ok', statusShort, statusLong);
if (fetchedAuthoritative && fetchedSource !== 'catalog') syncRecentGitHubCommits(manual);
if (addedCount > 0) {
triggerAutoCacheRefreshInBackground();
if (!manual) showToast(`تمت إضافة ${addedCount} عنصر جديد وتحديث الكاش تلقائياً ✓`);
}
if (manual) showToast(`تم التحديث بنجاح (${githubItems.length} عنصر مشترك)`);
} else {
isInitialSyncing = false;
hydrateCachedGitHubItems();
updateSyncIndicators('error', 'أوفلاين', 'وضع عدم الاتصال (النسخة المحفوظة)');
if (manual) showToast('تعذر التحديث الآن، يتم عرض النسخة المحفوظة');
console.warn('Lumina GitHub sync fallback:', e);
}
} finally {
isSyncInFlight = false;
}
}
function updateSeenFilesMap(items, pruneMissing = true) {
if (!Array.isArray(items) || !items.length) return;
const hadExisting = safeStorageGet('lumina_seen_files_v1', '') !== '';
const now = Date.now();
const nextMap = pruneMissing ? {} : { ...seenFileTimesMap };
items.forEach(it => {
if (!it || !it.id) return;
if (Object.prototype.hasOwnProperty.call(seenFileTimesMap, it.id)) {
nextMap[it.id] = seenFileTimesMap[it.id];
} else {
nextMap[it.id] = hadExisting ? now : 0;
}
});
seenFileTimesMap = nextMap;
safeStorageSet('lumina_seen_files_v1', JSON.stringify(seenFileTimesMap));
}
async function syncRecentGitHubCommits(force = false) {
if (isRecentSyncInFlight || !githubItems.length) return;
const commitsRlUntil = parseInt(safeStorageGet('lumina_gh_commits_rl_until', '0'), 10) || 0;
if (Date.now() < commitsRlUntil) return;
let cachedObj = null;
try {
cachedObj = JSON.parse(safeStorageGet('lumina_recent_commits_v1', 'null'));
} catch (e) { cachedObj = null; }
const hasCachedTimes = !!(cachedObj && cachedObj.times && Object.keys(cachedObj.times).length > 0);
if (hasCachedTimes) {
const shaUnchanged = latestTreeSha && cachedObj.treeSha && latestTreeSha === cachedObj.treeSha;
const freshEnough = (Date.now() - (Number(cachedObj.fetchedAt) || 0)) < 15 * 60 * 1000;
if (shaUnchanged || (!force && freshEnough)) return;
}
isRecentSyncInFlight = true;
try {
const listUrl = `https://api.github.com/repos/${GITHUB_CONFIG.owner}/${GITHUB_CONFIG.repo}/commits?sha=${GITHUB_CONFIG.branch}&per_page=10`;
const listRes = await fetchWithTimeout(listUrl, { cache: 'no-store', headers: { 'Accept': 'application/vnd.github.v3+json' } }, 10000);
if (listRes.status === 403 || listRes.status === 429) {
safeStorageSet('lumina_gh_commits_rl_until', String(Date.now() + 20 * 60 * 1000));
return;
}
if (!listRes.ok) return;
const commits = await listRes.json();
if (!Array.isArray(commits) || !commits.length) return;
const activePathsLower = {};
githubItems.forEach(it => {
if (it && it.ghPath) activePathsLower[normalizeArabicText(it.ghPath).toLowerCase()] = it.ghPath;
});
const freshTimes = {};
let foundCount = 0;
let inspectedCommits = 0;
const MAX_INSPECT = 3;
const TARGET_FILES = 5;
for (const c of commits) {
if (foundCount >= TARGET_FILES || inspectedCommits >= MAX_INSPECT) break;
const sha = c && c.sha;
if (!sha) continue;
const msg = String((c.commit && c.commit.message) || '').split('\n')[0].trim();
if (/^(?:update|edit|fix|modify)\s+index\.html$/i.test(msg) || /^delete\s+/i.test(msg)) continue;
inspectedCommits++;
try {
const detailUrl = `https://api.github.com/repos/${GITHUB_CONFIG.owner}/${GITHUB_CONFIG.repo}/commits/${encodeURIComponent(sha)}`;
const detRes = await fetchWithTimeout(detailUrl, { headers: { 'Accept': 'application/vnd.github.v3+json' } }, 9000);
if (detRes.status === 403 || detRes.status === 429) {
safeStorageSet('lumina_gh_commits_rl_until', String(Date.now() + 20 * 60 * 1000));
break;
}
if (!detRes.ok) continue;
const det = await detRes.json();
const dateStr = (det && det.commit && ((det.commit.committer && det.commit.committer.date) || (det.commit.author && det.commit.author.date)))
|| (c.commit && c.commit.committer && c.commit.committer.date) || '';
const ts = Date.parse(dateStr) || Date.now();
const files = Array.isArray(det && det.files) ? det.files : [];
files.forEach(f => {
if (!f || !f.filename || f.status === 'removed') return;
const canon = activePathsLower[normalizeArabicText(f.filename).toLowerCase()];
if (canon && !freshTimes[canon]) {
freshTimes[canon] = ts;
foundCount++;
}
});
} catch (e) {}
}
if (Object.keys(freshTimes).length > 0) {
const merged = {};
Object.keys(recentCommitTimesMap).forEach(k => {
if (activePathsLower[k.toLowerCase()]) merged[k] = recentCommitTimesMap[k];
});
Object.keys(freshTimes).forEach(k => {
merged[k] = Math.max(Number(merged[k]) || 0, freshTimes[k]);
});
recentCommitTimesMap = merged;
safeStorageSet('lumina_recent_commits_v1', JSON.stringify({
treeSha: latestTreeSha,
fetchedAt: Date.now(),
times: recentCommitTimesMap
}));
renderDashboard();
}
} catch (e) {
} finally {
isRecentSyncInFlight = false;
}
}
function getItemRecentTimestamp(item) {
if (!item) return 0;
if (!item.isGitHub) return Number(item.createdAt) || 0;
const normPath = item.ghPath ? normalizeArabicText(item.ghPath) : '';
const commitTs = normPath
? (Number(recentCommitTimesMap[normPath]) || Number(recentCommitTimesMap[item.ghPath]) || 0)
: 0;
const seenTs = Number(seenFileTimesMap[item.id]) || 0;
return Math.max(commitTs, seenTs);
}
function getLatestRecentItems(limit = 4) {
if (!allItems.length) return [];
const dated = allItems
.map(item => ({ item, ts: getItemRecentTimestamp(item) }))
.filter(x => x.ts > 0)
.sort((a, b) => {
if (b.ts !== a.ts) return b.ts - a.ts;
return naturalCollator.compare(
normalizeSortKey(b.item.title || b.item.fileName || ''),
normalizeSortKey(a.item.title || a.item.fileName || '')
);
});
const chosen = dated.slice(0, limit).map(x => x.item);
if (chosen.length >= limit) return chosen;
const chosenIds = new Set(chosen.map(i => i.id));
const perSubjectQueues = SUBJECTS.map(s =>
sortItemsSmartly(allItems.filter(i => i.subject === s.id && !chosenIds.has(i.id)), 'desc')
);
let added = true;
while (chosen.length < limit && added) {
added = false;
for (const q of perSubjectQueues) {
if (q.length && chosen.length < limit) {
chosen.push(q.shift());
added = true;
}
}
}
return chosen;
}
function formatRecentRelativeDate(ts) {
if (!ts || !isFinite(ts) || ts <= 0) return '';
const diffMs = Date.now() - ts;
if (diffMs < 0) return 'الآن';
const mins = Math.floor(diffMs / 60000);
if (mins < 5) return 'الآن';
if (mins < 60) return `منذ ${mins} د`;
const hours = Math.floor(mins / 60);
if (hours < 24) return hours === 1 ? 'منذ ساعة' : (hours === 2 ? 'منذ ساعتين' : `منذ ${hours} س`);
const days = Math.floor(hours / 24);
if (days === 1) return 'أمس';
if (days <= 7) return `منذ ${days} أيام`;
try {
return new Date(ts).toLocaleDateString(getUiLocale(), { month: 'short', day: 'numeric' });
} catch (e) {
return '';
}
}
let itemsCacheVersion = 0;
let allItemsById = new Map();
let relatedItemsIndexCache = { version: -1, map: {} };
let pairedBundlesCache = { version: -1, bySubject: {} };
function rebuildAllItemsIndex() {
const m = new Map();
for (let i = 0; i < allItems.length; i++) {
const it = allItems[i];
if (it && it.id) m.set(it.id, it);
}
allItemsById = m;
}
function mergeAndRender() {
githubItems.forEach(normalizeMediaItem);
localItems.forEach(normalizeMediaItem);
allItems = [...githubItems, ...localItems];
rebuildAllItemsIndex();
itemsCacheVersion++;
renderDashboard();
if (currentSubject) renderSubjectView();
const q = document.getElementById('globalSearch').value.trim();
if (q) handleSearch(q);
}
function generateVaultId() {
const chars = 'abcdefghjkmnpqrstuvwxyz23456789';
let part = '';
for (let i = 0; i < 6; i++) part += chars[Math.floor(Math.random() * chars.length)];
return 'lumina-' + part;
}
function initVaultId() {
const hash = window.location.hash || '';
const match = hash.match(/vault=([a-zA-Z0-9_-]+)/);
if (match) {
currentVaultId = match[1];
safeStorageSet('lumina_last_vault', currentVaultId);
} else {
currentVaultId = safeStorageGet('lumina_last_vault') || generateVaultId();
safeStorageSet('lumina_last_vault', currentVaultId);
}
document.getElementById('drawerVaultId').textContent = 'خزنة: ' + currentVaultId;
document.getElementById('vaultUrlDisplay').value = window.location.href.split('#')[0];
}
function updateDrawerThemeSegment(theme) {
document.querySelectorAll('#drawerThemeSeg .theme-seg-btn').forEach(btn => {
btn.classList.toggle('active', btn.dataset.themeVal === theme);
});
}
function setThemeDirect(theme, notify = true) {
if (notify) {
document.documentElement.classList.add('theme-transitioning');
setTimeout(() => document.documentElement.classList.remove('theme-transitioning'), 240);
}
document.documentElement.setAttribute('data-theme', theme);
safeStorageSet('lumina_theme', theme);
updateThemeIcon(theme);
updateDrawerThemeSegment(theme);
if (notify) {
const names = {
light: 'الوضع البلاتيني النهاري',
sepia: 'وضع القراءة الورقي الدافئ',
calm: 'الوضع الرمادي الهادئ (E-Ink)',
dark: 'الوضع الكربوني الليلي'
};
showToast(names[theme] || theme);
}
}
function initTheme() {
const saved = safeStorageGet('lumina_theme') || 'light';
setThemeDirect(saved, false);
}
function cycleTheme() {
const cur = document.documentElement.getAttribute('data-theme') || 'light';
const order = ['light', 'sepia', 'calm', 'dark'];
const next = order[(order.indexOf(cur) + 1) % order.length];
setThemeDirect(next, true);
}
function updateThemeIcon(theme) {
const btn = document.getElementById('themeBtn');
if (!btn) return;
if (theme === 'dark') {
btn.innerHTML = '<svg class="svg-ic" viewBox="0 0 24 24"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>';
} else if (theme === 'calm') {
btn.innerHTML = '<svg class="svg-ic" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 3v18"/></svg>';
} else if (theme === 'sepia') {
btn.innerHTML = '<svg class="svg-ic" viewBox="0 0 24 24"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>';
} else {
btn.innerHTML = '<svg class="svg-ic" viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32l1.41 1.41M2 12h2m16 0h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>';
}
}
function copyPrivateLink() {
const url = window.location.href.split('#')[0];
if (navigator.clipboard && navigator.clipboard.writeText) {
navigator.clipboard.writeText(url).then(() => showToast('تم نسخ رابط الموقع')).catch(() => fallbackCopy(url));
} else fallbackCopy(url);
}
function fallbackCopy(text, toastMsg = 'تم نسخ رابط الموقع') {
const ta = document.createElement('textarea');
ta.value = text;
document.body.appendChild(ta);
ta.select();
document.execCommand('copy');
document.body.removeChild(ta);
if (toastMsg) showToast(toastMsg);
}
function openVaultModal() {
document.getElementById('vaultUrlDisplay').value = window.location.href.split('#')[0];
openModal('vaultModal');
}
function destroySplitPanes() {
['left', 'right'].forEach(side => {
if (splitPdfControllers[side]) {
try { splitPdfControllers[side].destroy(); } catch (e) {}
splitPdfControllers[side] = null;
}
});
const lb = document.getElementById('splitLeftBody');
const rb = document.getElementById('splitRightBody');
if (lb) lb.innerHTML = '';
if (rb) rb.innerHTML = '';
}
function updateSplitSyncBtnUI() {
const btn = document.getElementById('btnSplitSyncLock');
if (!btn) return;
btn.classList.toggle('btn-primary', splitSyncLocked);
btn.classList.toggle('btn-outline', !splitSyncLocked);
btn.textContent = splitSyncLocked ? 'تزامن الصفحات ✓' : 'تزامن الصفحات: إيقاف';
}
function toggleSplitSyncLock() {
splitSyncLocked = !splitSyncLocked;
updateSplitSyncBtnUI();
showToast(splitSyncLocked ? 'تم تفعيل تزامن الصفحات بين السلايد والتفريغ ✓' : 'تم إيقاف تزامن الصفحات');
}
function swapSplitPanes() {
const leftSel = document.getElementById('splitLeftSelect');
const rightSel = document.getElementById('splitRightSelect');
if (!leftSel || !rightSel) return;
const tmp = leftSel.value;
leftSel.value = rightSel.value;
rightSel.value = tmp;
renderSplitPane('left');
renderSplitPane('right');
}
function onSplitPanePageChange(sourceSide, page, total) {
if (!splitSyncLocked || splitSyncingGuard || !splitViewActive) return;
const otherSide = sourceSide === 'left' ? 'right' : 'left';
const otherCtrl = splitPdfControllers[otherSide];
if (!otherCtrl || typeof otherCtrl.jumpToPage !== 'function' || typeof otherCtrl.getTotalPages !== 'function') return;
const otherTotal = otherCtrl.getTotalPages();
if (!otherTotal || otherTotal < 1) return;
let targetPage = page;
if (total > 1 && otherTotal > 1 && total !== otherTotal) {
const ratio = (page - 1) / (total - 1);
targetPage = Math.max(1, Math.min(otherTotal, Math.round(ratio * (otherTotal - 1)) + 1));
} else {
targetPage = Math.max(1, Math.min(otherTotal, page));
}
if (typeof otherCtrl.getPage === 'function' && otherCtrl.getPage() === targetPage) return;
splitSyncingGuard = true;
try { otherCtrl.jumpToPage(targetPage); } catch (e) {}
setTimeout(() => { splitSyncingGuard = false; }, 220);
}
function toggleSplitStudyView() {
splitViewActive = !splitViewActive;
const btn = document.getElementById('btnSplitView');
const splitBox = document.getElementById('splitStudyContainer');
const regBox = document.getElementById('regularSubjectContent');
if (btn) btn.classList.toggle('btn-primary', splitViewActive);
if (splitBox) splitBox.classList.toggle('hidden', !splitViewActive);
if (regBox) regBox.classList.toggle('hidden', splitViewActive);
updateSplitSyncBtnUI();
if (splitViewActive) populateSplitSelectors();
else destroySplitPanes();
}
function populateSplitSelectors() {
const subItems = sortItemsSmartly(allItems.filter(i => i.subject === currentSubject));
const leftSel = document.getElementById('splitLeftSelect');
const rightSel = document.getElementById('splitRightSelect');
if (!leftSel || !rightSel) return;
const optionsHtml = `<option value="">-- اختر عنصراً --</option>` + subItems.map(item => {
return `<option value="${item.id}">${escapeHtml(item.title)}</option>`;
}).join('');
leftSel.innerHTML = optionsHtml;
rightSel.innerHTML = optionsHtml;
const firstFile = subItems.find(i => i.kind === 'files');
const firstRecOrSecond = subItems.find(i => i.kind === 'recordings') || subItems[1];
if (firstFile) leftSel.value = firstFile.id;
if (firstRecOrSecond) rightSel.value = firstRecOrSecond.id;
renderSplitPane('left');
renderSplitPane('right');
}
let splitPdfControllers = { left: null, right: null };
async function renderSplitPane(side) {
const sel = document.getElementById(side === 'left' ? 'splitLeftSelect' : 'splitRightSelect');
const body = document.getElementById(side === 'left' ? 'splitLeftBody' : 'splitRightBody');
if (!sel || !body) return;
const reqId = ++splitRequestSeq[side];
if (splitPdfControllers[side]) {
try { splitPdfControllers[side].destroy(); } catch (e) {}
splitPdfControllers[side] = null;
}
const itemId = sel.value;
if (!itemId) {
body.innerHTML = `<div class="empty-state" style="padding:20px;">اختر ملفاً أو ريكورد من القائمة أعلاه للمقارنة</div>`;
return;
}
const item = allItemsById.get(itemId);
if (!item) return;
if (item.kind === 'recordings') {
if (isVideoItem(item)) {
const ctrl = await mountFastVideoPlayer(item, body, { compact: true });
if (reqId !== splitRequestSeq[side]) {
try { ctrl.destroy(); } catch (e) {}
return;
}
splitPdfControllers[side] = ctrl;
} else if (isEmbeddableVideoLink(item)) {
const ctrl = mountEmbeddedVideoViewer(item, body, { compact: true });
if (reqId !== splitRequestSeq[side]) {
try { ctrl.destroy(); } catch (e) {}
return;
}
splitPdfControllers[side] = ctrl;
} else {
body.innerHTML = renderItemCard(item, false);
syncActiveAudioCardUI();
}
} else if (item.kind === 'files' && !item.isLink) {
if (isPdfItem(item)) {
const ctrl = await mountFastPdfReader(item, body, { compact: true, onPageChange: (p, tot) => onSplitPanePageChange(side, p, tot) });
if (reqId !== splitRequestSeq[side]) {
try { ctrl.destroy(); } catch (e) {}
return;
}
splitPdfControllers[side] = ctrl;
} else if (isVideoItem(item)) {
const ctrl = await mountFastVideoPlayer(item, body, { compact: true });
if (reqId !== splitRequestSeq[side]) {
try { ctrl.destroy(); } catch (e) {}
return;
}
splitPdfControllers[side] = ctrl;
} else if (isImageItem(item)) {
await mountFastImageViewer(item, body, { compact: true });
} else if (item.isGitHub && isOfficeItem(item)) {
mountOfficeViewer(item, body, 'office');
} else {
body.innerHTML = renderItemCard(item, false);
}
} else if (isEmbeddableVideoLink(item)) {
const ctrl = mountEmbeddedVideoViewer(item, body, { compact: true });
if (reqId !== splitRequestSeq[side]) {
try { ctrl.destroy(); } catch (e) {}
return;
}
splitPdfControllers[side] = ctrl;
} else {
body.innerHTML = renderItemCard(item, false);
}
}
let didRestoreNavOnBoot = false;
function persistNavState() {
const stateObj = {
subject: currentSubject || null,
tab: currentTab || 'files',
category: currentCategory || 'lectures',
lectureSub: currentLectureSub || 'lectures',
tagFilter: currentTagFilter || '',
quizId: (activeQuiz && activeQuiz.id) ? activeQuiz.id : null
};
safeStorageSet('lumina_nav_state_v1', JSON.stringify(stateObj));
}
function restoreSavedNavState() {
if (didRestoreNavOnBoot) return;
didRestoreNavOnBoot = true;
const raw = safeStorageGet('lumina_nav_state_v1', '');
if (!raw) return;
try {
const st = JSON.parse(raw);
if (!st || !st.subject) return;
const validSub = SUBJECTS.some(s => s.id === st.subject);
if (!validSub) return;
const validTab = ['files', 'recordings', 'quizzes', 'paired'].includes(st.tab) ? st.tab : 'files';
const validCat = (st.category === 'labs') ? 'labs' : 'lectures';
const validLecSub = (st.lectureSub === 'transcripts') ? 'transcripts' : 'lectures';
currentSubject = st.subject;
currentTab = validTab;
currentCategory = validCat;
currentLectureSub = validLecSub;
currentTagFilter = st.tagFilter || '';
const lecBtn = document.getElementById('catLecturesBtn');
const labBtn = document.getElementById('catLabsBtn');
if (lecBtn) lecBtn.classList.toggle('active', currentCategory === 'lectures');
if (labBtn) labBtn.classList.toggle('active', currentCategory === 'labs');
const subLecBtn = document.getElementById('subLecturesBtn');
const subTrBtn = document.getElementById('subTranscriptsBtn');
if (subLecBtn) subLecBtn.classList.toggle('active', currentLectureSub === 'lectures');
if (subTrBtn) subTrBtn.classList.toggle('active', currentLectureSub === 'transcripts');
document.querySelectorAll('#filterChips .chip').forEach(c => {
c.classList.toggle('active', currentTagFilter !== '' && c.dataset.filter === currentTagFilter);
});
document.getElementById('homeView').classList.add('hidden');
document.getElementById('searchView').classList.add('hidden');
document.getElementById('subjectView').classList.remove('hidden');
setBottomNavActive(currentSubject);
renderSubjectView();
if (st.quizId && currentTab === 'quizzes') {
pendingRestoreQuizId = st.quizId;
}
} catch (e) {}
}
function togglePersonalTools(type) {
if (guardTouchLock()) return;
const map = { rec: ['recActionCard', 'recToolsArrow'], file: ['fileActionCard', 'fileToolsArrow'], quiz: ['quizBuilderCard', 'quizToolsArrow'] };
const [cId, aId] = map[type];
const isHidden = document.getElementById(cId).classList.toggle('hidden');
document.getElementById(aId).textContent = isHidden ? '▼' : '▲';
}
function setBottomNavActive(id) {
document.querySelectorAll('.nav-item').forEach(b => b.classList.remove('active'));
const el = document.getElementById('nav-' + id);
if (el) el.classList.add('active');
document.querySelectorAll('.drawer-sub-btn').forEach(b => b.classList.remove('active'));
const dEl = document.getElementById('drawerNav-' + id);
if (dEl) dEl.classList.add('active');
}
function saveCurrentListScrollPos() {
if (currentSubject && !activeQuiz) {
listScrollMemory[getOrderScopeKey()] = window.scrollY || 0;
}
}
function goHome() {
if (activeQuiz && !closeQuizRunner()) return;
saveCurrentListScrollPos();
destroySplitPanes();
splitViewActive = false;
currentSubject = null;
document.getElementById('homeView').classList.remove('hidden');
document.getElementById('subjectView').classList.add('hidden');
document.getElementById('searchView').classList.add('hidden');
document.getElementById('searchResults').innerHTML = '';
document.getElementById('globalSearch').value = '';
setBottomNavActive('home');
persistNavState();
renderDashboard();
window.scrollTo({ top: 0, behavior: 'smooth' });
}
function openSubject(subjectId, targetTab = null, targetCategory = 'lectures', targetLectureSub = 'lectures') {
if (activeQuiz && !closeQuizRunner()) return;
saveCurrentListScrollPos();
destroySplitPanes();
splitViewActive = false;
document.getElementById('splitStudyContainer').classList.add('hidden');
document.getElementById('regularSubjectContent').classList.remove('hidden');
document.getElementById('btnSplitView').classList.remove('btn-primary');
currentSubject = subjectId;
const rememberedTab = subjectLastTabMap && subjectLastTabMap[subjectId];
currentTab = targetTab || (['files', 'recordings', 'quizzes', 'paired'].includes(rememberedTab) ? rememberedTab : 'files');
currentCategory = (targetCategory === 'labs') ? 'labs' : 'lectures';
currentLectureSub = (targetLectureSub === 'transcripts') ? 'transcripts' : 'lectures';
currentTagFilter = '';
document.querySelectorAll('#filterChips .chip').forEach(c => c.classList.remove('active'));
const lecBtn = document.getElementById('catLecturesBtn');
const labBtn = document.getElementById('catLabsBtn');
if (lecBtn) lecBtn.classList.toggle('active', currentCategory === 'lectures');
if (labBtn) labBtn.classList.toggle('active', currentCategory === 'labs');
const subLecBtn = document.getElementById('subLecturesBtn');
const subTrBtn = document.getElementById('subTranscriptsBtn');
if (subLecBtn) subLecBtn.classList.toggle('active', currentLectureSub === 'lectures');
if (subTrBtn) subTrBtn.classList.toggle('active', currentLectureSub === 'transcripts');
updateSortOrderUI();
document.getElementById('homeView').classList.add('hidden');
document.getElementById('searchView').classList.add('hidden');
document.getElementById('searchResults').innerHTML = '';
document.getElementById('subjectView').classList.remove('hidden');
document.getElementById('globalSearch').value = '';
setBottomNavActive(subjectId);
persistNavState();
renderSubjectView();
const savedScrollY = listScrollMemory[getOrderScopeKey()] || 0;
window.scrollTo({ top: savedScrollY > 40 ? savedScrollY : 0, behavior: savedScrollY > 40 ? 'auto' : 'smooth' });
}
function resumeSavedRecording(itemId, subjectId) {
const targetItem = allItemsById.get(itemId);
if (!targetItem) return;
openSubject(subjectId, 'recordings', isLabItem(targetItem) ? 'labs' : 'lectures');
if (isVideoItem(targetItem) || isEmbeddableVideoLink(targetItem)) {
setTimeout(() => previewItem(itemId), 150);
} else {
setTimeout(() => togglePlayAudio(itemId), 150);
}
}
function resumeSavedDocument(itemId) {
const targetItem = allItemsById.get(itemId);
if (!targetItem) return;
previewItem(itemId);
}
function renderDashboard() {
renderExamCountdown();
updateDailyActivityUI();
const totalFiles = allItems.filter(i => i.kind === 'files').length;
const totalRecs = allItems.filter(i => i.kind === 'recordings').length;
const totalQuizzes = allItems.filter(i => i.kind === 'quizzes').length;
const totalCount = allItems.length;
const doneCount = allItems.filter(i => completedMap[i.id]).length;
const overallPct = totalCount ? Math.round((doneCount / totalCount) * 100) : 0;
animateCountUpEl(document.getElementById('statFiles'), totalFiles, '');
animateCountUpEl(document.getElementById('statRecordings'), totalRecs, '');
animateCountUpEl(document.getElementById('statQuizzes'), totalQuizzes, '');
animateCountUpEl(document.getElementById('statCompleted'), overallPct, '%');
updateHeroGreetingUI();
renderPinnedItemsBar();
if (typeof updateStreakUI === 'function') updateStreakUI();
const contSec = document.getElementById('continueListeningSection');
const contCard = document.getElementById('continueListeningCard');
const combinedMediaSaved = [
...Object.entries(audioProgressMap).map(([id, info]) => ({ id, info, isVid: false })),
...Object.entries(videoProgressMap).map(([id, info]) => ({ id, info, isVid: true }))
]
.filter(entry => entry.info && entry.info.time > 3 && (!entry.info.duration || entry.info.time < entry.info.duration - 3) && allItemsById.has(entry.id))
.sort((a, b) => (b.info.updatedAt || 0) - (a.info.updatedAt || 0));
if (combinedMediaSaved.length) {
const { id: itemId, info, isVid } = combinedMediaSaved[0];
const item = allItemsById.get(itemId);
const sub = SUBJECTS_BY_ID[item.subject];
const contTitleEl = document.getElementById('continueListeningTitle');
if (contTitleEl) contTitleEl.textContent = isVid ? 'أكمل المشاهدة' : 'أكمل الاستماع';
contSec.classList.remove('hidden');
contCard.innerHTML = `
          <div class="recent-card" onclick="resumeSavedRecording('${item.id}', '${item.subject}')">
            <div style="display:flex;align-items:center;gap:10px;min-width:0;flex:1;">
              <div class="item-badge-icon" style="width:36px;height:36px;">
                ${isVid ? getKindSvg('recordings', item) : '<svg class="svg-ic" viewBox="0 0 24 24"><polygon points="5 3 19 12 5 21 5 3"/></svg>'}
              </div>
              <div style="min-width:0;">
                <div style="font-size:13.5px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(item.title)}</div>
                <div style="font-size:11px;color:var(--text-muted);">
                  ${sub ? sub.name : ''}${isVid ? ' • فيديو' : ''} • متوقف عند <strong>${formatSeconds(info.time)}</strong>${info.duration ? ' / ' + formatSeconds(info.duration) : ''}
                </div>
              </div>
            </div>
            <span class="btn btn-primary btn-sm">${isVid ? 'متابعة الفيديو' : 'متابعة'}</span>
          </div>
        `;
} else {
contSec.classList.add('hidden');
}
const readSec = document.getElementById('continueReadingSection');
const readCard = document.getElementById('continueReadingCard');
if (readSec && readCard) {
const validRead = Object.keys(pdfPagesMemoryMap)
.map(id => {
const it = allItemsById.get(id);
return { id, meta: getSavedPdfMeta(id), item: (it && it.kind === 'files' && !it.isLink) ? it : null };
})
.filter(x => x.item && x.meta.page >= 1)
.sort((a, b) => (b.meta.updatedAt || 0) - (a.meta.updatedAt || 0) || (b.meta.page - a.meta.page));
if (validRead.length) {
const top = validRead[0];
const sub = SUBJECTS_BY_ID[top.item.subject];
const pageInfo = top.meta.total > 0
? `صفحة <strong>${top.meta.page}</strong> من ${top.meta.total}`
: `صفحة <strong>${top.meta.page}</strong>`;
const kindLbl = isTranscriptItem(top.item) ? getTranscriptSectionLabel(top.item.subject) : 'ملف PDF';
readSec.classList.remove('hidden');
readCard.innerHTML = `
            <div class="recent-card" onclick="resumeSavedDocument('${top.item.id}')">
              <div style="display:flex;align-items:center;gap:10px;min-width:0;flex:1;">
                <div class="item-badge-icon" style="width:36px;height:36px;">
                  <svg class="svg-ic" viewBox="0 0 24 24"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>
                </div>
                <div style="min-width:0;">
                  <div style="font-size:13.5px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(top.item.title)}</div>
                  <div style="font-size:11px;color:var(--text-muted);">
                    ${sub ? sub.name : ''} • ${escapeHtml(kindLbl)} • متوقف عند ${pageInfo}
                  </div>
                </div>
              </div>
              <span class="btn btn-primary btn-sm">متابعة القراءة</span>
            </div>
          `;
} else {
readSec.classList.add('hidden');
}
}
const circumference = 2 * Math.PI * 23;
const grid = document.getElementById('subjectsGrid');
grid.innerHTML = getOrderedSubjects().map(sub => {
const subAll = allItems.filter(i => i.subject === sub.id);
const files = subAll.filter(i => i.kind === 'files').length;
const recs = subAll.filter(i => i.kind === 'recordings').length;
const quizzes = subAll.filter(i => i.kind === 'quizzes').length;
const subDone = subAll.filter(i => completedMap[i.id]).length;
const subPct = subAll.length ? Math.round((subDone / subAll.length) * 100) : 0;
const dashOffset = circumference - (subPct / 100) * circumference;
const drawerBadge = document.getElementById('drawerCount-' + sub.id);
if (drawerBadge) drawerBadge.textContent = subAll.length;
return `
          <div class="subject-card" data-sub="${sub.id}" onclick="openSubject('${sub.id}')">
            <div class="subject-card-top">
              <div class="ring-wrap">
                <span class="ring-halo" style="background:${sub.color};"></span>
                <svg class="ring-svg" viewBox="0 0 52 52">
                  <circle class="ring-bg" cx="26" cy="26" r="23"/>
                  <circle class="ring-fg" cx="26" cy="26" r="23" style="stroke:${sub.color};stroke-dasharray:${circumference.toFixed(1)};stroke-dashoffset:${dashOffset.toFixed(1)};"/>
                </svg>
                <div class="ring-inner-icon" style="background:${sub.color};">${SUBJECT_SVGS[sub.id]}</div>
              </div>
              <div class="subject-meta">
                <div class="subject-meta-row">
                  <h3>${sub.name}</h3>
                  <span class="subject-pct-pill">${subPct}%</span>
                </div>
                <div class="en">${sub.en} • ${subDone}/${subAll.length} مكتمل</div>
              </div>
            </div>
            <div class="subject-counts">
              <div class="count-chip">
                <svg class="svg-ic sm" viewBox="0 0 24 24"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
                <span>${files} ملف</span>
              </div>
              <div class="count-chip">
                <svg class="svg-ic sm" viewBox="0 0 24 24"><path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/></svg>
                <span>${recs} ريكورد</span>
              </div>
              <div class="count-chip">
                <svg class="svg-ic sm" viewBox="0 0 24 24"><polyline points="9 11 12 14 22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>
                <span>${quizzes} اختبار</span>
              </div>
            </div>
            <div class="subject-card-bar" aria-hidden="true">
              <div class="subject-card-bar-fill" style="width:${subPct}%;background:${sub.color};"></div>
            </div>
          </div>
        `;
}).join('');
renderRecentUploadsSection();
}
function getAllRecentItemsChronological(subjectFilter = 'all') {
if (!allItems.length) return [];
const scoped = (subjectFilter && subjectFilter !== 'all')
? allItems.filter(i => i.subject === subjectFilter)
: allItems;
return scoped
.map(item => ({ item, ts: getItemRecentTimestamp(item) }))
.sort((a, b) => {
if (b.ts !== a.ts) return b.ts - a.ts;
const numA = extractItemNumber(a.item);
const numB = extractItemNumber(b.item);
if (numA && numB && numA.primary !== numB.primary) return numB.primary - numA.primary;
return naturalCollator.compare(
normalizeSortKey(b.item.title || b.item.fileName || ''),
normalizeSortKey(a.item.title || a.item.fileName || '')
);
});
}
function formatHistoryDayGroupLabel(ts) {
if (!ts || !isFinite(ts) || ts <= 0) return isEnglishUI() ? 'Earlier Uploads' : 'إضافات سابقة';
const d = new Date(ts);
const now = new Date();
const todayUtc = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
const itemUtc = Date.UTC(d.getFullYear(), d.getMonth(), d.getDate());
const diffDays = Math.round((todayUtc - itemUtc) / 86400000);
if (diffDays === 0) return isEnglishUI() ? 'Today' : 'اليوم';
if (diffDays === 1) return isEnglishUI() ? 'Yesterday' : 'أمس';
try {
return d.toLocaleDateString(getUiLocale(), { weekday: 'short', month: 'short', day: 'numeric', year: d.getFullYear() !== now.getFullYear() ? 'numeric' : undefined });
} catch (e) {
return d.toISOString().slice(0, 10);
}
}
function toggleRecentHistoryExpanded() {
recentHistoryExpanded = !recentHistoryExpanded;
if (!recentHistoryExpanded) {
recentHistoryLimit = 30;
recentHistoryFilterSub = 'all';
}
renderRecentUploadsSection();
}
function setRecentHistorySubjectFilter(subId) {
recentHistoryFilterSub = subId || 'all';
recentHistoryLimit = 30;
renderRecentUploadsSection();
}
function loadMoreRecentHistory() {
recentHistoryLimit += 30;
renderRecentUploadsSection();
}
function renderRecentItemCardHtml(item, ts, showFullDate = false) {
const sub = SUBJECTS_BY_ID[item.subject];
const whenStr = formatRecentRelativeDate(ts);
let exactClock = '';
if (showFullDate && ts > 0) {
try {
exactClock = new Date(ts).toLocaleTimeString(getUiLocale(), { hour: '2-digit', minute: '2-digit' });
} catch (e) {}
}
const kindTxt = item.kind === 'quizzes'
? 'اختبار تفاعلي'
: ((isVideoItem(item) || isEmbeddableVideoLink(item))
? 'فيديو'
: (item.kind === 'recordings'
? 'ريكورد صوتي'
: (isTranscriptItem(item) ? escapeHtml(getTranscriptSectionLabel(item.subject)) : 'ملف')));
return `
            <div class="recent-card" onclick="openSubject('${item.subject}', '${item.kind}', '${isLabItem(item) ? 'labs' : 'lectures'}', '${isTranscriptItem(item) ? 'transcripts' : 'lectures'}')">
              <div style="display:flex;align-items:center;gap:10px;min-width:0;flex:1;">
                <div class="item-badge-icon" style="width:34px;height:34px;">${getKindSvg(item.kind, item)}</div>
                <div style="min-width:0;">
                  <div style="font-size:13.5px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(item.title)}</div>
                  <div style="font-size:11px;color:var(--text-muted);">
                    ${sub ? sub.name : ''} • ${kindTxt}${whenStr ? ` • ${escapeHtml(whenStr)}` : ''}${exactClock ? ` (${escapeHtml(exactClock)})` : ''}
                  </div>
                </div>
              </div>
              <span style="font-size:12px;font-weight:700;color:var(--primary);flex-shrink:0;">فتح ←</span>
            </div>
          `;
}
function renderRecentUploadsSection() {
const recentSec = document.getElementById('recentSection');
const recentList = document.getElementById('recentList');
const toggleBtn = document.getElementById('recentHistoryToggleBtn');
const toggleLbl = document.getElementById('recentHistoryToggleLabel');
const ctrlBar = document.getElementById('recentHistoryControls');
const filterChips = document.getElementById('recentHistoryFilterChips');
const totalBadge = document.getElementById('recentHistoryTotalBadge');
const moreWrap = document.getElementById('recentHistoryMoreWrap');
if (!recentSec || !recentList) return;
if (!allItems.length) {
recentSec.classList.add('hidden');
return;
}
recentSec.classList.remove('hidden');
if (toggleBtn) {
toggleBtn.classList.toggle('is-open', recentHistoryExpanded);
toggleBtn.setAttribute('aria-expanded', recentHistoryExpanded ? 'true' : 'false');
}
if (toggleLbl) {
toggleLbl.textContent = recentHistoryExpanded ? 'عرض الأحدث فقط' : `سجل الإضافات الكامل (${allItems.length})`;
}
if (!recentHistoryExpanded) {
if (ctrlBar) ctrlBar.classList.add('hidden');
if (moreWrap) moreWrap.classList.add('hidden');
const latestItems = getLatestRecentItems(4);
recentList.innerHTML = latestItems.map(item => renderRecentItemCardHtml(item, getItemRecentTimestamp(item), false)).join('');
return;
}
if (ctrlBar) ctrlBar.classList.remove('hidden');
if (filterChips) {
const chips = [{ id: 'all', name: isEnglishUI() ? 'All' : 'الكل' }, ...getOrderedSubjects().map(s => ({ id: s.id, name: s.name }))];
filterChips.innerHTML = chips.map(c => `<button type="button" class="chip ${recentHistoryFilterSub === c.id ? 'active' : ''}" onclick="setRecentHistorySubjectFilter('${c.id}')">${escapeHtml(c.name)}</button>`).join('');
}
const allChron = getAllRecentItemsChronological(recentHistoryFilterSub);
if (totalBadge) totalBadge.textContent = `${allChron.length} عنصر`;
const slice = allChron.slice(0, recentHistoryLimit);
let htmlParts = [];
let lastGroup = '';
slice.forEach(({ item, ts }) => {
const grp = formatHistoryDayGroupLabel(ts);
if (grp !== lastGroup) {
lastGroup = grp;
htmlParts.push(`<div class="recent-date-divider">${escapeHtml(grp)}</div>`);
}
htmlParts.push(renderRecentItemCardHtml(item, ts, true));
});
recentList.innerHTML = htmlParts.length ? htmlParts.join('') : `<div class="empty-state"><strong>لا توجد ملفات في هذا القسم بعد</strong></div>`;
if (moreWrap) moreWrap.classList.toggle('hidden', allChron.length <= recentHistoryLimit);
}
function updateSubjectControlVisibility() {
const inQuizRunner = !!activeQuiz;
const bar = document.getElementById('listControlBar');
const catSeg = document.getElementById('categorySegmented');
const subBar = document.getElementById('lectureSubBar');
const subTrLbl = document.getElementById('subTranscriptsLabel');
const chips = document.getElementById('filterChips');
if (bar) bar.classList.toggle('hidden', inQuizRunner);
if (catSeg) catSeg.classList.toggle('hidden', currentTab === 'paired');
const showSubBar = !inQuizRunner && currentTab === 'files' && currentCategory === 'lectures';
if (subBar) subBar.classList.toggle('hidden', !showSubBar);
if (subTrLbl && currentSubject) subTrLbl.textContent = getTranscriptSectionLabel(currentSubject);
if (chips) chips.classList.toggle('hidden', inQuizRunner || currentTab === 'quizzes' || currentTab === 'paired');
}
function switchTab(tab) {
if (currentSubject) {
listScrollMemory[getOrderScopeKey()] = window.scrollY || 0;
subjectLastTabMap[currentSubject] = tab;
saveSubjectLastTabState();
}
currentTab = tab;
document.getElementById('tabFiles').classList.toggle('active', tab === 'files');
document.getElementById('tabRecordings').classList.toggle('active', tab === 'recordings');
document.getElementById('tabQuizzes').classList.toggle('active', tab === 'quizzes');
document.getElementById('tabPaired').classList.toggle('active', tab === 'paired');
document.getElementById('filesPanel').classList.toggle('hidden', tab !== 'files');
document.getElementById('recordingsPanel').classList.toggle('hidden', tab !== 'recordings');
document.getElementById('quizzesPanel').classList.toggle('hidden', tab !== 'quizzes');
document.getElementById('pairedPanel').classList.toggle('hidden', tab !== 'paired');
updateSubjectControlVisibility();
updateSortOrderUI();
updateSubjectBreadcrumbUI();
persistNavState();
renderSubjectLists();
}
function setTagFilter(tag) {
currentTagFilter = (currentTagFilter === tag) ? '' : tag;
document.querySelectorAll('#filterChips .chip').forEach(c => {
c.classList.toggle('active', currentTagFilter !== '' && c.dataset.filter === currentTagFilter);
});
persistNavState();
renderSubjectLists();
}
function computePairedBundles(subjectId) {
const pairedScope = getOrderScopeKey(subjectId, 'paired');
const pairedSig = isCustomOrderActiveForScope(pairedScope) ? customOrderMap[pairedScope].ids.join(',') : currentSortOrder;
const cacheKey = subjectId + '|' + pairedSig;
if (pairedBundlesCache.version === itemsCacheVersion && pairedBundlesCache.bySubject[cacheKey]) {
return pairedBundlesCache.bySubject[cacheKey];
}
if (pairedBundlesCache.version !== itemsCacheVersion) {
pairedBundlesCache = { version: itemsCacheVersion, bySubject: {} };
}
const subItems = allItems.filter(i => i.subject === subjectId);
const groups = {};
subItems.forEach(item => {
const baseKey = (item.title || '').toLowerCase().replace(/[^a-z0-9\u0600-\u06FF]/g, '').trim();
if (!baseKey) return;
if (!groups[baseKey]) groups[baseKey] = { title: item.title, files: [], recordings: [], quizzes: [] };
groups[baseKey][item.kind].push(item);
});
const list = Object.values(groups).filter(g => {
const typesCount = (g.files.length > 0 ? 1 : 0) + (g.recordings.length > 0 ? 1 : 0) + (g.quizzes.length > 0 ? 1 : 0);
return typesCount >= 2;
});
const sorted = sortItemsSmartly(list, null, pairedScope);
pairedBundlesCache.bySubject[cacheKey] = sorted;
return sorted;
}
function renderSubjectView() {
const sub = SUBJECTS_BY_ID[currentSubject];
if (!sub) return;
document.getElementById('subjectDetailTitle').textContent = sub.name;
document.getElementById('subjectDetailDesc').textContent = sub.desc;
const iconEl = document.getElementById('subjectDetailIcon');
iconEl.innerHTML = SUBJECT_SVGS[sub.id];
iconEl.style.background = sub.color;
const hdrCard = document.getElementById('subjectHeaderCard');
if (hdrCard) hdrCard.style.setProperty('--active-sub-color', sub.color);
updateSubjectBreadcrumbUI();
const subItems = allItems.filter(i => i.subject === currentSubject);
const doneCount = subItems.filter(i => completedMap[i.id]).length;
const pct = subItems.length ? Math.round((doneCount / subItems.length) * 100) : 0;
document.getElementById('subjectProgressPct').textContent = `${pct}%`;
document.getElementById('subjectProgressPct').style.color = sub.color;
document.getElementById('subjectProgressText').textContent = `${doneCount} / ${subItems.length} مكتمل`;
const bundles = computePairedBundles(currentSubject);
const tables = comparisonTablesMap[currentSubject] || [];
document.getElementById('tabFileCount').textContent = subItems.filter(i => i.kind === 'files').length;
document.getElementById('tabRecCount').textContent = subItems.filter(i => i.kind === 'recordings').length;
document.getElementById('tabQuizCount').textContent = subItems.filter(i => i.kind === 'quizzes').length;
document.getElementById('tabPairedCount').textContent = bundles.length + tables.length;
const mistakes = mistakeBankMap[currentSubject] || [];
const mbEl = document.getElementById('mistakeBankCount');
if (mbEl) mbEl.textContent = mistakes.length;
switchTab(currentTab);
}
function renderQuizPerformanceReport() {
const card = document.getElementById('subjectQuizPerfCard');
if (!card || !currentSubject) return;
const sub = SUBJECTS_BY_ID[currentSubject];
const subQuizzes = sortItemsSmartly(allItems.filter(i => i.subject === currentSubject && i.kind === 'quizzes'));
if (!subQuizzes.length) {
card.classList.add('hidden');
card.innerHTML = '';
return;
}
const attempted = [];
const unattempted = [];
subQuizzes.forEach(q => {
const h = quizHistoryMap[q.id];
if (h && h.total > 0) {
const lastPct = Math.min(100, h.lastPct !== undefined ? h.lastPct : Math.round(((h.lastScore || 0) / h.total) * 100));
const firstPct = Math.min(100, h.firstPct !== undefined ? h.firstPct : lastPct);
const bestPct = Math.min(100, h.bestPct !== undefined
? h.bestPct
: (h.bestScore !== undefined ? Math.round((h.bestScore / h.total) * 100) : lastPct));
attempted.push({
id: q.id,
title: q.title,
firstPct,
lastPct,
bestPct,
lastScore: Number(h.lastScore) || 0,
total: Number(h.total) || 0
});
} else {
unattempted.push(q);
}
});
const mistakesCount = (mistakeBankMap[currentSubject] || []).length;
card.classList.remove('hidden');
if (!attempted.length) {
const firstQuiz = subQuizzes[0];
card.innerHTML = `
          <div class="perf-report-head">
            <div style="display:flex;align-items:center;gap:7px;">
              <svg class="svg-ic sm" style="color:var(--primary);" viewBox="0 0 24 24"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>
              <strong style="font-size:13.5px;">تقرير أداء ${sub ? escapeHtml(sub.name) : 'المادة'} في الاختبارات</strong>
            </div>
            <span class="tag-pill">0 / ${subQuizzes.length} محلول</span>
          </div>
          <div class="perf-focus-row">
            <span style="color:var(--text-muted);">لديك <strong>${subQuizzes.length}</strong> اختبار جاهز — حل أول اختبار ليظهر لك متوسط درجاتك ونسبة تحسّنك تلقائياً.</span>
            ${firstQuiz ? `<button type="button" class="btn btn-primary btn-sm" onclick="startQuiz('${firstQuiz.id}')">ابدأ أول اختبار</button>` : ''}
          </div>
        `;
return;
}
const avgLastPct = Math.round(attempted.reduce((acc, x) => acc + x.lastPct, 0) / attempted.length);
const avgFirstPct = Math.round(attempted.reduce((acc, x) => acc + x.firstPct, 0) / attempted.length);
const avgDelta = avgLastPct - avgFirstPct;
const totalMastered = attempted.reduce((acc, x) => acc + x.lastScore, 0);
const totalTested = attempted.reduce((acc, x) => acc + x.total, 0);
const bestPct = Math.max(...attempted.map(x => x.bestPct));
const strongCount = attempted.filter(x => x.lastPct >= 80).length;
const midCount = attempted.filter(x => x.lastPct >= 60 && x.lastPct < 80).length;
const weakCount = attempted.filter(x => x.lastPct < 60).length;
const totalQ = subQuizzes.length;
const avgColor = avgLastPct >= 80 ? 'var(--success)' : (avgLastPct >= 60 ? 'var(--warning)' : 'var(--danger)');
const deltaStr = avgDelta > 0 ? `+${avgDelta}%` : (avgDelta < 0 ? `${avgDelta}%` : 'ثابت');
const deltaColor = avgDelta > 0 ? 'var(--success)' : (avgDelta < 0 ? 'var(--danger)' : 'var(--text-muted)');
const sortedByWeak = [...attempted].sort((a, b) => a.lastPct - b.lastPct);
const weakest = sortedByWeak[0];
let focusHtml = '';
if (weakest && weakest.lastPct < 80) {
focusHtml = `
          <div style="min-width:0;flex:1;">
            <strong>توصية المراجعة:</strong> ركّز على <span style="color:var(--danger);font-weight:800;">${escapeHtml(weakest.title)}</span> (درجتك الحالية ${weakest.lastPct}%).
          </div>
          <button type="button" class="btn btn-danger btn-sm" onclick="startQuiz('${weakest.id}')">راجعها الآن</button>
        `;
} else if (unattempted.length > 0) {
const nextQuiz = unattempted[0];
focusHtml = `
          <div style="min-width:0;flex:1;">
            <strong>أداء ممتاز!</strong> متبقي <strong>${unattempted.length}</strong> اختبار لم يُحل بعد — التالي: <span style="color:var(--primary);font-weight:800;">${escapeHtml(nextQuiz.title)}</span>.
          </div>
          <button type="button" class="btn btn-primary btn-sm" onclick="startQuiz('${nextQuiz.id}')">ابدأ التالي</button>
        `;
} else {
focusHtml = `
          <div style="min-width:0;flex:1;">
            <strong style="color:var(--success);">إتقان كامل للمادة!</strong> حللت جميع الاختبارات بمتوسط <strong>${avgLastPct}%</strong> وأعلى علامة <strong>${bestPct}%</strong>.
          </div>
          ${mistakesCount > 0 ? `<button type="button" class="btn btn-outline btn-sm" onclick="startMistakeBankQuiz()">تصفير الأخطاء (${mistakesCount})</button>` : ''}
        `;
}
card.innerHTML = `
        <div class="perf-report-head">
          <div style="display:flex;align-items:center;gap:7px;">
            <svg class="svg-ic sm" style="color:var(--primary);" viewBox="0 0 24 24"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>
            <strong style="font-size:13.5px;">تقرير أداء ${sub ? escapeHtml(sub.name) : 'المادة'} في الاختبارات</strong>
          </div>
          <span class="tag-pill">${attempted.length} / ${totalQ} اختبار محلول</span>
        </div>

        <div class="perf-kpi-grid">
          <div class="perf-kpi-tile">
            <div class="perf-kpi-val" style="color:${avgColor};">${avgLastPct}%</div>
            <div class="perf-kpi-lbl">متوسط الأداء</div>
          </div>
          <div class="perf-kpi-tile">
            <div class="perf-kpi-val" style="color:${deltaColor};">${deltaStr}</div>
            <div class="perf-kpi-lbl">مقارنة بأول محاولة</div>
          </div>
          <div class="perf-kpi-tile">
            <div class="perf-kpi-val" style="color:var(--primary);">${totalMastered}/${totalTested}</div>
            <div class="perf-kpi-lbl">أسئلة متقنة</div>
          </div>
          <div class="perf-kpi-tile">
            <div class="perf-kpi-val" style="color:var(--success);">${bestPct}%</div>
            <div class="perf-kpi-lbl">أعلى نتيجة</div>
          </div>
        </div>

        <div class="perf-mastery-bar" aria-label="توزيع مستوى الاختبارات">
          <div class="perf-seg-strong" style="width:${(strongCount / totalQ) * 100}%;"></div>
          <div class="perf-seg-mid" style="width:${(midCount / totalQ) * 100}%;"></div>
          <div class="perf-seg-weak" style="width:${(weakCount / totalQ) * 100}%;"></div>
        </div>

        <div class="perf-legend-row">
          <span><span class="perf-dot" style="background:var(--success);"></span>متقن (80%+): ${strongCount}</span>
          <span><span class="perf-dot" style="background:var(--warning);"></span>متوسط: ${midCount}</span>
          <span><span class="perf-dot" style="background:var(--danger);"></span>يحتاج مراجعة: ${weakCount}</span>
          ${unattempted.length ? `<span><span class="perf-dot" style="background:var(--border-strong);"></span>غير محلول: ${unattempted.length}</span>` : ''}
        </div>

        <div class="perf-focus-row">${focusHtml}</div>
      `;
}
function renderWeakestRadar() {
const card = document.getElementById('weakestRadarCard');
const listEl = document.getElementById('weakestRadarList');
if (!card || !listEl || !currentSubject) return;
const subQuizzes = allItems.filter(i => i.subject === currentSubject && i.kind === 'quizzes' && quizHistoryMap[i.id]);
if (!subQuizzes.length) {
card.classList.add('hidden');
return;
}
const ranked = subQuizzes.map(q => {
const h = quizHistoryMap[q.id];
const pct = h.lastPct !== undefined ? h.lastPct : Math.round((h.lastScore / h.total) * 100);
return { id: q.id, title: q.title, pct };
}).sort((a, b) => a.pct - b.pct);
card.classList.remove('hidden');
listEl.innerHTML = ranked.map(r => {
const cls = r.pct < 60 ? 'weak' : (r.pct < 80 ? 'mid' : 'strong');
return `<div class="radar-pill ${cls}" onclick="startQuiz('${r.id}')"><span>${escapeHtml(r.title)}</span><strong>${r.pct}%</strong></div>`;
}).join('');
}
function renderSkeletonList() {
return [1, 2, 3].map(() => `
        <div class="skeleton-card">
          <div class="shimmer-line" style="width:65%;"></div>
          <div class="shimmer-line" style="width:40%;height:10px;"></div>
        </div>
      `).join('');
}
function renderSubjectLists() {
Object.keys(lectureCanvasControllers).forEach(k => { lectureCanvasControllers[k].bound = false; });
if (isInitialSyncing && !allItems.length) {
const sk = renderSkeletonList();
document.getElementById('filesList').innerHTML = sk;
document.getElementById('recordingsList').innerHTML = sk;
document.getElementById('quizzesList').innerHTML = sk;
return;
}
const activeKind = (currentTab === 'files' || currentTab === 'recordings' || currentTab === 'quizzes') ? currentTab : 'files';
const activeKindAll = allItems.filter(i => i.subject === currentSubject && i.kind === activeKind);
const lecCount = activeKindAll.filter(i => !isLabItem(i)).length;
const labCount = activeKindAll.filter(i => isLabItem(i)).length;
const lecCntEl = document.getElementById('catLecturesCount');
const labCntEl = document.getElementById('catLabsCount');
if (lecCntEl) lecCntEl.textContent = lecCount;
if (labCntEl) labCntEl.textContent = labCount;
const allLectureFiles = allItems.filter(i => i.subject === currentSubject && i.kind === 'files' && !isLabItem(i));
const subLecCount = allLectureFiles.filter(i => !isTranscriptItem(i)).length;
const subTrCount = allLectureFiles.filter(i => isTranscriptItem(i)).length;
const subLecCntEl = document.getElementById('subLecturesCount');
const subTrCntEl = document.getElementById('subTranscriptsCount');
const subTrLblEl = document.getElementById('subTranscriptsLabel');
const subLecBtn = document.getElementById('subLecturesBtn');
const subTrBtn = document.getElementById('subTranscriptsBtn');
const trSectionLabel = getTranscriptSectionLabel(currentSubject);
if (subLecCntEl) subLecCntEl.textContent = subLecCount;
if (subTrCntEl) subTrCntEl.textContent = subTrCount;
if (subTrLblEl) subTrLblEl.textContent = trSectionLabel;
if (subLecBtn) subLecBtn.classList.toggle('active', currentLectureSub === 'lectures');
if (subTrBtn) subTrBtn.classList.toggle('active', currentLectureSub === 'transcripts');
const wantLabs = currentCategory === 'labs';
const wantTranscripts = !wantLabs && currentLectureSub === 'transcripts';
const subItems = allItems.filter(i => {
if (i.subject !== currentSubject) return false;
if (isLabItem(i) !== wantLabs) return false;
if (i.kind === 'quizzes') return true;
if (!currentTagFilter) return true;
if (currentTagFilter === 'مهم جداً') return !!highYieldMap[i.id];
if (currentTagFilter === 'للمراجعة') return isReviewDue(i.id);
if (currentTagFilter === 'مكتمل') return !!completedMap[i.id];
if (currentTagFilter === 'غير مكتمل') return !completedMap[i.id];
if (currentTagFilter === 'أوفلاين') return !!offlineSavedIds[i.id] || !i.isGitHub;
return i.tag === currentTagFilter;
});
const listNoun = wantLabs ? 'لابات' : 'محاضرات';
if (currentTab === 'files') {
if (!window.pdfjsLib && !pdfJsLoadPromise) {
const warmPdf = () => { ensurePdfJsLoaded().catch(() => {}); };
if (typeof requestIdleCallback === 'function') requestIdleCallback(warmPdf, { timeout: 2500 });
else setTimeout(warmPdf, 800);
}
const rawFiles = subItems.filter(i => i.kind === 'files');
const scopedFiles = wantLabs
? rawFiles
: rawFiles.filter(i => wantTranscripts ? isTranscriptItem(i) : !isTranscriptItem(i));
const files = sortItemsSmartly(scopedFiles, null, getOrderScopeKey(currentSubject, 'files', currentCategory, currentLectureSub));
const fileList = document.getElementById('filesList');
const filesEmptyTitle = wantLabs
? 'لا توجد ملفات لابات حالياً'
: (wantTranscripts ? `لا توجد ${escapeHtml(trSectionLabel)} حالياً` : 'لا توجد ملفات محاضرات حالياً');
const filesEmptyHint = wantLabs
? 'ستتم إضافة ملفات اللابات هنا فور توفرها.'
: (wantTranscripts
? 'ستتم إضافة التفاريغ هنا فور توفرها مرتّبة حسب الرقم.'
: 'ستظهر هنا ملفات المحاضرات المرفوعة في مجلد المادة تلقائياً.');
fileList.innerHTML = files.length
? files.map(item => renderItemCard(item, false)).join('')
: `<div class="empty-state"><strong>${filesEmptyTitle}</strong><p style="font-size:12px;margin-top:4px;">${filesEmptyHint}</p></div>`;
} else if (currentTab === 'recordings') {
if (typeof renderSubjectAudioClips === 'function') renderSubjectAudioClips();
const recs = sortItemsSmartly(subItems.filter(i => i.kind === 'recordings'), null, getOrderScopeKey(currentSubject, 'recordings', currentCategory));
const recList = document.getElementById('recordingsList');
recList.innerHTML = recs.length
? recs.map(item => renderItemCard(item, false)).join('')
: `<div class="empty-state"><strong>لا توجد ريكوردات ${listNoun} حالياً</strong><p style="font-size:12px;margin-top:4px;">${wantLabs ? 'أي ريكورد يحتوي اسمه على Lab أو عملي أو لاب سيظهر هنا تلقائياً.' : 'اضغط على "تحديث" في الرئيسية أو سجّل ريكورد خاص بك.'}</p></div>`;
syncActiveAudioCardUI();
} else if (currentTab === 'quizzes') {
renderQuizPerformanceReport();
renderWeakestRadar();
renderMegaSourceSelector();
const quizzes = sortItemsSmartly(subItems.filter(i => i.kind === 'quizzes'), null, getOrderScopeKey(currentSubject, 'quizzes', currentCategory));
const quizList = document.getElementById('quizzesList');
quizList.innerHTML = quizzes.length
? quizzes.map(item => renderItemCard(item, false)).join('')
: `<div class="empty-state"><strong>لا توجد اختبارات ${listNoun} حالياً</strong><p style="font-size:12px;margin-top:4px;">${wantLabs ? 'أي اختبار يحتوي اسمه على Lab أو عملي أو لاب سيظهر هنا تلقائياً.' : 'اضغط على "+ إنشاء اختبار جديد" بالأعلى لإضافة أسئلة وحلها فوراً.'}</p></div>`;
} else if (currentTab === 'paired') {
const tables = comparisonTablesMap[currentSubject] || [];
const ctList = document.getElementById('comparisonTablesList');
ctList.innerHTML = tables.map(t => `
          <div class="bundle-card">
            <div class="bundle-header">
              <strong style="font-size:14.5px;">${escapeHtml(t.title)}</strong>
              <button class="btn btn-danger btn-sm" onclick="deleteComparisonTable('${t.id}')">حذف</button>
            </div>
            <div style="overflow-x:auto;">
              <table class="comp-table">
                <thead><tr><th>${escapeHtml(t.cols[0])}</th><th>${escapeHtml(t.cols[1])}</th><th>${escapeHtml(t.cols[2])}</th></tr></thead>
                <tbody>${t.rows.map(r => `<tr><td><strong>${escapeHtml(r[0])}</strong></td><td>${escapeHtml(r[1])}</td><td>${escapeHtml(r[2])}</td></tr>`).join('')}</tbody>
              </table>
            </div>
          </div>
        `).join('');
const bundles = computePairedBundles(currentSubject);
const pairedList = document.getElementById('pairedList');
pairedList.innerHTML = bundles.length
? bundles.map(b => `
              <div class="bundle-card">
                <div class="bundle-header">
                  <div style="font-size:14.5px;font-weight:800;">${escapeHtml(b.title)}</div>
                  <span class="tag-pill">حزمة محاضرة متكاملة</span>
                </div>
                <div class="bundle-parts">
                  ${b.files.map(f => `<button class="btn btn-outline btn-sm" onclick="${(f.isLink && !isEmbeddableVideoLink(f)) ? `openExternalItem('${escapeAttr(f.id)}')` : `previewItem('${escapeAttr(f.id)}')`}">${(isVideoItem(f) || isEmbeddableVideoLink(f)) ? 'تشغيل الفيديو' : 'فتح الملف'}</button>`).join('')}
                  ${b.recordings.map(r => (isVideoItem(r) || isEmbeddableVideoLink(r))
? `<button class="btn btn-outline btn-sm" onclick="previewItem('${escapeAttr(r.id)}')">▶ تشغيل الفيديو</button>`
: `<button class="btn btn-outline btn-sm" onclick="setCategoryFilter('${isLabItem(r) ? 'labs' : 'lectures'}');switchTab('recordings');setTimeout(()=>togglePlayAudio('${r.id}'),120)">تشغيل الريكورد</button>`).join('')}
                  ${b.quizzes.map(q => `<button class="btn btn-primary btn-sm" onclick="switchTab('quizzes');setTimeout(()=>startQuiz('${q.id}'),100)">حل الاختبار</button>`).join('')}
                </div>
              </div>
            `).join('')
: `<div class="empty-state"><strong>لا توجد محاضرات مجمّعة بعد</strong><p style="font-size:12px;margin-top:4px;">عند رفع ملف وريكورد أو اختبار بنفس الاسم، ستتجمع هنا تلقائياً.</p></div>`;
}
}
function syncActiveAudioCardUI() {
if (!currentPlayingId || !currentAudioObj) return;
const id = currentPlayingId;
getAllMatchingEls('playBtn-' + id).forEach(btn => {
btn.textContent = currentAudioObj.paused ? '▶' : '⏸';
});
const dur = isFinite(currentAudioObj.duration) ? currentAudioObj.duration : 0;
if (dur > 0) {
const pct = (currentAudioObj.currentTime / dur) * 100;
getAllMatchingEls('seek-' + id).forEach(seek => { seek.value = pct; });
}
const curSpeed = currentAudioObj.playbackRate || 1;
syncAudioSpeedControlsUI(id, curSpeed);
}
function toggleMoreMenu(id) {
const el = getScopedEl('moreDrawer-' + id);
if (el) el.classList.toggle('hidden');
}
function refreshNoteViews(id) {
if (currentSubject) renderSubjectLists();
refreshSearchIfActive();
if (splitViewActive) {
const lSel = document.getElementById('splitLeftSelect');
const rSel = document.getElementById('splitRightSelect');
if (lSel && lSel.value === id) renderSplitPane('left');
if (rSel && rSel.value === id) renderSplitPane('right');
}
}
function buildNoteEditorInnerHtml(id) {
const savedNote = notesMap[id] || '';
return `
          <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:6px;gap:6px;flex-wrap:wrap;">
            <div class="note-mode-tabs" style="margin-bottom:0;">
              <button type="button" class="btn btn-primary btn-sm" id="btnNoteTabText-${id}" onclick="switchLectureNoteTab('${id}', 'text')">كتابة نصية</button>
              <button type="button" class="btn btn-outline btn-sm" id="btnNoteTabDraw-${id}" onclick="switchLectureNoteTab('${id}', 'draw')">رسم بالقلم / بالإصبع</button>
            </div>
            <span style="font-size:10.5px;color:var(--text-muted);" id="noteAutoStatus-${id}">حفظ تلقائي</span>
          </div>

          <div id="noteTextPane-${id}">
            <textarea id="noteInput-${id}" rows="4" dir="auto" placeholder="اكتب ملاحظاتك، النقاط المهمة، أو ما قاله الدكتور في هذه المحاضرة..." oninput="autoSaveItemNote('${id}')">${escapeHtml(savedNote)}</textarea>
          </div>

          <div id="noteDrawPane-${id}" class="hidden">
            <div class="lecture-draw-toolbar">
              <div class="draw-tool-row">
                <button type="button" class="color-swatch active" style="background:#0f172a;" title="أسود" onclick="setLectureDrawColor('${id}', '#0f172a', this)"></button><button type="button" class="color-swatch " style="background:#0d9488;" title="تركواز" onclick="setLectureDrawColor('${id}', '#0d9488', this)"></button><button type="button" class="color-swatch " style="background:#0284c7;" title="أزرق" onclick="setLectureDrawColor('${id}', '#0284c7', this)"></button><button type="button" class="color-swatch " style="background:#dc2626;" title="أحمر" onclick="setLectureDrawColor('${id}', '#dc2626', this)"></button><button type="button" class="color-swatch " style="background:#059669;" title="أخضر" onclick="setLectureDrawColor('${id}', '#059669', this)"></button><button type="button" class="color-swatch " style="background:#d97706;" title="برتقالي" onclick="setLectureDrawColor('${id}', '#d97706', this)"></button><button type="button" class="color-swatch " style="background:#7c3aed;" title="بنفسجي" onclick="setLectureDrawColor('${id}', '#7c3aed', this)"></button><button type="button" class="color-swatch " style="background:#db2777;" title="وردي" onclick="setLectureDrawColor('${id}', '#db2777', this)"></button><button type="button" class="color-swatch " style="background:#78350f;" title="بني" onclick="setLectureDrawColor('${id}', '#78350f', this)"></button>
                <input type="color" value="#0f172a" title="لون مخصّص" style="width:26px;height:26px;border:none;background:none;padding:0;cursor:pointer;" onchange="setLectureDrawColor('${id}', this.value, null)" />
              </div>
              <div class="draw-tool-row">
                <button type="button" class="pen-type-btn active" data-pen="fine" onclick="setLecturePenStyle('${id}', 'fine', this)">قلم رفيع</button>
                <button type="button" class="pen-type-btn" data-pen="gel" onclick="setLecturePenStyle('${id}', 'gel', this)">قلم حبر</button>
                <button type="button" class="pen-type-btn" data-pen="marker" onclick="setLecturePenStyle('${id}', 'marker', this)">قلم عريض</button>
                <button type="button" class="pen-type-btn" data-pen="highlighter" onclick="setLecturePenStyle('${id}', 'highlighter', this)">هايلايتر</button>
                <button type="button" class="pen-type-btn" data-pen="eraser_sm" onclick="setLecturePenStyle('${id}', 'eraser_sm', this)">محاية دقيقة</button>
                <button type="button" class="pen-type-btn" data-pen="eraser_lg" onclick="setLecturePenStyle('${id}', 'eraser_lg', this)">ممسحة عريضة</button>
              </div>
              <div class="draw-tool-row" style="justify-content:space-between;">
                <div style="display:flex;gap:5px;flex-wrap:wrap;">
                  <button type="button" class="btn btn-outline btn-sm" onclick="downloadLectureCanvas('${id}')">تنزيل الرسمة</button>
                </div>
                <button type="button" class="btn btn-danger btn-sm" onclick="clearLectureCanvas('${id}')">مسح اللوحة</button>
              </div>
            </div>
            <canvas id="lectureCanvas-${id}" class="lecture-sketch-canvas"></canvas>
          </div>

          <div style="display:flex;gap:6px;justify-content:space-between;align-items:center;margin-top:8px;flex-wrap:wrap;">
            <button type="button" class="btn btn-danger btn-sm" onclick="deleteItemNote('${id}', event)">حذف الملاحظة</button>
            <div style="display:flex;gap:6px;">
              <button type="button" class="btn btn-outline btn-sm" onclick="closeNoteEditor('${id}', event)">إغلاق</button>
              <button type="button" class="btn btn-primary btn-sm" onclick="saveItemNote('${id}', event)">حفظ وإظهار</button>
            </div>
          </div>`;
}
function openNoteEditor(id, event) {
if (event) event.stopPropagation();
if (guardTouchLock()) return;
const box = getScopedEl('noteEditor-' + id);
if (!box) return;
if (!box.dataset.mounted) {
box.innerHTML = buildNoteEditorInnerHtml(id);
box.dataset.mounted = '1';
}
const prev = getScopedEl('notePreview-' + id);
if (prev) prev.classList.add('hidden');
box.classList.remove('hidden');
const ta = getScopedEl('noteInput-' + id);
if (ta) ta.value = notesMap[id] || '';
const hasOnlySketch = !notesMap[id] && !!sketchesMap[id];
switchLectureNoteTab(id, hasOnlySketch ? 'draw' : 'text');
if (!hasOnlySketch && ta) {
try {
ta.focus();
const len = ta.value.length;
ta.setSelectionRange(len, len);
} catch (e) {}
}
}
function closeNoteEditor(id, event) {
if (event) event.stopPropagation();
const ta = getScopedEl('noteInput-' + id);
if (ta) {
const val = ta.value.trim();
if (val) notesMap[id] = val;
else delete notesMap[id];
saveNotesState();
}
const box = getScopedEl('noteEditor-' + id);
if (box) box.classList.add('hidden');
refreshNoteViews(id);
}
function toggleNoteEditor(id, event) {
if (event) event.stopPropagation();
if (guardTouchLock()) return;
const box = getScopedEl('noteEditor-' + id);
if (!box) return;
if (box.classList.contains('hidden')) openNoteEditor(id);
else closeNoteEditor(id);
}
function autoSaveItemNote(id) {
const ta = getScopedEl('noteInput-' + id);
const st = getScopedEl('noteAutoStatus-' + id);
if (!ta) return;
const val = ta.value;
if (val.trim()) notesMap[id] = val;
else delete notesMap[id];
saveNotesState();
if (st) st.textContent = val.trim() ? 'تم الحفظ تلقائياً ✓' : 'سيتم مسح النص عند الحفظ';
}
function saveItemNote(id, event) {
if (event) event.stopPropagation();
if (guardTouchLock()) return;
const ta = getScopedEl('noteInput-' + id);
if (!ta) return;
const val = ta.value.trim();
if (val) notesMap[id] = val;
else delete notesMap[id];
saveNotesState();
triggerHaptic(8);
refreshNoteViews(id);
flashInlineSavedBadge('noteSavedBadge-' + id);
if (!val && !sketchesMap[id]) showToast('تم مسح الملاحظة');
}
function copyItemNote(id, event) {
if (event) event.stopPropagation();
const txt = (notesMap[id] || '').trim();
if (!txt) {
showToast('لا يوجد نص لنسخه');
return;
}
if (navigator.clipboard && navigator.clipboard.writeText) {
navigator.clipboard.writeText(txt).then(() => showToast('تم نسخ الملاحظة')).catch(() => fallbackCopy(txt, 'تم نسخ الملاحظة'));
} else {
fallbackCopy(txt, 'تم نسخ الملاحظة');
}
}
function deleteItemNote(id, event) {
if (event) event.stopPropagation();
if (guardTouchLock()) return;
const ta = getScopedEl('noteInput-' + id);
const hasContent = !!(notesMap[id] || sketchesMap[id] || (ta && ta.value.trim()));
if (!hasContent) {
closeNoteEditor(id);
return;
}
if (!luminaConfirm('هل أنت متأكد من حذف ملاحظة هذه المحاضرة نهائياً؟')) return;
delete notesMap[id];
delete sketchesMap[id];
delete lectureCanvasControllers[id];
saveNotesState();
saveSketchesState(id);
if (ta) ta.value = '';
showToast('تم حذف الملاحظة بنجاح');
refreshNoteViews(id);
}
const lectureCanvasControllers = {};
function switchLectureNoteTab(id, mode) {
const textPane = getScopedEl('noteTextPane-' + id);
const drawPane = getScopedEl('noteDrawPane-' + id);
const btnText = getScopedEl('btnNoteTabText-' + id);
const btnDraw = getScopedEl('btnNoteTabDraw-' + id);
if (!textPane || !drawPane) return;
const isText = mode === 'text';
textPane.classList.toggle('hidden', !isText);
drawPane.classList.toggle('hidden', isText);
if (btnText) btnText.className = isText ? 'btn btn-primary btn-sm' : 'btn btn-outline btn-sm';
if (btnDraw) btnDraw.className = !isText ? 'btn btn-primary btn-sm' : 'btn btn-outline btn-sm';
if (!isText) {
initOrResizeLectureCanvas(id);
}
}
function initOrResizeLectureCanvas(id) {
const canvas = getScopedEl('lectureCanvas-' + id);
if (!canvas) return;
if (!lectureCanvasControllers[id]) {
lectureCanvasControllers[id] = {
color: '#0f172a',
penStyle: 'fine',
drawing: false,
bound: false
};
}
const state = lectureCanvasControllers[id];
const rect = canvas.getBoundingClientRect();
const targetW = Math.max(260, Math.floor(rect.width || 320));
const targetH = 290;
if (canvas.width !== targetW || canvas.height !== targetH) {
canvas.width = targetW;
canvas.height = targetH;
const ctx = canvas.getContext('2d');
ctx.fillStyle = '#ffffff';
ctx.fillRect(0, 0, targetW, targetH);
const existingDataUrl = sketchesMap[id];
if (existingDataUrl) {
const img = new Image();
img.onload = () => {
ctx.drawImage(img, 0, 0, targetW, targetH);
};
img.src = existingDataUrl;
}
}
if (canvas.dataset.luminaBound === '1') return;
canvas.dataset.luminaBound = '1';
state.bound = true;
const getCoords = (e) => {
const r = canvas.getBoundingClientRect();
const cx = e.touches ? e.touches[0].clientX : e.clientX;
const cy = e.touches ? e.touches[0].clientY : e.clientY;
return {
x: (cx - r.left) * (canvas.width / r.width),
y: (cy - r.top) * (canvas.height / r.height)
};
};
const applyBrush = (ctx) => {
ctx.lineCap = 'round';
ctx.lineJoin = 'round';
ctx.globalCompositeOperation = 'source-over';
ctx.globalAlpha = 1.0;
if (state.penStyle === 'fine') {
ctx.strokeStyle = state.color;
ctx.lineWidth = 2.0;
} else if (state.penStyle === 'gel') {
ctx.strokeStyle = state.color;
ctx.lineWidth = 4.2;
} else if (state.penStyle === 'marker') {
ctx.strokeStyle = state.color;
ctx.lineWidth = 8.5;
} else if (state.penStyle === 'highlighter') {
ctx.strokeStyle = state.color;
ctx.lineWidth = 18;
ctx.globalAlpha = 0.26;
} else if (state.penStyle === 'eraser_sm') {
ctx.strokeStyle = '#ffffff';
ctx.lineWidth = 10;
} else if (state.penStyle === 'eraser_lg') {
ctx.strokeStyle = '#ffffff';
ctx.lineWidth = 26;
}
};
const startDraw = (e) => {
if (guardTouchLock()) return;
e.preventDefault();
state.drawing = true;
const pt = getCoords(e);
const ctx = canvas.getContext('2d');
applyBrush(ctx);
ctx.beginPath();
ctx.moveTo(pt.x, pt.y);
ctx.lineTo(pt.x + 0.1, pt.y + 0.1);
ctx.stroke();
};
const moveDraw = (e) => {
if (!state.drawing) return;
e.preventDefault();
const pt = getCoords(e);
const ctx = canvas.getContext('2d');
applyBrush(ctx);
ctx.lineTo(pt.x, pt.y);
ctx.stroke();
};
const encodeSketchCompact = (cvs) => {
try {
const webp = cvs.toDataURL('image/webp', 0.78);
if (webp && webp.startsWith('data:image/webp')) return webp;
} catch (e) {}
return cvs.toDataURL('image/png');
};
const endDraw = () => {
if (!state.drawing) return;
state.drawing = false;
const ctx = canvas.getContext('2d');
ctx.globalAlpha = 1.0;
const snap = encodeSketchCompact(canvas);
sketchesMap[id] = snap;
saveSketchesState(id);
const st = getScopedEl('noteAutoStatus-' + id);
if (st) st.textContent = 'تم حفظ الرسم تلقائياً';
};
state.endDrawFn = endDraw;
canvas.addEventListener('mousedown', startDraw);
canvas.addEventListener('mousemove', moveDraw);
canvas.addEventListener('mouseup', endDraw);
canvas.addEventListener('mouseleave', endDraw);
canvas.addEventListener('touchstart', startDraw, { passive: false });
canvas.addEventListener('touchmove', moveDraw, { passive: false });
canvas.addEventListener('touchend', endDraw);
canvas.addEventListener('touchcancel', endDraw);
}
window.addEventListener('mouseup', () => {
Object.values(lectureCanvasControllers).forEach(st => {
if (st && st.drawing && typeof st.endDrawFn === 'function') st.endDrawFn();
});
});
function setLectureDrawColor(id, color, btnEl) {
if (!lectureCanvasControllers[id]) initOrResizeLectureCanvas(id);
const state = lectureCanvasControllers[id];
state.color = color;
const pane = getScopedEl('noteDrawPane-' + id);
if (state.penStyle.startsWith('eraser')) {
state.penStyle = 'fine';
if (pane) {
pane.querySelectorAll('.pen-type-btn').forEach(b => b.classList.toggle('active', b.dataset.pen === 'fine'));
}
}
if (pane) {
pane.querySelectorAll('.color-swatch').forEach(s => s.classList.remove('active'));
if (btnEl) btnEl.classList.add('active');
}
}
function setLecturePenStyle(id, style, btnEl) {
if (!lectureCanvasControllers[id]) initOrResizeLectureCanvas(id);
lectureCanvasControllers[id].penStyle = style;
const pane = getScopedEl('noteDrawPane-' + id);
if (pane) {
pane.querySelectorAll('.pen-type-btn').forEach(b => b.classList.remove('active'));
if (btnEl) btnEl.classList.add('active');
}
}
function clearLectureCanvas(id) {
if (guardTouchLock()) return;
const canvas = getScopedEl('lectureCanvas-' + id);
if (!canvas) return;
const ctx = canvas.getContext('2d');
ctx.globalAlpha = 1.0;
ctx.fillStyle = '#ffffff';
ctx.fillRect(0, 0, canvas.width, canvas.height);
delete sketchesMap[id];
saveSketchesState(id);
const st = getScopedEl('noteAutoStatus-' + id);
if (st) st.textContent = 'تم مسح الرسم';
showToast('تم مسح لوحة رسم المحاضرة');
}
function downloadLectureCanvas(id) {
const canvas = getScopedEl('lectureCanvas-' + id);
if (!canvas) return;
const item = allItemsById.get(id);
const name = (item ? item.title : 'lecture-note').replace(/[^\w؀-ۿ\s-]/g, '').trim() || 'lecture-sketch';
const a = document.createElement('a');
a.href = canvas.toDataURL('image/png');
a.download = name + '.png';
document.body.appendChild(a);
a.click();
document.body.removeChild(a);
showToast('تم تنزيل الرسمة كصورة PNG');
}
function buildAudioSeekMarkersHtml(itemId, knownDur) {
const bms = bookmarksMap[itemId] || [];
if (!bms.length) return '';
let dur = Number(knownDur) || 0;
if (dur <= 0 && currentPlayingId === itemId && currentAudioObj && isFinite(currentAudioObj.duration) && currentAudioObj.duration > 0) {
dur = currentAudioObj.duration;
}
if (dur <= 0 && audioProgressMap[itemId] && Number(audioProgressMap[itemId].duration) > 0) {
dur = Number(audioProgressMap[itemId].duration);
}
if (dur <= 0) return '';
return bms.map(bm => {
const pct = Math.max(1, Math.min(99, (bm.time / dur) * 100));
const tip = `${formatSeconds(bm.time)} — ${bm.note || ''}`;
return `<button type="button" class="seek-bm-dot" style="left:${pct.toFixed(2)}%;" title="${escapeAttr(tip)}" aria-label="${escapeAttr(tip)}" onclick="event.stopPropagation();jumpToBookmark('${itemId}', ${bm.time})"></button>`;
}).join('');
}
function updateAudioSeekMarkers(itemId, duration) {
if (!itemId) return;
const html = buildAudioSeekMarkersHtml(itemId, duration);
getAllMatchingEls('seekMarkers-' + itemId).forEach(el => { el.innerHTML = html; });
}
function openBookmarkModal(itemId) {
if (guardTouchLock()) return;
let time = 0;
if (currentPlayingId === itemId && currentAudioObj) time = currentAudioObj.currentTime;
else if (audioProgressMap[itemId]) time = audioProgressMap[itemId].time || 0;
pendingBookmark = { itemId, time };
document.getElementById('bmTimestampDisplay').textContent = formatSeconds(time);
document.getElementById('bmNoteInput').value = '';
openModal('bookmarkModal');
}
function saveAudioBookmark() {
if (!pendingBookmark) return;
const note = document.getElementById('bmNoteInput').value.trim() || 'نقطة مهمة';
const { itemId, time } = pendingBookmark;
if (!bookmarksMap[itemId]) bookmarksMap[itemId] = [];
bookmarksMap[itemId].push({ id: 'bm-' + Date.now(), time, note });
bookmarksMap[itemId].sort((a, b) => a.time - b.time);
saveBookmarksState();
pendingBookmark = null;
closeModal('bookmarkModal');
triggerHaptic(8);
updateAudioSeekMarkers(itemId);
showToast('تم حفظ العلامة المرجعية');
if (currentSubject) renderSubjectLists();
refreshSearchIfActive();
}
function jumpToBookmark(itemId, time) {
const safeTime = Math.max(0, Number(time) || 0);
if (currentPlayingId !== itemId || !currentAudioObj) {
const prevDur = (audioProgressMap[itemId] && audioProgressMap[itemId].duration) ? audioProgressMap[itemId].duration : 0;
audioProgressMap[itemId] = { time: safeTime, duration: prevDur, updatedAt: Date.now(), forceSeek: true };
togglePlayAudio(itemId);
} else {
try { currentAudioObj.currentTime = safeTime; } catch (e) {}
if (currentAudioObj.paused) resumeCurrentAudioSafely(0);
else updateMediaSessionPositionState(currentAudioObj);
}
}
function deleteAudioBookmark(itemId, bmId, event) {
if (event) event.stopPropagation();
if (guardTouchLock()) return;
if (!bookmarksMap[itemId]) return;
bookmarksMap[itemId] = bookmarksMap[itemId].filter(b => b.id !== bmId);
saveBookmarksState();
updateAudioSeekMarkers(itemId);
if (currentSubject) renderSubjectLists();
refreshSearchIfActive();
}
function toggleAbLoop(itemId) {
if (currentPlayingId !== itemId || !currentAudioObj) {
showToast('شغّل الريكورد أولاً لتحديد نقطة التكرار (A-B)');
return;
}
if (abLoopState.itemId !== itemId || (abLoopState.a !== null && abLoopState.b !== null)) {
abLoopState = { itemId, a: currentAudioObj.currentTime, b: null };
showToast(`تم تحديد بداية التكرار (A) عند ${formatSeconds(abLoopState.a)}`);
} else if (abLoopState.a !== null && abLoopState.b === null) {
if (currentAudioObj.currentTime <= abLoopState.a + 1) {
showToast('يجب أن تكون نقطة النهاية (B) بعد البداية (A)');
return;
}
abLoopState.b = currentAudioObj.currentTime;
showToast(`التكرار المقطعي مفعّل: ${formatSeconds(abLoopState.a)} ⇄ ${formatSeconds(abLoopState.b)}`);
}
if (currentSubject) renderSubjectLists();
refreshSearchIfActive();
}
function clearAbLoop() {
abLoopState = { itemId: null, a: null, b: null };
showToast('تم إلغاء التكرار المقطعي');
if (currentSubject) renderSubjectLists();
refreshSearchIfActive();
}
function cycleSleepTimer() {
const options = [0, 15, 30, 45];
sleepTimerMins = options[(options.indexOf(sleepTimerMins) + 1) % options.length];
clearTimeout(sleepTimerTimeout);
if (sleepTimerMins > 0) {
sleepTimerTimeout = setTimeout(() => {
stopAnyAudio();
sleepTimerMins = 0;
showToast('تم إيقاف الريكورد تلقائياً (مؤقت النوم)');
if (currentSubject) renderSubjectLists();
}, sleepTimerMins * 60 * 1000);
showToast(`مؤقت النوم: سيتوقف الصوت بعد ${sleepTimerMins} دقيقة`);
} else {
showToast('تم إيقاف مؤقت النوم');
}
if (currentSubject) renderSubjectLists();
}
function toggleVoiceBoost() {
voiceBoostEnabled = !voiceBoostEnabled;
if (voiceBoostEnabled && currentAudioObj) {
attachVoiceBoostChain(currentAudioObj);
} else if (!voiceBoostEnabled) {
detachVoiceBoostToNative();
}
showToast(voiceBoostEnabled ? 'تم تفعيل مضاعف وضوح صوت المحاضر' : 'تم إيقاف مضاعف الصوت');
if (currentSubject) renderSubjectLists();
refreshSearchIfActive();
}
function getNormalizedCoreTitle(item) {
return String((item && item.title) || '')
.toLowerCase()
.replace(/[\u0660-\u0669]/g, d => String(d.charCodeAt(0) - 0x0660))
.replace(/[\u06F0-\u06F9]/g, d => String(d.charCodeAt(0) - 0x06F0))
.replace(/(?:تفريغ|تفاريغ|تفريغات|تفرغ|transcripts?|majeda|enas|إيناس|ايناس|by|quiz|exam|mcq|اختبار|امتحان|اسئلة|أسئلة|محاضرات|محاضرة|محاضره|lectures?|lec)/gi, ' ')
.replace(/[^a-z0-9\u0600-\u06FF]+/g, ' ')
.trim();
}
function ensureRelatedItemsIndex() {
if (relatedItemsIndexCache.version === itemsCacheVersion) return relatedItemsIndexCache.map;
const buckets = {};
const metaList = allItems.map(item => {
const isLab = isLabItem(item);
const isTr = isTranscriptItem(item);
const num = extractItemNumber(item);
const core = getNormalizedCoreTitle(item);
const bKey = (item.subject || '') + '|' + (isLab ? '1' : '0');
const entry = { item, isTr, num, core, bKey };
if (item.subject) {
if (!buckets[bKey]) buckets[bKey] = [];
buckets[bKey].push(entry);
}
return entry;
});
const outMap = {};
for (const a of metaList) {
const out = { lecture: null, transcript: null, quiz: null };
if (a.item.subject && (a.num !== null || a.core.length >= 3)) {
const list = buckets[a.bKey] || [];
for (const b of list) {
if (b.item.id === a.item.id) continue;
const numMatch = a.num !== null && b.num !== null && a.num.primary === b.num.primary && a.num.secondary === b.num.secondary;
const coreMatch = !numMatch && a.core.length >= 4 && b.core.length >= 4 && (a.core === b.core || a.core.includes(b.core) || b.core.includes(a.core));
if (!numMatch && !coreMatch) continue;
if (b.item.kind === 'quizzes' && !out.quiz && a.item.kind !== 'quizzes') {
out.quiz = b.item;
} else if (b.item.kind === 'files' && !b.item.isLink) {
if (b.isTr && !out.transcript && !(a.item.kind === 'files' && a.isTr)) {
out.transcript = b.item;
} else if (!b.isTr && !out.lecture && !(a.item.kind === 'files' && !a.isTr)) {
out.lecture = b.item;
}
}
if (out.lecture && out.transcript && out.quiz) break;
}
}
outMap[a.item.id] = out;
}
relatedItemsIndexCache = { version: itemsCacheVersion, map: outMap };
return outMap;
}
function findRelatedItemsForCard(item) {
if (!item || !item.id) return { lecture: null, transcript: null, quiz: null };
const map = ensureRelatedItemsIndex();
return map[item.id] || { lecture: null, transcript: null, quiz: null };
}
function renderCrossLinkButtonsHtml(item) {
const rel = findRelatedItemsForCard(item);
const parts = [];
if (rel.transcript) {
const lbl = item.subject === 'pathology' ? 'تفريغ Majeda' : ((item.subject === 'oral' || item.subject === 'anatomy') ? 'تفريغ Enas' : 'التفريغ المقابل');
parts.push(`<button type="button" class="btn cross-link-btn btn-sm" onclick="previewItem('${rel.transcript.id}')" title="${escapeAttr(rel.transcript.title)}">${lbl}</button>`);
}
if (rel.lecture) {
parts.push(`<button type="button" class="btn cross-link-btn btn-sm" onclick="previewItem('${rel.lecture.id}')" title="${escapeAttr(rel.lecture.title)}">السلايد المقابل</button>`);
}
if (rel.quiz) {
parts.push(`<button type="button" class="btn cross-link-btn btn-sm" onclick="startQuiz('${rel.quiz.id}')" title="${escapeAttr(rel.quiz.title)}">الاختبار المقابل</button>`);
}
return parts.join('');
}
function getKindSvg(kind, item = null) {
if (kind === 'quizzes') {
return '<svg class="svg-ic" viewBox="0 0 24 24"><polyline points="9 11 12 14 22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>';
}
if (item && (isVideoItem(item) || isEmbeddableVideoLink(item))) {
return '<svg class="svg-ic" viewBox="0 0 24 24"><rect x="2" y="4" width="20" height="16" rx="2.5"/><polygon points="10 9 16 12 10 15 10 9"/></svg>';
}
if (kind === 'recordings') {
return '<svg class="svg-ic" viewBox="0 0 24 24"><path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/></svg>';
}
return '<svg class="svg-ic" viewBox="0 0 24 24"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>';
}
function renderItemCard(item, showSubject) {
const sub = SUBJECTS_BY_ID[item.subject];
const isDone = !!completedMap[item.id];
const isHY = !!highYieldMap[item.id];
const reviewDue = isReviewDue(item.id);
const isOffline = !!offlineSavedIds[item.id];
const savedNote = notesMap[item.id] || '';
const savedSketch = sketchesMap[item.id] || '';
const hasAnyNote = !!(savedNote || savedSketch);
const dateStr = item.createdAt
? new Date(item.createdAt).toLocaleDateString(getUiLocale(), { year: 'numeric', month: 'short', day: 'numeric' })
: '';
const sizeStr = item.size ? formatBytes(item.size) : (item.isLink ? 'رابط' : '');
const subBadge = showSubject && sub ? `<span class="tag-pill" style="background:${sub.color}18;color:${sub.color};">${sub.name}</span>` : '';
const sourceBadge = item.isGitHub
? `<span class="micro-badge is-shared"><svg viewBox="0 0 24 24"><path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"/></svg>مشترك</span>`
: `<span class="micro-badge"><svg viewBox="0 0 24 24"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>${escapeHtml(item.tag || 'شخصي')}</span>`;
const offlineBadge = isOffline ? `<span class="micro-badge is-offline"><svg viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12"/></svg>أوفلاين</span>` : '';
const reviewBadge = reviewDue ? `<span class="micro-badge is-due"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15 15"/></svg>حان مراجعتها</span>` : '';
const hyBadge = isHY ? `<span class="micro-badge is-hy"><svg viewBox="0 0 24 24"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>مهم</span>` : '';
const noteStatusBadge = hasAnyNote ? `<span class="micro-badge is-note"><svg viewBox="0 0 24 24"><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>ملاحظة</span>` : '';
const newBadge = isItemNew48h(item) ? `<span class="micro-badge is-new">جديد</span>` : '';
const shareLinkBtnHtml = `<button type="button" class="btn btn-outline btn-sm" onclick="shareItemDeepLink('${item.id}')">نسخ رابط مباشر</button>`;
const topControlsHtml = `
        <div class="top-badges-col">
          <button class="study-check-btn ${isDone ? 'done' : ''}" onclick="toggleItemCompleted('${item.id}', event)" title="تحديد كمكتمل">
            ${isDone ? '✓ مكتمل' : '○ إنجاز'}
          </button>
          <button class="more-dots-btn" onclick="toggleMoreMenu('${item.id}')" title="خيارات إضافية">•••</button>
        </div>
      `;
const offlineBtnHtml = item.isGitHub
? `<button class="btn ${isOffline ? 'btn-success' : 'btn-outline'} btn-sm" onclick="toggleOfflineSave('${item.id}')">${isOffline ? 'محفوظ أوفلاين' : 'حفظ أوفلاين'}</button>`
: '';
const noteSectionHtml = `
        ${hasAnyNote ? `<div class="saved-note-preview" id="notePreview-${item.id}">
          <div class="saved-note-head">
            <strong>دفتر ملاحظات المحاضرة <span class="inline-saved-badge" id="noteSavedBadge-${item.id}">تم الحفظ ✓</span></strong>
            <div class="saved-note-actions">
              <button type="button" class="btn btn-outline btn-sm" onclick="openNoteEditor('${item.id}', event)">تعديل</button>
              ${savedNote ? `<button type="button" class="btn btn-outline btn-sm" onclick="copyItemNote('${item.id}', event)">نسخ</button>` : ''}
              <button type="button" class="btn btn-danger btn-sm" onclick="deleteItemNote('${item.id}', event)">حذف</button>
            </div>
          </div>
          ${savedNote ? `<div class="saved-note-body">${renderNoteBodyHtml(item, savedNote)}</div>` : ''}
          ${isSafeImageDataUrl(savedSketch) ? `<img src="${escapeAttr(savedSketch)}" class="saved-sketch-thumb" alt="رسم المحاضرة" />` : ''}
        </div>` : ''}
        <div class="quick-note-box hidden" id="noteEditor-${item.id}"></div>
      `;
if (item.kind === 'quizzes') {
const qLen = Array.isArray(item.questions) ? item.questions.length : (Number(item.qCount) || 0);
const qCount = qLen > 0 ? `${qLen} سؤال` : 'اختبار';
const hist = quizHistoryMap[item.id];
let histHtml = '';
let timelineHtml = '';
if (hist) {
const firstPct = hist.firstPct !== undefined ? hist.firstPct : Math.round((hist.bestScore / hist.total) * 100);
const lastPct = hist.lastPct !== undefined ? hist.lastPct : firstPct;
const delta = lastPct - firstPct;
const deltaStr = delta > 0 ? ` (+${delta}%)` : '';
histHtml = `<span class="delta-pill">${firstPct}% → ${lastPct}%${deltaStr}</span>`;
const attArr = Array.isArray(hist.attempts) && hist.attempts.length ? hist.attempts : [lastPct];
if (attArr.length >= 2) {
timelineHtml = `<div class="attempt-timeline" title="تطور محاولاتك في هذا الاختبار"><span dir="auto" style="color:var(--text-muted);font-size:10px;">تطور الدرجات:</span>${attArr.map((p, idx) => {
const cls = p >= 80 ? 'high' : (p >= 60 ? 'mid' : 'low');
return `${idx > 0 ? '<span style="color:var(--text-muted);">→</span>' : ''}<span class="attempt-dot-chip ${cls}">${p}%</span>`;
}).join('')}</div>`;
}
}
return `
          <div class="item-card ${isDone ? 'completed' : ''} ${isHY ? 'high-yield' : ''}" id="card-${item.id}">
            <div class="item-top">
              <div class="item-info">
                <div class="item-badge-icon">${getKindSvg('quizzes')}</div>
                <div>
                  <div class="item-title">${escapeHtml(item.title)}</div>
                  <div class="item-sub">
                    ${newBadge}
                    ${subBadge}
                    ${sourceBadge}
                    ${hyBadge}
                    ${noteStatusBadge}
                    ${offlineBadge}
                    ${reviewBadge}
                    <span class="tag-pill">${qCount}</span>
                    ${histHtml}
                  </div>
                </div>
              </div>
              ${topControlsHtml}
            </div>

            ${timelineHtml}

            <div class="primary-action-bar">
              <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;">
                <button class="btn btn-primary btn-sm" onclick="startQuiz('${item.id}')">ابدأ الاختبار</button>
                <button class="btn btn-outline btn-sm" onclick="startFlashcards('${item.id}')" title="مراجعة الأسئلة كبطاقات استذكار سريعة">بطاقات</button>
                ${renderCrossLinkButtonsHtml(item)}
              </div>
            </div>

            <div class="secondary-drawer-actions hidden" id="moreDrawer-${item.id}">
              <button class="btn ${isHY ? 'btn-warning' : 'btn-outline'} btn-sm" onclick="toggleItemHighYield('${item.id}', event)">${isHY ? '★ مهم جداً' : '☆ تمييز كمهم'}</button>
              <button class="btn ${pinnedItemIds.includes(item.id) ? 'btn-primary' : 'btn-outline'} btn-sm" onclick="togglePinItem('${item.id}', event)">${pinnedItemIds.includes(item.id) ? 'مثبّت في الرئيسية ✓' : 'تثبيت في الرئيسية'}</button>
              ${shareLinkBtnHtml}
              ${offlineBtnHtml}
              <button class="btn btn-outline btn-sm" onclick="toggleNoteEditor('${item.id}')">ملاحظة</button>
              ${!item.isGitHub ? `<button class="btn btn-outline btn-sm" onclick="exportSavedLocalQuiz('${item.id}')">تصدير JSON</button>` : ''}
              ${!item.isGitHub ? `<button class="btn btn-danger btn-sm" onclick="deleteItem('${item.id}')">حذف</button>` : ''}
            </div>
            ${noteSectionHtml}
          </div>
        `;
}
if (item.kind === 'recordings') {
const isVid = isVideoItem(item);
const isEmbedVid = isEmbeddableVideoLink(item);
if (isVid || isEmbedVid) {
const savedVidPos = isVid ? videoProgressMap[item.id] : null;
const vidPosBadge = (savedVidPos && savedVidPos.time > 3 && (!savedVidPos.duration || savedVidPos.time < savedVidPos.duration - 3))
? `<span class="tag-pill" dir="ltr">▶ ${formatSeconds(savedVidPos.time)}</span>`
: '';
const videoMicroBadge = `<span class="micro-badge is-video"><svg viewBox="0 0 24 24"><polygon points="5 3 19 12 5 21 5 3"/></svg>فيديو</span>`;
return `
            <div class="item-card ${isDone ? 'completed' : ''} ${isHY ? 'high-yield' : ''}" id="card-${item.id}">
              <div class="item-top">
                <div class="item-info">
                  <div class="item-badge-icon">${getKindSvg('recordings', item)}</div>
                  <div>
                    <div class="item-title">${escapeHtml(item.title)}</div>
                    <div class="item-sub">
                      ${newBadge}
                      ${subBadge}
                      ${sourceBadge}
                      ${hyBadge}
                      ${noteStatusBadge}
                      ${offlineBadge}
                      ${reviewBadge}
                      ${videoMicroBadge}
                      ${vidPosBadge}
                      ${dateStr ? `<span>${dateStr}</span>` : ''}
                      ${sizeStr ? `<span>• ${sizeStr}</span>` : ''}
                    </div>
                  </div>
                </div>
                ${topControlsHtml}
              </div>

              <div class="primary-action-bar">
                <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;">
                  <button class="btn btn-primary btn-sm" onclick="previewItem('${item.id}')">▶ تشغيل الفيديو</button>
                  ${item.isLink
? `<a class="btn btn-outline btn-sm" href="${escapeAttr(sanitizeHttpUrl(item.url) || '#')}" target="_blank" rel="noopener noreferrer">فتح خارجي</a>`
: renderDirectDownloadBtnHtml(item, 'تحميل', 'btn btn-outline btn-sm')
}
                  <button class="btn ${hasAnyNote ? 'btn-warning' : 'btn-outline'} btn-sm" onclick="toggleNoteEditor('${item.id}')">دفتر ملاحظات${hasAnyNote ? ' ✓' : ''}</button>
                  ${renderCrossLinkButtonsHtml(item)}
                </div>
              </div>

              <div class="secondary-drawer-actions hidden" id="moreDrawer-${item.id}">
                <button class="btn ${isHY ? 'btn-warning' : 'btn-outline'} btn-sm" onclick="toggleItemHighYield('${item.id}', event)">${isHY ? '★ مهم جداً' : '☆ تمييز كمهم'}</button>
              <button class="btn ${pinnedItemIds.includes(item.id) ? 'btn-primary' : 'btn-outline'} btn-sm" onclick="togglePinItem('${item.id}', event)">${pinnedItemIds.includes(item.id) ? 'مثبّت في الرئيسية ✓' : 'تثبيت في الرئيسية'}</button>
                ${shareLinkBtnHtml}
                ${offlineBtnHtml}
                <button class="btn btn-outline btn-sm" onclick="toggleNoteEditor('${item.id}')">ملاحظة</button>
                ${!item.isGitHub ? `<button class="btn btn-danger btn-sm" onclick="deleteItem('${item.id}')">حذف</button>` : ''}
              </div>
              ${noteSectionHtml}
            </div>
          `;
}
const savedPos = audioProgressMap[item.id];
const savedPercent = (savedPos && savedPos.duration > 0) ? Math.min(100, (savedPos.time / savedPos.duration) * 100) : 0;
const initialTimeText = (savedPos && savedPos.time > 2)
? `${formatSeconds(savedPos.time)} / ${savedPos.duration ? formatSeconds(savedPos.duration) : (item.duration || '--:--')}`
: `00:00 / ${item.duration || '--:--'}`;
const itemBookmarks = bookmarksMap[item.id] || [];
const isLoopThis = abLoopState.itemId === item.id;
const loopLabel = isLoopThis
? (abLoopState.b !== null ? `A-B: ${formatSeconds(abLoopState.a)}-${formatSeconds(abLoopState.b)}` : `A: ${formatSeconds(abLoopState.a)} → B؟`)
: 'تكرار A-B';
const playerHTML = item.isLink
? `<div class="primary-action-bar"><div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;"><a class="btn btn-primary btn-sm" href="${escapeAttr(sanitizeHttpUrl(item.url) || '#')}" target="_blank" rel="noopener noreferrer">فتح الرابط</a><button class="btn ${hasAnyNote ? 'btn-warning' : 'btn-outline'} btn-sm" onclick="toggleNoteEditor('${item.id}')">دفتر ملاحظات${hasAnyNote ? ' ✓' : ''}</button></div></div>`
: `
            <div class="audio-player" id="player-${item.id}">
              <div class="player-row">
                <button class="play-btn" id="playBtn-${item.id}" onclick="togglePlayAudio('${item.id}')">▶</button>
                <div class="seek-bar-wrap">
                  <input type="range" class="seek-bar" id="seek-${item.id}" value="${savedPercent}" min="0" max="100" step="0.1" oninput="seekAudio('${item.id}', this.value)" />
                  <div class="seek-markers-layer" id="seekMarkers-${item.id}">${buildAudioSeekMarkersHtml(item.id, savedPos && savedPos.duration ? savedPos.duration : 0)}</div>
                </div>
                <span class="time-label" id="time-${item.id}">${initialTimeText}</span>
              </div>
              <div class="audio-actions-bar">
                <div class="audio-ctrl-group" style="direction:ltr;">
                  <button type="button" class="audio-pill-btn" onclick="skipAudio('${item.id}', -audioSkipStep)" title="رجوع ${audioSkipStep} ثوانٍ">-${audioSkipStep}s</button>
                  <button type="button" class="audio-pill-btn" onclick="skipAudio('${item.id}', audioSkipStep)" title="تقديم ${audioSkipStep} ثوانٍ">+${audioSkipStep}s</button>
                  <button type="button" class="audio-pill-btn" onclick="cycleAudioSkipStep()" title="تبديل مقدار القفز (5 / 10 / 30 ثانية)">±${audioSkipStep}s ↻</button>
                  <button type="button" class="audio-pill-btn" title="اضغط مطوّلاً لتسريع مؤقت 2x" onmousedown="startAudioHold2x('${item.id}', this)" onmouseup="endAudioHold2x()" onmouseleave="endAudioHold2x()" ontouchstart="startAudioHold2x('${item.id}', this)" ontouchend="endAudioHold2x()" ontouchcancel="endAudioHold2x()">2x ▸▸</button>
                </div>
                <div class="audio-ctrl-group">
                  <button type="button" class="audio-pill-btn ${audioPlayQueue.includes(item.id) ? 'is-active' : ''}" onclick="toggleAudioQueue('${item.id}')" title="تشغيل تلقائي بعد الريكورد الحالي">${audioPlayQueue.includes(item.id) ? 'في القائمة ✓' : '+ التالي'}</button>
                  <button type="button" class="audio-pill-btn" onclick="openBookmarkModal('${item.id}')" title="حفظ دقيقة مهمة">علامة</button>
                  <button type="button" class="audio-pill-btn" onclick="openAudioClipModal('${item.id}')" title="حفظ مقطع صوتي قصير للمراجعة">مقطع</button>
                  <button type="button" class="audio-pill-btn ${hasAnyNote ? 'is-warn' : ''}" onclick="toggleNoteEditor('${item.id}')">ملاحظات${hasAnyNote ? ' ✓' : ''}</button>
                  ${renderDirectDownloadBtnHtml(item, '', 'audio-pill-btn', 'تحميل الريكورد')}
                </div>
              </div>
              <div class="yt-speed-box" id="speeds-${item.id}" data-selected-speed="1">
                <div class="yt-speed-head">
                  <span class="yt-speed-title">
                    <svg class="svg-ic sm" viewBox="0 0 24 24"><path d="M12 14l4-4"/><path d="M3.34 19a10 10 0 1 1 17.32 0"/></svg>
                    <span>سرعة التشغيل</span>
                  </span>
                  <button type="button" class="yt-speed-badge" id="speedVal-${item.id}" onclick="setAudioSpeed('${item.id}', 1)" title="اضغط لإعادة السرعة إلى 1x">1x</button>
                </div>
                <div class="yt-speed-slider-row">
                  <button type="button" class="yt-speed-step" onclick="stepAudioSpeed('${item.id}', -0.05)" title="تقليل السرعة 0.05x" aria-label="تقليل السرعة">−</button>
                  <div class="yt-speed-track-wrap">
                    <input type="range" class="yt-speed-range" id="speedSlider-${item.id}" min="0.5" max="2.5" step="0.05" value="1" style="--sp-pct:25%;" aria-label="شريط سرعة التشغيل" oninput="setAudioSpeed('${item.id}', this.value)" />
                    <div class="yt-speed-ticks">
                      <span>0.5x</span>
                      <span>1x</span>
                      <span>1.5x</span>
                      <span>2x</span>
                      <span>2.5x</span>
                    </div>
                  </div>
                  <button type="button" class="yt-speed-step" onclick="stepAudioSpeed('${item.id}', 0.05)" title="زيادة السرعة 0.05x" aria-label="زيادة السرعة">+</button>
                </div>
                <div class="yt-speed-presets">
                  ${[0.75, 1, 1.25, 1.5, 2].map(sp => `<button type="button" class="yt-speed-preset ${sp === 1 ? 'active' : ''}" data-sp="${sp}" onclick="setAudioSpeed('${item.id}', ${sp})">${sp}x</button>`).join('')}
                </div>
              </div>
              ${itemBookmarks.length ? `
                <div class="bookmarks-strip">
                  ${itemBookmarks.map(bm => `
                    <div class="bm-chip" onclick="jumpToBookmark('${item.id}', ${bm.time})">
                      <span class="time">${formatSeconds(bm.time)}</span>
                      <span>${escapeHtml(bm.note)}</span>
                      <button class="del" onclick="deleteAudioBookmark('${item.id}', '${bm.id}', event)">✕</button>
                    </div>
                  `).join('')}
                </div>
              ` : ''}
            </div>
          `;
return `
          <div class="item-card ${isDone ? 'completed' : ''} ${isHY ? 'high-yield' : ''}" id="card-${item.id}">
            <div class="item-top">
              <div class="item-info">
                <div class="item-badge-icon">${getKindSvg('recordings')}</div>
                <div>
                  <div class="item-title">${escapeHtml(item.title)}</div>
                  <div class="item-sub">
                    ${newBadge}
                    ${subBadge}
                    ${sourceBadge}
                    ${hyBadge}
                    ${noteStatusBadge}
                    ${offlineBadge}
                    ${reviewBadge}
                    ${sizeStr ? `<span>• ${sizeStr}</span>` : ''}
                  </div>
                </div>
              </div>
              ${topControlsHtml}
            </div>

            ${playerHTML}

            <div class="secondary-drawer-actions hidden" id="moreDrawer-${item.id}">
              <button class="btn ${isHY ? 'btn-warning' : 'btn-outline'} btn-sm" onclick="toggleItemHighYield('${item.id}', event)">${isHY ? '★ مهم جداً' : '☆ تمييز كمهم'}</button>
              <button class="btn ${pinnedItemIds.includes(item.id) ? 'btn-primary' : 'btn-outline'} btn-sm" onclick="togglePinItem('${item.id}', event)">${pinnedItemIds.includes(item.id) ? 'مثبّت في الرئيسية ✓' : 'تثبيت في الرئيسية'}</button>
              ${shareLinkBtnHtml}
              ${!item.isLink ? `<button class="btn ${voiceBoostEnabled ? 'btn-purple' : 'btn-outline'} btn-sm" onclick="toggleVoiceBoost()">وضوح الصوت</button>` : ''}
              ${!item.isLink ? `<button class="btn ${isLoopThis ? 'btn-warning' : 'btn-outline'} btn-sm" onclick="toggleAbLoop('${item.id}')">${loopLabel}</button>` : ''}
              ${isLoopThis ? `<button class="btn btn-outline btn-sm" onclick="clearAbLoop()">إلغاء التكرار</button>` : ''}
              ${!item.isLink ? `<button class="btn btn-outline btn-sm" onclick="cycleSleepTimer()">نوم: ${sleepTimerMins ? sleepTimerMins + 'د' : 'إيقاف'}</button>` : ''}
              ${offlineBtnHtml}
              <button class="btn btn-outline btn-sm" onclick="toggleNoteEditor('${item.id}')">ملاحظة</button>
              ${!item.isGitHub ? `<button class="btn btn-danger btn-sm" onclick="deleteItem('${item.id}')">حذف</button>` : ''}
            </div>
            ${noteSectionHtml}
          </div>
        `;
} else {
const canPreview = !item.isLink && (isPdfItem(item) || isImageItem(item) || isTextItem(item) || (item.isGitHub && isOfficeItem(item)));
const savedPdfPage = isPdfItem(item) ? getSavedPdfPage(item.id) : 0;
const pdfPageBadge = savedPdfPage > 1 ? `<span class="tag-pill">ص ${savedPdfPage}</span>` : '';
return `
          <div class="item-card ${isDone ? 'completed' : ''} ${isHY ? 'high-yield' : ''}" id="card-${item.id}">
            <div class="item-top">
              <div class="item-info">
                <div class="item-badge-icon">${getKindSvg('files', item)}</div>
                <div>
                  <div class="item-title">${escapeHtml(item.title)}</div>
                  <div class="item-sub">
                    ${newBadge}
                    ${subBadge}
                    ${sourceBadge}
                    ${hyBadge}
                    ${noteStatusBadge}
                    ${offlineBadge}
                    ${reviewBadge}
                    ${isTranscriptItem(item) ? `<span class="micro-badge is-transcript">${escapeHtml(getTranscriptSectionLabel(item.subject))}</span>` : ''}
                    ${pdfPageBadge}
                    ${dateStr ? `<span>${dateStr}</span>` : ''}
                    ${sizeStr ? `<span>• ${sizeStr}</span>` : ''}
                  </div>
                </div>
              </div>
              ${topControlsHtml}
            </div>

            <div class="primary-action-bar">
              <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;">
                ${item.isLink
? `<a class="btn btn-primary btn-sm" href="${escapeAttr(sanitizeHttpUrl(item.url) || '#')}" target="_blank" rel="noopener noreferrer">فتح الرابط</a>`
: (canPreview
? `<button class="btn btn-primary btn-sm" onclick="previewItem('${item.id}')">معاينة</button>${renderDirectDownloadBtnHtml(item, 'تحميل', 'btn btn-outline btn-sm')}`
: renderDirectDownloadBtnHtml(item, 'تحميل الملف', 'btn btn-primary btn-sm'))
}
                <button class="btn ${hasAnyNote ? 'btn-warning' : 'btn-outline'} btn-sm" onclick="toggleNoteEditor('${item.id}')">دفتر ملاحظات${hasAnyNote ? ' ✓' : ''}</button>
                ${renderCrossLinkButtonsHtml(item)}
              </div>
            </div>

            <div class="secondary-drawer-actions hidden" id="moreDrawer-${item.id}">
              <button class="btn ${isHY ? 'btn-warning' : 'btn-outline'} btn-sm" onclick="toggleItemHighYield('${item.id}', event)">${isHY ? '★ مهم جداً' : '☆ تمييز كمهم'}</button>
              <button class="btn ${pinnedItemIds.includes(item.id) ? 'btn-primary' : 'btn-outline'} btn-sm" onclick="togglePinItem('${item.id}', event)">${pinnedItemIds.includes(item.id) ? 'مثبّت في الرئيسية ✓' : 'تثبيت في الرئيسية'}</button>
              ${shareLinkBtnHtml}
              ${offlineBtnHtml}
              <button class="btn btn-outline btn-sm" onclick="toggleNoteEditor('${item.id}')">ملاحظة</button>
              ${!item.isGitHub ? `<button class="btn btn-danger btn-sm" onclick="deleteItem('${item.id}')">حذف</button>` : ''}
            </div>
            ${noteSectionHtml}
          </div>
        `;
}
}

function triggerHaptic(ms = 8) {
try {
if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
navigator.vibrate(ms);
}
} catch (e) {}
}
function animateCountUpEl(el, targetVal, suffix = '') {
if (!el) return;
const end = Math.max(0, Math.round(Number(targetVal) || 0));
const prev = parseInt(el.dataset.lastCountVal, 10);
if (prev === end || end === 0) {
el.textContent = end + suffix;
el.dataset.lastCountVal = String(end);
return;
}
const start = isFinite(prev) ? prev : 0;
el.dataset.lastCountVal = String(end);
if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
el.textContent = end + suffix;
return;
}
const dur = 280;
const t0 = performance.now();
const step = (now) => {
const p = Math.min(1, (now - t0) / dur);
const eased = 1 - Math.pow(1 - p, 3);
el.textContent = Math.round(start + (end - start) * eased) + suffix;
if (p < 1) requestAnimationFrame(step);
};
requestAnimationFrame(step);
}
function flashInlineSavedBadge(elId) {
const el = document.getElementById(elId);
if (!el) return;
el.classList.add('is-visible');
clearTimeout(el._hideTimer);
el._hideTimer = setTimeout(() => el.classList.remove('is-visible'), 2000);
}
function updateDynamicBrowserTitle() {
const baseTitle = isEnglishUI() ? 'Lumina | Dental Study Vault' : 'Lumina | خزنة طب الأسنان الدراسية';
if (pomoRunning && pomoRemainingSec > 0) {
document.title = `${formatSeconds(pomoRemainingSec)} • Lumina`;
} else if (swRunning) {
const swTot = swElapsedSec + Math.floor((Date.now() - swStartedAt) / 1000);
document.title = `${formatSeconds(swTot)} • Lumina`;
} else {
document.title = baseTitle;
}
}
function updateHeroGreetingUI() {
const hEl = document.getElementById('heroGreetingTitle');
const hintEl = document.getElementById('heroContextHint');
if (hEl) {
const hr = new Date().getHours();
const isEn = isEnglishUI();
if (hr >= 5 && hr < 12) hEl.textContent = isEn ? 'Good Morning' : 'صباح الخير';
else if (hr >= 12 && hr < 18) hEl.textContent = isEn ? 'Good Afternoon' : 'مساء الخير';
else hEl.textContent = isEn ? 'Focused Evening' : 'سهرة دراسية موفّقة';
}
if (hintEl) {
const nextUnfinished = allItems.find(i => !completedMap[i.id] && (i.kind === 'files' || i.kind === 'quizzes'));
if (nextUnfinished) {
const sub = SUBJECTS_BY_ID[nextUnfinished.subject];
hintEl.dataset.nextItemId = nextUnfinished.id;
hintEl.classList.remove('hidden');
const txt = isEnglishUI()
? `Up next: ${sub ? sub.name : ''} — ${nextUnfinished.title}`
: `التالي للإنجاز: ${sub ? sub.name : ''} — ${nextUnfinished.title}`;
hintEl.innerHTML = `<span>${escapeHtml(txt)}</span>`;
} else {
delete hintEl.dataset.nextItemId;
hintEl.classList.add('hidden');
}
}
}
function openHeroUpNextItem() {
const hintEl = document.getElementById('heroContextHint');
const id = hintEl ? hintEl.dataset.nextItemId : '';
if (id) openPinnedItem(id);
}
function updateSubjectBreadcrumbUI() {
const bc = document.getElementById('subjectBreadcrumb');
if (!bc || !currentSubject) return;
const sub = SUBJECTS_BY_ID[currentSubject];
if (!sub) return;
const isEn = isEnglishUI();
const homeLbl = isEn ? 'Home' : 'الرئيسية';
const tabNames = isEn
? { files: 'Files', recordings: 'Recordings', quizzes: 'Quizzes', paired: 'Bundles' }
: { files: 'الملفات', recordings: 'الريكوردات', quizzes: 'الاختبارات', paired: 'المجمّعة' };
const tabLbl = tabNames[currentTab] || tabNames.files;
let subPart = '';
if (currentTab !== 'paired') {
if (currentCategory === 'labs') subPart = isEn ? 'Labs' : 'اللابات';
else if (currentTab === 'files' && currentLectureSub === 'transcripts') subPart = isEn ? 'Transcripts' : 'التفاريغ';
}
bc.innerHTML = `<button type="button" class="breadcrumb-link" onclick="goHome()">${homeLbl}</button><span class="breadcrumb-sep">/</span><span class="breadcrumb-current">${escapeHtml(sub.name)}</span><span class="breadcrumb-sep">/</span><span>${tabLbl}${subPart ? ' • ' + subPart : ''}</span>`;
}
function togglePinItem(itemId, event) {
if (event) event.stopPropagation();
if (guardTouchLock()) return;
const idx = pinnedItemIds.indexOf(itemId);
if (idx >= 0) {
pinnedItemIds.splice(idx, 1);
showToast('تم إلغاء التثبيت من الرئيسية');
} else {
if (pinnedItemIds.length >= 4) pinnedItemIds.pop();
pinnedItemIds.unshift(itemId);
triggerHaptic(10);
showToast('تم التثبيت في الرئيسية ✓');
}
savePinnedItemsState();
renderPinnedItemsBar();
if (currentSubject) renderSubjectLists();
}
function togglePinnedBarCollapse() {
pinnedBarCollapsed = !pinnedBarCollapsed;
safeStorageSet('lumina_pinned_collapsed_v1', pinnedBarCollapsed ? '1' : '0');
renderPinnedItemsBar();
}
function openPinnedItem(itemId) {
const it = allItemsById.get(itemId);
if (!it) return;
if (it.kind === 'quizzes') { startQuiz(it.id); return; }
if (it.kind === 'files' && !it.isLink) { previewItem(it.id); return; }
openSubject(it.subject, it.kind, isLabItem(it) ? 'labs' : 'lectures', isTranscriptItem(it) ? 'transcripts' : 'lectures');
}
function renderPinnedItemsBar() {
const sec = document.getElementById('pinnedItemsSection');
const list = document.getElementById('pinnedItemsList');
const btn = document.getElementById('btnTogglePinnedCollapse');
if (!sec || !list) return;
const valid = pinnedItemIds.map(id => allItemsById.get(id)).filter(Boolean);
if (!valid.length) {
sec.classList.add('hidden');
return;
}
sec.classList.remove('hidden');
if (btn) btn.textContent = pinnedBarCollapsed ? `إظهار (${valid.length})` : 'إخفاء';
list.classList.toggle('hidden', pinnedBarCollapsed);
if (pinnedBarCollapsed) return;
list.innerHTML = valid.map(it => {
const sub = SUBJECTS_BY_ID[it.subject];
return `
        <div class="pinned-chip" onclick="openPinnedItem('${it.id}')" title="${escapeAttr(it.title)}">
          <span class="pinned-chip-title">${escapeHtml(it.title)}</span>
          <span class="pinned-chip-sub">${sub ? escapeHtml(sub.name) : ''}</span>
          <button type="button" class="pinned-chip-del" onclick="togglePinItem('${it.id}', event)" title="إزالة">✕</button>
        </div>
      `;
}).join('');
}
function setAccentColor(accent, notify = true) {
const valid = ['teal', 'blue', 'olive', 'crimson'];
const clean = valid.includes(accent) ? accent : 'teal';
currentAccentColor = clean;
if (clean === 'teal') document.documentElement.removeAttribute('data-accent');
else document.documentElement.setAttribute('data-accent', clean);
safeStorageSet('lumina_accent_v1', clean);
document.querySelectorAll('#accentSwatchesGroup .accent-dot-btn').forEach(b => {
b.classList.toggle('active', b.dataset.accentVal === clean);
});
if (notify) {
triggerHaptic(8);
const names = { teal: 'تركواز Lumina', blue: 'أزرق هادئ', olive: 'زيتي', crimson: 'عنابي' };
showToast(`لون التمييز: ${names[clean] || clean}`);
}
}
function toggleDensityMode() {
compactDensityMode = !compactDensityMode;
safeStorageSet('lumina_density_v1', compactDensityMode ? 'compact' : 'comfortable');
applyComfortPreferencesUI();
triggerHaptic(8);
showToast(compactDensityMode ? 'كثافة العرض: مضغوط' : 'كثافة العرض: مريح');
}
