// Lumina v39 — Search, Flashcards, Guide, Boot & Service Worker
let searchDebounceTimer = null;
function handleSearchDebounced(query) {
clearTimeout(searchDebounceTimer);
if (!String(query || '').trim()) {
handleSearch('');
return;
}
searchDebounceTimer = setTimeout(() => handleSearch(query), 140);
}
function handleSearch(query) {
const q = normalizeArabicText(query.trim()).toLowerCase();
if (!q) {
document.getElementById('searchView').classList.add('hidden');
document.getElementById('searchResults').innerHTML = '';
if (currentSubject) {
document.getElementById('subjectView').classList.remove('hidden');
if (activeQuiz) document.body.classList.add('exam-focus-active');
syncActiveAudioCardUI();
} else {
document.getElementById('homeView').classList.remove('hidden');
}
return;
}
document.body.classList.remove('exam-focus-active');
document.getElementById('homeView').classList.add('hidden');
document.getElementById('subjectView').classList.add('hidden');
document.getElementById('searchView').classList.remove('hidden');
const matched = sortItemsSmartly(allItems.filter(i => {
const sub = SUBJECTS_BY_ID[i.subject];
const note = normalizeArabicText(notesMap[i.id] || '').toLowerCase();
const trLbl = isTranscriptItem(i) ? normalizeArabicText(getTranscriptSectionLabel(i.subject)).toLowerCase() : '';
return normalizeArabicText(i.title || '').toLowerCase().includes(q)
|| normalizeArabicText(i.fileName || '').toLowerCase().includes(q)
|| normalizeArabicText(i.ghPath || '').toLowerCase().includes(q)
|| normalizeArabicText(i.tag || '').toLowerCase().includes(q)
|| (trLbl && trLbl.includes(q))
|| note.includes(q)
|| ((isVideoItem(i) || isEmbeddableVideoLink(i)) && ('فيديو video'.includes(q)))
|| (i.kind === 'quizzes' && 'اختبار quiz exam'.includes(q))
|| (i.kind === 'recordings' && !isVideoItem(i) && !isEmbeddableVideoLink(i) && 'ريكورد audio recording'.includes(q))
|| (isTranscriptItem(i) && 'تفريغ تفاريغ transcript'.includes(q))
|| (isLabItem(i) && 'لاب عملي lab practical'.includes(q))
|| (sub && (sub.name.toLowerCase().includes(q) || sub.en.toLowerCase().includes(q)));
}));
const box = document.getElementById('searchResults');
box.innerHTML = matched.length
? matched.map(item => renderItemCard(item, true)).join('')
: `<div class="empty-state"><strong>لا توجد نتائج مطابقة لـ "${escapeHtml(query)}"</strong></div>`;
syncActiveAudioCardUI();
}
function clearSearch() {
document.getElementById('globalSearch').value = '';
handleSearch('');
}
function updateBodyScrollLock() {
const anyOpen = !!document.querySelector('.modal-backdrop.open, #drawer.open');
document.body.style.overflow = anyOpen ? 'hidden' : '';
}
function toggleDrawer(open) {
document.getElementById('drawer').classList.toggle('open', open);
document.getElementById('drawerBackdrop').classList.toggle('open', open);
updateBodyScrollLock();
}
function openModal(id) {
const el = document.getElementById(id);
if (el) el.classList.add('open');
updateBodyScrollLock();
}
function closeModal(id) {
const el = document.getElementById(id);
if (el) el.classList.remove('open');
updateBodyScrollLock();
}
function initModalUX() {
document.querySelectorAll('.modal-backdrop').forEach(backdrop => {
backdrop.addEventListener('click', (e) => {
if (e.target !== backdrop) return;
if (backdrop.id === 'whatsNewModal') { nudgeWhatsNewCheckbox(); return; }
if (backdrop.id === 'previewModal') closePreview();
else if (backdrop.id === 'quizSetupModal') cancelQuizSetup();
else if (backdrop.id === 'metaModal') cancelPendingItem();
else if (backdrop.id === 'iosSaveModal') closeIosSaveModal();
else {
if (backdrop.id === 'bookmarkModal') pendingBookmark = null;
closeModal(backdrop.id);
}
});
});
window.addEventListener('keydown', (e) => {
if (e.key !== 'Escape') return;
const openModals = Array.from(document.querySelectorAll('.modal-backdrop.open'));
if (openModals.length) {
const top = openModals[openModals.length - 1];
if (top.id === 'whatsNewModal') { nudgeWhatsNewCheckbox(); return; }
if (top.id === 'previewModal') closePreview();
else if (top.id === 'quizSetupModal') cancelQuizSetup();
else if (top.id === 'metaModal') cancelPendingItem();
else if (top.id === 'iosSaveModal') closeIosSaveModal();
else {
if (top.id === 'bookmarkModal') pendingBookmark = null;
closeModal(top.id);
}
return;
}
const drawer = document.getElementById('drawer');
if (drawer && drawer.classList.contains('open')) toggleDrawer(false);
});
}
let toastTimer = null;
function showToast(msg) {
const el = document.getElementById('toast');
el.textContent = isEnglishUI() ? translateUiText(msg) : msg;
el.classList.add('show');
clearTimeout(toastTimer);
toastTimer = setTimeout(() => el.classList.remove('show'), 2600);
}
function formatSeconds(sec) {
const s = Math.max(0, Math.floor(sec || 0));
const h = Math.floor(s / 3600);
const m = Math.floor((s % 3600) / 60);
const r = s % 60;
if (h > 0) return String(h) + ':' + String(m).padStart(2, '0') + ':' + String(r).padStart(2, '0');
return String(m).padStart(2, '0') + ':' + String(r).padStart(2, '0');
}
function formatBytes(bytes) {
if (!bytes) return '';
if (bytes < 1024) return bytes + ' B';
if (bytes < 1048576) return (bytes / 1024).toFixed(1) + ' KB';
return (bytes / 1048576).toFixed(1) + ' MB';
}
function escapeHtml(str) {
return String(str || '').replace(/[&<>"']/g, s => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[s]));
}
function escapeAttr(str) { return escapeHtml(str); }
const dz = document.getElementById('dropzone');
if (dz) {
['dragenter', 'dragover'].forEach(ev => dz.addEventListener(ev, e => { e.preventDefault(); dz.classList.add('dragover'); }));
['dragleave', 'drop'].forEach(ev => dz.addEventListener(ev, e => { e.preventDefault(); dz.classList.remove('dragover'); }));
dz.addEventListener('drop', e => {
if (e.dataTransfer && e.dataTransfer.files.length) handleDocUpload({ target: { files: e.dataTransfer.files } });
});
}
function saveAllActiveMediaSnapshots() {
saveCurrentAudioSnapshot();
if (typeof saveFocusTimerSession === 'function') saveFocusTimerSession();
if (activeQuiz) saveActiveQuizSession();
if (activePreviewController && typeof activePreviewController.saveProgress === 'function') {
activePreviewController.saveProgress();
}
['left', 'right'].forEach(side => {
if (splitPdfControllers[side] && typeof splitPdfControllers[side].saveProgress === 'function') {
splitPdfControllers[side].saveProgress();
}
});
}
document.addEventListener('visibilitychange', () => {
if (document.hidden) {
saveAllActiveMediaSnapshots();
releaseStudyWakeLock();
return;
}
syncStudyWakeLock();
maybeAutoSyncOnResume();
if (pomoRunning) syncPomodoroWallClock();
if (swRunning) updateStopwatchUI();
if (activeQuiz && quizExamMode && !quizExamSubmitted) syncExamModeWallClock();
if (activeQuiz && quizSessionOpenedAt) updateQuizElapsedMinutesLabel();
if (currentAudioObj && currentPlayingId) {
configureAudioSessionPlayback();
currentAudioObj.muted = false;
currentAudioObj.volume = 1;
if (boostAudioCtx && boostAudioCtx.state === 'suspended') {
boostAudioCtx.resume().catch(() => {});
}
if (!audioUserPaused && currentAudioObj.paused && !currentAudioObj.ended) {
resumeCurrentAudioSafely(1);
}
const activeItem = allItemsById.get(currentPlayingId);
if (activeItem) updateFloatingMiniPlayer(activeItem, !currentAudioObj.paused);
syncActiveAudioCardUI();
updateMediaSessionPositionState(currentAudioObj);
}
});
window.addEventListener('pagehide', saveAllActiveMediaSnapshots);
window.addEventListener('beforeunload', saveAllActiveMediaSnapshots);
window.addEventListener('online', () => {
showToast('تمت استعادة الاتصال بالإنترنت');
syncGitHubFiles(false);
});
window.addEventListener('offline', () => {
updateSyncIndicators('error', 'أوفلاين', 'لا يوجد اتصال — وضع عدم الاتصال');
});
function releaseTransientLocksOnError() {
isStartingQuiz = false;
isSyncInFlight = false;
isRecentSyncInFlight = false;
if (isBatchOfflineRunning) {
isBatchOfflineRunning = false;
batchOfflineCancel = false;
}
activeDownloadIds.clear();
}
window.addEventListener('error', () => {
releaseTransientLocksOnError();
});
window.addEventListener('unhandledrejection', (e) => {
releaseTransientLocksOnError();
if (e && e.reason && e.reason.name === 'AbortError') e.preventDefault();
});
function isItemNew48h(item) {
const ts = getItemRecentTimestamp(item);
if (!ts || ts <= 0) return false;
const diff = Date.now() - ts;
return diff >= 0 && diff <= 48 * 60 * 60 * 1000;
}
function shareItemDeepLink(id) {
const baseUrl = window.location.href.split('#')[0];
const deepUrl = `${baseUrl}#item=${encodeURIComponent(id)}`;
if (navigator.clipboard && navigator.clipboard.writeText) {
navigator.clipboard.writeText(deepUrl).then(() => showToast('تم نسخ الرابط المباشر للمحاضرة/الاختبار ✓')).catch(() => fallbackCopy(deepUrl, 'تم نسخ الرابط المباشر ✓'));
} else {
fallbackCopy(deepUrl, 'تم نسخ الرابط المباشر ✓');
}
}
let deepLinkHandledId = '';
function handleDeepLinkHash() {
const hash = window.location.hash || '';
const m = hash.match(/item=([^&]+)/);
if (!m) return false;
let targetId = '';
try { targetId = decodeURIComponent(m[1]); } catch (e) { targetId = m[1]; }
if (!targetId || targetId === deepLinkHandledId) return false;
const item = allItemsById.get(targetId);
if (!item) return false;
deepLinkHandledId = targetId;
openSubject(item.subject, item.kind, isLabItem(item) ? 'labs' : 'lectures', isTranscriptItem(item) ? 'transcripts' : 'lectures');
setTimeout(() => {
if (item.kind === 'quizzes') {
startQuiz(item.id);
} else if ((item.kind === 'files' && !item.isLink) || isVideoItem(item) || isEmbeddableVideoLink(item)) {
previewItem(item.id);
} else {
const cardEl = document.getElementById('card-' + item.id);
if (cardEl && cardEl.scrollIntoView) cardEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
}
}, 220);
return true;
}
function renderNoteBodyHtml(item, text) {
const safe = escapeHtml(text || '');
if (!item || item.kind !== 'recordings' || item.isLink || isVideoItem(item)) return safe;
return safe.replace(/\b(\d{1,2}:\d{2}(?::\d{2})?)\b/g, (match) => {
const parts = match.split(':').map(n => parseInt(n, 10));
if (parts.some(isNaN)) return match;
const secs = parts.length === 3 ? (parts[0] * 3600 + parts[1] * 60 + parts[2]) : (parts[0] * 60 + parts[1]);
if (secs < 0 || secs > 36000) return match;
return `<button type="button" class="note-ts-link" onclick="jumpToBookmark('${item.id}', ${secs})" title="الانتقال إلى ${match}">▶ ${match}</button>`;
});
}
function cycleAudioSkipStep() {
const steps = [5, 10, 30];
audioSkipStep = steps[(steps.indexOf(audioSkipStep) + 1) % steps.length];
safeStorageSet('lumina_audio_skip_v1', String(audioSkipStep));
showToast(`مقدار القفز الصوتي: ±${audioSkipStep} ثانية`);
if (currentSubject) renderSubjectLists();
refreshSearchIfActive();
}
function startAudioHold2x(id, btnEl) {
if (currentPlayingId !== id || !currentAudioObj) {
showToast('شغّل الريكورد أولاً ثم اضغط مطوّلاً على 2x');
return;
}
if (hold2xTargetEl) return;
hold2xPrevRate = currentAudioObj.playbackRate || currentPlaybackRate || 1;
hold2xTargetEl = btnEl || null;
currentAudioObj.playbackRate = 2;
if (hold2xTargetEl) hold2xTargetEl.classList.add('is-hold-active');
}
function endAudioHold2x() {
if (!hold2xTargetEl && hold2xPrevRate === null) return;
if (currentAudioObj && hold2xPrevRate !== null) {
currentAudioObj.playbackRate = hold2xPrevRate;
}
if (hold2xTargetEl) hold2xTargetEl.classList.remove('is-hold-active');
hold2xTargetEl = null;
hold2xPrevRate = null;
}
function toggleAudioQueue(id) {
const idx = audioPlayQueue.indexOf(id);
if (idx !== -1) {
audioPlayQueue.splice(idx, 1);
showToast('تمت الإزالة من قائمة التشغيل التالية');
} else {
audioPlayQueue.push(id);
showToast(`أُضيف لقائمة التشغيل التالية (${audioPlayQueue.length})`);
}
updateMiniQueueUI();
if (currentSubject) renderSubjectLists();
refreshSearchIfActive();
}
function updateMiniQueueUI() {
const btn = document.getElementById('miniQueueBtn');
if (!btn) return;
if (audioPlayQueue.length > 0) {
btn.textContent = `التالي (${audioPlayQueue.length})`;
btn.classList.remove('hidden');
} else {
btn.classList.add('hidden');
}
}
function showPlayQueueInfo() {
if (!audioPlayQueue.length) {
showToast('قائمة الانتظار فارغة');
return;
}
const names = audioPlayQueue.map((qid, i) => {
const it = allItemsById.get(qid);
return `${i + 1}. ${it ? it.title : qid}`;
}).join('\n');
if (luminaConfirm(`قائمة التشغيل التلقائي القادمة:\n${names}\n\nهل تريد تفريغ القائمة؟`)) {
audioPlayQueue = [];
updateMiniQueueUI();
if (currentSubject) renderSubjectLists();
showToast('تم تفريغ قائمة الانتظار');
}
}
function getTodayDateKey() {
const d = new Date();
return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
function ensureTodayActivity() {
const key = getTodayDateKey();
if (!dailyActivityMap[key] || typeof dailyActivityMap[key] !== 'object') {
dailyActivityMap[key] = { focusMins: 0, questions: 0, completed: 0 };
}
return dailyActivityMap[key];
}
function recordDailyFocusMinutes(mins) {
const m = Math.max(0, Math.round(Number(mins) || 0));
if (!m) return;
const entry = ensureTodayActivity();
entry.focusMins = (Number(entry.focusMins) || 0) + m;
saveDailyActivityState();
updateDailyActivityUI();
checkDailyMilestones();
}
function recordDailyQuestionSolved(count = 1) {
const c = Math.max(1, Math.round(Number(count) || 1));
const entry = ensureTodayActivity();
entry.questions = (Number(entry.questions) || 0) + c;
saveDailyActivityState();
updateDailyActivityUI();
checkDailyMilestones();
}
function recordDailyCompletedLecture() {
const entry = ensureTodayActivity();
entry.completed = (Number(entry.completed) || 0) + 1;
saveDailyActivityState();
updateDailyActivityUI();
}
function updateDailyActivityUI() {
const today = dailyActivityMap[getTodayDateKey()] || { focusMins: 0, questions: 0, completed: 0 };
const fmEl = document.getElementById('todayFocusMinsVal');
const qEl = document.getElementById('todayQuestionsVal');
if (fmEl) fmEl.textContent = `${today.focusMins || 0} د`;
if (qEl) qEl.textContent = `${today.questions || 0}`;
updateStreakUI();
}
let weeklySummaryTab = 'browse';
let weeklyBrowseOffset = 0;
let weeklyCompareOffsetA = 0;
let weeklyCompareOffsetB = 1;
function getMaxAvailableWeekOffset() {
let maxOff = 11;
const now = new Date();
const todayUtc = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
Object.keys(dailyActivityMap || {}).forEach(k => {
const m = String(k).match(/^(\d{4})-(\d{2})-(\d{2})$/);
if (!m) return;
const dUtc = Date.UTC(parseInt(m[1], 10), parseInt(m[2], 10) - 1, parseInt(m[3], 10));
const diffDays = Math.floor((todayUtc - dUtc) / 86400000);
if (diffDays > 0) {
const wOff = Math.floor(diffDays / 7);
if (wOff > maxOff && wOff <= 52) maxOff = wOff;
}
});
return maxOff;
}
function computeWeekStats(weekOffset) {
const off = Math.max(0, Math.round(Number(weekOffset) || 0));
const dayNames = isEnglishUI() ? ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] : ['أحد', 'إثنين', 'ثلاثاء', 'أربعاء', 'خميس', 'جمعة', 'سبت'];
const now = new Date();
const endDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() - off * 7);
const startDate = new Date(endDate.getFullYear(), endDate.getMonth(), endDate.getDate() - 6);
const startTs = startDate.getTime();
const endTs = endDate.getTime() + 86400000 - 1;
const days = [];
let totalMins = 0, totalQs = 0, totalDone = 0;
for (let i = 6; i >= 0; i--) {
const d = new Date(endDate.getFullYear(), endDate.getMonth(), endDate.getDate() - i);
const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const rec = dailyActivityMap[key] || { focusMins: 0, questions: 0, completed: 0 };
const m = Number(rec.focusMins) || 0;
const q = Number(rec.questions) || 0;
const c = Number(rec.completed) || 0;
totalMins += m;
totalQs += q;
totalDone += c;
days.push({
key,
label: dayNames[d.getDay()],
shortDate: `${d.getDate()}/${d.getMonth() + 1}`,
mins: m,
qs: q,
done: c
});
}
const histInWeek = Object.values(quizHistoryMap || {}).filter(h => h && h.date && h.date >= startTs && h.date <= endTs);
const avgPct = histInWeek.length
? Math.round(histInWeek.reduce((acc, h) => acc + (h.lastPct !== undefined ? h.lastPct : 0), 0) / histInWeek.length)
: null;
const fmtShort = (dt) => {
try { return dt.toLocaleDateString(getUiLocale(), { day: 'numeric', month: 'short' }); }
catch (e) { return `${dt.getDate()}/${dt.getMonth() + 1}`; }
};
const rangeLabel = `${fmtShort(startDate)} – ${fmtShort(endDate)}`;
let title = rangeLabel;
if (off === 0) title = isEnglishUI() ? `This Week (${rangeLabel})` : `هذا الأسبوع (${rangeLabel})`;
else if (off === 1) title = isEnglishUI() ? `Last Week (${rangeLabel})` : `الأسبوع الماضي (${rangeLabel})`;
else title = isEnglishUI() ? `${off} Weeks Ago (${rangeLabel})` : `قبل ${off} أسابيع (${rangeLabel})`;
return { off, title, rangeLabel, days, totalMins, totalQs, totalDone, avgPct };
}
function switchWeeklySummaryTab(tab) {
weeklySummaryTab = tab === 'compare' ? 'compare' : 'browse';
renderWeeklySummaryContent();
}
function stepWeeklyBrowseOffset(delta) {
const maxOff = getMaxAvailableWeekOffset();
weeklyBrowseOffset = Math.max(0, Math.min(maxOff, weeklyBrowseOffset + delta));
renderWeeklySummaryContent();
}
function setWeeklyBrowseOffset(val) {
const maxOff = getMaxAvailableWeekOffset();
weeklyBrowseOffset = Math.max(0, Math.min(maxOff, parseInt(val, 10) || 0));
renderWeeklySummaryContent();
}
function setWeeklyCompareOffset(which, val) {
const maxOff = getMaxAvailableWeekOffset();
const clean = Math.max(0, Math.min(maxOff, parseInt(val, 10) || 0));
if (which === 'A') weeklyCompareOffsetA = clean;
else weeklyCompareOffsetB = clean;
renderWeeklySummaryContent();
}
function buildWeekOptionsHtml(selectedOff, maxOff) {
const opts = [];
for (let i = 0; i <= maxOff; i++) {
const st = computeWeekStats(i);
const hasAct = st.totalMins > 0 || st.totalQs > 0 || st.totalDone > 0;
opts.push(`<option value="${i}" ${i === selectedOff ? 'selected' : ''}>${escapeHtml(st.title)}${hasAct ? ' •' : ''}</option>`);
}
return opts.join('');
}
function formatDeltaBadgeHtml(valA, valB, unit = '') {
if (valA === null || valB === null) return `<span class="wk-cmp-badge eq">—</span>`;
const diff = valA - valB;
if (diff === 0) return `<span class="wk-cmp-badge eq">${isEnglishUI() ? 'Same' : 'متساوي'}</span>`;
const sign = diff > 0 ? '+' : '';
const pctPart = valB > 0 ? ` (${sign}${Math.round((diff / valB) * 100)}%)` : '';
return `<span class="wk-cmp-badge ${diff > 0 ? 'pos' : 'neg'}">${sign}${diff}${unit}${pctPart}</span>`;
}
function openWeeklySummaryModal() {
weeklyBrowseOffset = 0;
renderWeeklySummaryContent();
openModal('weeklySummaryModal');
}
function renderWeeklySummaryContent() {
const box = document.getElementById('weeklySummaryContent');
if (!box) return;
const maxOff = getMaxAvailableWeekOffset();
const streakBannerHtml = buildWeeklyStreakBannerHtml();
const tabsHtml = streakBannerHtml + `
        <div class="wk-mode-tabs">
          <button type="button" class="wk-mode-tab ${weeklySummaryTab === 'browse' ? 'active' : ''}" onclick="switchWeeklySummaryTab('browse')">سجل الأسابيع</button>
          <button type="button" class="wk-mode-tab ${weeklySummaryTab === 'compare' ? 'active' : ''}" onclick="switchWeeklySummaryTab('compare')">مقارنة أسبوعين</button>
        </div>
      `;
if (weeklySummaryTab === 'browse') {
const w = computeWeekStats(weeklyBrowseOffset);
const prevW = computeWeekStats(weeklyBrowseOffset + 1);
const maxMins = Math.max(30, ...w.days.map(x => x.mins));
const minDiff = w.totalMins - prevW.totalMins;
const qDiff = w.totalQs - prevW.totalQs;
const minDiffText = minDiff === 0 ? 'مساوٍ للأسبوع السابق' : (minDiff > 0 ? `+${minDiff} د عن الأسبوع السابق` : `${minDiff} د عن الأسبوع السابق`);
box.innerHTML = tabsHtml + `
          <div class="wk-nav-bar">
            <button type="button" class="btn btn-outline btn-sm" ${weeklyBrowseOffset >= maxOff ? 'disabled' : ''} onclick="stepWeeklyBrowseOffset(1)" title="الأسبوع الأقدم">→ الأقدم</button>
            <select class="wk-nav-select" aria-label="اختيار الأسبوع" onchange="setWeeklyBrowseOffset(this.value)">${buildWeekOptionsHtml(weeklyBrowseOffset, maxOff)}</select>
            <button type="button" class="btn btn-outline btn-sm" ${weeklyBrowseOffset <= 0 ? 'disabled' : ''} onclick="stepWeeklyBrowseOffset(-1)" title="الأسبوع الأحدث">الأحدث ←</button>
          </div>
          <div class="perf-kpi-grid" style="margin-bottom:9px;">
            <div class="perf-kpi-tile">
              <div class="perf-kpi-val" style="color:var(--primary);">${w.totalMins} د</div>
              <div class="perf-kpi-lbl">تركيز الأسبوع</div>
            </div>
            <div class="perf-kpi-tile">
              <div class="perf-kpi-val" style="color:var(--success);">${w.totalDone}</div>
              <div class="perf-kpi-lbl">عناصر مختومة</div>
            </div>
            <div class="perf-kpi-tile">
              <div class="perf-kpi-val" style="color:var(--oral);">${w.totalQs}</div>
              <div class="perf-kpi-lbl">أسئلة محلولة</div>
            </div>
            <div class="perf-kpi-tile">
              <div class="perf-kpi-val" style="color:var(--warning);">${w.avgPct !== null ? w.avgPct + '%' : '—'}</div>
              <div class="perf-kpi-lbl">متوسط الاختبارات</div>
            </div>
          </div>
          <div class="wk-delta-strip">
            <span>مقارنة بالأسبوع الذي سبقه:</span>
            <strong style="color:${minDiff >= 0 ? 'var(--success)' : 'var(--danger)'};">${minDiffText}</strong>
            <span>•</span>
            <strong style="color:${qDiff >= 0 ? 'var(--oral)' : 'var(--danger)'};">${qDiff >= 0 ? '+' : ''}${qDiff} سؤال</strong>
          </div>
          <div style="font-size:12px;font-weight:800;margin-top:2px;">دقائق التركيز اليومية (${escapeHtml(w.rangeLabel)}):</div>
          <div class="weekly-bars-grid">
            ${w.days.map(day => {
              const hPct = Math.max(6, Math.round((day.mins / maxMins) * 100));
              return `
                <div class="weekly-bar-col" title="${escapeAttr(day.shortDate + ': ' + day.mins + ' د • ' + day.qs + ' سؤال')}">
                  <span class="weekly-bar-val">${day.mins > 0 ? day.mins : ''}</span>
                  <div class="weekly-bar-fill" style="height:${day.mins > 0 ? hPct : 6}%;opacity:${day.mins > 0 ? '1' : '0.25'};"></div>
                  <span class="weekly-bar-lbl">${day.label}</span>
                  <span style="font-size:8.5px;color:var(--text-muted);font-variant-numeric:tabular-nums;">${day.shortDate}</span>
                </div>
              `;
            }).join('')}
          </div>
          <p style="font-size:11.5px;color:var(--text-muted);text-align:center;">تُحسب الدقائق تلقائياً من جلسات بومودورو والعدّاد المفتوح.</p>
        `;
} else {
const wA = computeWeekStats(weeklyCompareOffsetA);
const wB = computeWeekStats(weeklyCompareOffsetB);
const maxDual = Math.max(30, ...wA.days.map(x => x.mins), ...wB.days.map(x => x.mins));
const minUnit = isEnglishUI() ? 'm' : ' د';
box.innerHTML = tabsHtml + `
          <div class="wk-cmp-pickers">
            <div class="wk-cmp-picker-box">
              <label><span class="wk-cmp-dot is-a"></span>الأسبوع الأول (A)</label>
              <select class="wk-nav-select" style="text-align:start;" onchange="setWeeklyCompareOffset('A', this.value)">${buildWeekOptionsHtml(weeklyCompareOffsetA, maxOff)}</select>
            </div>
            <span style="font-size:12px;font-weight:800;color:var(--text-muted);text-align:center;">VS</span>
            <div class="wk-cmp-picker-box">
              <label><span class="wk-cmp-dot is-b"></span>الأسبوع الثاني (B)</label>
              <select class="wk-nav-select" style="text-align:start;" onchange="setWeeklyCompareOffset('B', this.value)">${buildWeekOptionsHtml(weeklyCompareOffsetB, maxOff)}</select>
            </div>
          </div>
          <div class="wk-cmp-grid">
            <div class="wk-cmp-card">
              <div class="wk-cmp-card-head"><span>دقائق التركيز</span>${formatDeltaBadgeHtml(wA.totalMins, wB.totalMins, minUnit)}</div>
              <div class="wk-cmp-vals">
                <span class="wk-cmp-val-a">${wA.totalMins}${minUnit}</span>
                <span class="wk-cmp-val-b">${wB.totalMins}${minUnit}</span>
              </div>
            </div>
            <div class="wk-cmp-card">
              <div class="wk-cmp-card-head"><span>الأسئلة المحلولة</span>${formatDeltaBadgeHtml(wA.totalQs, wB.totalQs, '')}</div>
              <div class="wk-cmp-vals">
                <span class="wk-cmp-val-a">${wA.totalQs}</span>
                <span class="wk-cmp-val-b">${wB.totalQs}</span>
              </div>
            </div>
            <div class="wk-cmp-card">
              <div class="wk-cmp-card-head"><span>العناصر المختومة</span>${formatDeltaBadgeHtml(wA.totalDone, wB.totalDone, '')}</div>
              <div class="wk-cmp-vals">
                <span class="wk-cmp-val-a">${wA.totalDone}</span>
                <span class="wk-cmp-val-b">${wB.totalDone}</span>
              </div>
            </div>
            <div class="wk-cmp-card">
              <div class="wk-cmp-card-head"><span>متوسط الاختبارات</span>${formatDeltaBadgeHtml(wA.avgPct, wB.avgPct, '%')}</div>
              <div class="wk-cmp-vals">
                <span class="wk-cmp-val-a">${wA.avgPct !== null ? wA.avgPct + '%' : '—'}</span>
                <span class="wk-cmp-val-b">${wB.avgPct !== null ? wB.avgPct + '%' : '—'}</span>
              </div>
            </div>
          </div>
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;font-size:11.5px;font-weight:800;">
            <span>مقارنة التركيز اليومي:</span>
            <span style="display:inline-flex;align-items:center;gap:10px;font-size:10.5px;color:var(--text-muted);">
              <span><span class="wk-cmp-dot is-a"></span> ${escapeHtml(wA.rangeLabel)}</span>
              <span><span class="wk-cmp-dot is-b"></span> ${escapeHtml(wB.rangeLabel)}</span>
            </span>
          </div>
          <div class="wk-dual-bars">
            ${wA.days.map((dA, idx) => {
              const dB = wB.days[idx] || { mins: 0, label: dA.label };
              const hA = Math.max(5, Math.round((dA.mins / maxDual) * 100));
              const hB = Math.max(5, Math.round((dB.mins / maxDual) * 100));
              return `
                <div class="wk-dual-col" title="${escapeAttr(dA.label + ': ' + dA.mins + ' vs ' + dB.mins)}">
                  <div class="wk-dual-pair">
                    <div class="wk-bar-a" style="height:${dA.mins > 0 ? hA : 5}%;opacity:${dA.mins > 0 ? '1' : '0.22'};"></div>
                    <div class="wk-bar-b" style="height:${dB.mins > 0 ? hB : 5}%;opacity:${dB.mins > 0 ? '0.82' : '0.22'};"></div>
                  </div>
                  <span class="weekly-bar-lbl">${dA.label}</span>
                </div>
              `;
            }).join('')}
          </div>
        `;
}
}
async function startFlashcards(id) {
const item = allItemsById.get(id);
if (!item) return;
showToast('جاري تجهيز بطاقات الاستذكار...');
let questions = [];
try {
questions = await loadQuizQuestions(item);
} catch (e) {
showToast('تعذر تحميل ملف الاختبار');
return;
}
if (!questions.length) {
showToast('لا توجد أسئلة في هذا الاختبار');
return;
}
fcState = {
title: item.title,
subject: item.subject,
totalOriginal: questions.length,
queue: questions.map(q => ({ ...q })),
mastered: 0,
flipped: false
};
document.getElementById('fcModalTitle').textContent = `بطاقات: ${item.title}`;
renderFlashcardView();
openModal('flashcardsModal');
}
function renderFlashcardView() {
if (!fcState) return;
const metaEl = document.getElementById('fcProgressMeta');
const fillEl = document.getElementById('fcProgressFill');
const cardEl = document.getElementById('fcCardEl');
const tagEl = document.getElementById('fcFaceTag');
const qEl = document.getElementById('fcQuestionText');
const imgSlot = document.getElementById('fcImageSlot');
const ansArea = document.getElementById('fcAnswerArea');
const ansTxt = document.getElementById('fcAnswerText');
const expTxt = document.getElementById('fcExplanationText');
const pct = fcState.totalOriginal ? Math.round((fcState.mastered / fcState.totalOriginal) * 100) : 100;
if (fillEl) fillEl.style.width = pct + '%';
if (!fcState.queue.length) {
if (metaEl) metaEl.textContent = `أتممت جميع البطاقات (${fcState.totalOriginal} / ${fcState.totalOriginal}) ✓`;
if (cardEl) cardEl.classList.add('is-flipped');
if (tagEl) tagEl.textContent = 'ممتاز!';
if (imgSlot) { imgSlot.innerHTML = ''; imgSlot.classList.add('hidden'); }
if (qEl) qEl.innerHTML = `<div style="text-align:center;padding:18px 0;"><strong>${isEnglishUI() ? 'You mastered every flashcard in this deck!' : 'أتقنت جميع البطاقات في هذا الاختبار!'}</strong></div>`;
if (ansArea) ansArea.classList.add('hidden');
return;
}
const cur = fcState.queue[0];
if (metaEl) metaEl.textContent = `متقن: ${fcState.mastered} / ${fcState.totalOriginal} • متبقي في الحزمة: ${fcState.queue.length}`;
if (cardEl) cardEl.classList.toggle('is-flipped', fcState.flipped);
if (tagEl) tagEl.textContent = fcState.flipped ? 'الإجابة والتوضيح' : 'السؤال — اضغط للتقليب';
if (qEl) qEl.textContent = cur.question;
if (imgSlot) {
if (cur.image) {
const urls = resolveQuizImageCandidates(cur.image, cur._imgCtx || { subject: fcState.subject || currentSubject });
if (urls.length) {
const safeCap = cur.imageCaption || '';
imgSlot.classList.remove('hidden');
imgSlot.innerHTML = `<img class="q-image" style="max-height:200px;" src="${escapeAttr(urls[0])}" data-fallbacks="${escapeAttr(JSON.stringify(urls))}" data-fb-idx="0" data-caption="${escapeAttr(safeCap)}" alt="${escapeAttr(safeCap || 'صورة البطاقة')}" onclick="event.stopPropagation();openQuizImageZoom(this)" onerror="handleQuizImgError(this)" />`;
} else {
imgSlot.classList.add('hidden');
imgSlot.innerHTML = '';
}
} else {
imgSlot.classList.add('hidden');
imgSlot.innerHTML = '';
}
}
if (ansArea) ansArea.classList.toggle('hidden', !fcState.flipped);
if (ansTxt) ansTxt.textContent = `✓ ${LETTERS[cur.answer] || ''}) ${cur.options[cur.answer] || ''}`;
if (expTxt) {
expTxt.textContent = cur.explanation || '';
expTxt.classList.toggle('hidden', !cur.explanation);
}
}
function flipFlashcard() {
if (!fcState || !fcState.queue.length) return;
fcState.flipped = !fcState.flipped;
renderFlashcardView();
}
function markFlashcard(isMastered) {
if (!fcState || !fcState.queue.length) {
closeModal('flashcardsModal');
return;
}
const cur = fcState.queue.shift();
if (isMastered) {
fcState.mastered++;
recordDailyQuestionSolved(1);
} else {
fcState.queue.push(cur);
}
fcState.flipped = false;
renderFlashcardView();
}
function switchFocusTimerMode(mode) {
focusTimerMode = mode === 'stopwatch' ? 'stopwatch' : 'pomodoro';
document.getElementById('pomoTabPomodoro').classList.toggle('active', focusTimerMode === 'pomodoro');
document.getElementById('pomoTabStopwatch').classList.toggle('active', focusTimerMode === 'stopwatch');
document.getElementById('pomodoroDialPane').classList.toggle('hidden', focusTimerMode !== 'pomodoro');
document.getElementById('stopwatchPane').classList.toggle('hidden', focusTimerMode !== 'stopwatch');
updateStopwatchUI();
saveFocusTimerSession();
}
function updateStopwatchUI() {
const totalSec = swRunning ? (swElapsedSec + Math.floor((Date.now() - swStartedAt) / 1000)) : swElapsedSec;
const el = document.getElementById('stopwatchBigReadout');
const btn = document.getElementById('swStartPauseBtn');
const hdr = document.getElementById('pomoHeaderTime');
const hdrBtn = document.getElementById('pomoHeaderBtn');
if (el) el.textContent = formatSeconds(totalSec);
if (btn) btn.textContent = swRunning ? 'إيقاف مؤقت' : (totalSec > 0 ? 'استكمال' : 'بدء العدّاد');
if (focusTimerMode === 'stopwatch' && (swRunning || totalSec > 0)) {
if (hdr) hdr.textContent = formatSeconds(totalSec);
if (hdrBtn) hdrBtn.classList.toggle('active', swRunning);
}
updateDynamicBrowserTitle();
}
function toggleStopwatch() {
if (swRunning) {
swElapsedSec += Math.floor((Date.now() - swStartedAt) / 1000);
swRunning = false;
clearInterval(swInterval);
swInterval = null;
} else {
if (pomoRunning) togglePomodoro();
swRunning = true;
swStartedAt = Date.now();
clearInterval(swInterval);
swInterval = setInterval(updateStopwatchUI, 500);
}
updateStopwatchUI();
saveFocusTimerSession();
}
function saveStopwatchToToday() {
const totalSec = swRunning ? (swElapsedSec + Math.floor((Date.now() - swStartedAt) / 1000)) : swElapsedSec;
const mins = Math.max(1, Math.round(totalSec / 60));
if (totalSec < 30) {
showToast('شغّل العدّاد لمدة 30 ثانية على الأقل قبل الحفظ');
return;
}
recordDailyFocusMinutes(mins);
resetStopwatch();
showToast(`تمت إضافة ${mins} دقيقة إلى تركيزك اليوم ✓`);
}
function resetStopwatch() {
swRunning = false;
swElapsedSec = 0;
swStartedAt = 0;
clearInterval(swInterval);
swInterval = null;
updateStopwatchUI();
if (!pomoRunning) updatePomodoroUI();
saveFocusTimerSession();
}
function stopAmbientNoiseNodes() {
try { if (ambientSourceNode) { ambientSourceNode.stop(); ambientSourceNode.disconnect(); } } catch (e) {}
ambientSourceNode = null;
}
function setAmbientNoise(type) {
ambientNoiseType = type || 'off';
document.querySelectorAll('#ambientNoisePills .ambient-btn').forEach(b => {
b.classList.toggle('active', b.dataset.noise === ambientNoiseType);
});
stopAmbientNoiseNodes();
if (ambientNoiseType === 'off') {
showToast('تم إيقاف صوت التركيز المحيط');
return;
}
try {
if (!ambientAudioCtx) {
ambientAudioCtx = new (window.AudioContext || window.webkitAudioContext)();
}
if (ambientAudioCtx.state === 'suspended') ambientAudioCtx.resume().catch(() => {});
const sampleRate = ambientAudioCtx.sampleRate;
const bufferSize = sampleRate * 3;
const buffer = ambientAudioCtx.createBuffer(1, bufferSize, sampleRate);
const data = buffer.getChannelData(0);
let lastOut = 0;
for (let i = 0; i < bufferSize; i++) {
const white = Math.random() * 2 - 1;
if (ambientNoiseType === 'brown') {
lastOut = (lastOut + 0.02 * white) / 1.02;
data[i] = lastOut * 3.2;
} else if (ambientNoiseType === 'rain') {
lastOut = (lastOut + 0.08 * white) / 1.08;
data[i] = (lastOut * 1.4) + (white * 0.14);
} else {
data[i] = white * 0.28;
}
}
const src = ambientAudioCtx.createBufferSource();
src.buffer = buffer;
src.loop = true;
const filter = ambientAudioCtx.createBiquadFilter();
filter.type = ambientNoiseType === 'rain' ? 'bandpass' : 'lowpass';
filter.frequency.value = ambientNoiseType === 'brown' ? 380 : (ambientNoiseType === 'rain' ? 950 : 2800);
if (!ambientGainNode) {
ambientGainNode = ambientAudioCtx.createGain();
ambientGainNode.connect(ambientAudioCtx.destination);
}
ambientGainNode.gain.value = ambientNoiseVol * 0.35;
src.connect(filter);
filter.connect(ambientGainNode);
src.start();
ambientSourceNode = src;
} catch (e) {
showToast('تعذر تشغيل مولّد الصوت في المتصفح الحالي');
}
}
function setAmbientNoiseVolume(val) {
ambientNoiseVol = Math.max(0.05, Math.min(1, (parseFloat(val) || 35) / 100));
if (ambientGainNode) ambientGainNode.gain.value = ambientNoiseVol * 0.35;
}
async function updateOfflineStorageStats() {
const el = document.getElementById('offlineStorageSummary');
if (!el) return;
try {
const list = await dbGetAllOffline();
let totalBytes = 0;
list.forEach(entry => {
if (entry && entry.blob && entry.blob.size) totalBytes += entry.blob.size;
else if (entry && entry.questions) totalBytes += JSON.stringify(entry.questions).length;
});
el.textContent = list.length
? `${list.length} عنصر محفوظ • ${formatBytes(totalBytes) || '0 KB'}`
: 'لا توجد ملفات محفوظة أوفلاين حالياً (0 MB)';
} catch (e) {
el.textContent = 'غير متاح في هذا المتصفح';
}
const qEl = document.getElementById('browserQuotaSummary');
if (qEl) {
try {
if (navigator.storage && typeof navigator.storage.estimate === 'function') {
const est = await navigator.storage.estimate();
const used = Number(est && est.usage) || 0;
const quota = Number(est && est.quota) || 0;
let persistedTag = '';
if (typeof navigator.storage.persisted === 'function') {
const p = await navigator.storage.persisted().catch(() => false);
persistedTag = p ? ' • تخزين محمي ✓' : '';
}
if (quota > 0) {
const pct = Math.min(100, Math.round((used / quota) * 100));
qEl.textContent = `مساحة المتصفح: ${formatBytes(used) || '0 KB'} من ${formatBytes(quota)} (${pct}%)${persistedTag}`;
} else {
qEl.textContent = persistedTag ? 'التخزين الدائم مفعّل ✓' : '';
}
}
} catch (qe) {
qEl.textContent = '';
}
}
}
async function clearAllOfflineCache() {
if (guardTouchLock()) return;
const list = await dbGetAllOffline();
if (!list.length) {
showToast('ذاكرة الأوفلاين فارغة بالفعل');
return;
}
if (!luminaConfirm(`هل تريد حذف جميع الملفات المحفوظة أوفلاين (${list.length} عنصر) لتوفير المساحة؟`)) return;
await Promise.all(list.map(entry => dbDeleteOfflineItem(entry.id)));
offlineSavedIds = {};
await updateOfflineStorageStats();
if (currentSubject) renderSubjectLists();
refreshSearchIfActive();
showToast('تم تفريغ ذاكرة الأوفلاين بنجاح ✓');
}
async function batchSaveCurrentTabOffline() {
if (guardTouchLock()) return;
if (isBatchOfflineRunning) {
batchOfflineCancel = true;
showToast('جاري إيقاف الحفظ الجماعي...');
return;
}
if (!currentSubject || currentTab === 'paired') {
showToast('اختر تبويب الملفات أو الريكوردات أو الاختبارات أولاً');
return;
}
const wantLabs = currentCategory === 'labs';
const wantTr = !wantLabs && currentTab === 'files' && currentLectureSub === 'transcripts';
const targets = allItems.filter(i =>
i.subject === currentSubject &&
i.kind === currentTab &&
i.isGitHub &&
!offlineSavedIds[i.id] &&
isLabItem(i) === wantLabs &&
(currentTab !== 'files' || wantLabs || isTranscriptItem(i) === wantTr)
);
if (!targets.length) {
showToast('جميع عناصر هذا القسم محفوظة أوفلاين بالفعل ✓');
return;
}
if (!luminaConfirm(`سيتم حفظ ${targets.length} عنصر من هذا القسم للعمل بدون إنترنت. هل تريد المتابعة؟`)) return;
isBatchOfflineRunning = true;
batchOfflineCancel = false;
const btn = document.getElementById('btnBatchOffline');
if (btn) btn.classList.add('btn-primary');
let saved = 0;
for (let i = 0; i < targets.length; i++) {
if (batchOfflineCancel) break;
const item = targets[i];
showToast(`حفظ أوفلاين (${i + 1} / ${targets.length}): ${item.title.slice(0, 24)}...`);
try {
const bytes = await loadItemBytesFast(item);
if (item.kind === 'quizzes') {
const jsonData = parseLenientJson(new TextDecoder('utf-8').decode(bytes));
const questions = normalizeQuizData(jsonData, { subject: item.subject || '', ghPath: item.ghPath || '' });
await dbPutOfflineItem({ id: item.id, kind: 'quizzes', questions, savedAt: Date.now() });
} else {
const blob = new Blob([bytes], { type: item.mimeType || 'application/octet-stream' });
await dbPutOfflineItem({ id: item.id, kind: item.kind, blob, mimeType: item.mimeType, savedAt: Date.now() });
}
offlineSavedIds[item.id] = true;
saved++;
} catch (e) {}
}
isBatchOfflineRunning = false;
batchOfflineCancel = false;
if (btn) btn.classList.remove('btn-primary');
if (currentSubject) renderSubjectLists();
showToast(`تم حفظ ${saved} من ${targets.length} عنصر للعمل بدون إنترنت ✓`);
}
function initIosInAppBanner() {
const el = document.getElementById('iosInAppBanner');
if (!el) return;
let dismissed = false;
try { dismissed = sessionStorage.getItem('lumina_ios_inapp_dismissed') === '1'; } catch (e) {}
el.classList.toggle('hidden', !isIOSInAppBrowser() || dismissed);
}
function dismissIosInAppBanner() {
const el = document.getElementById('iosInAppBanner');
if (el) el.classList.add('hidden');
try { sessionStorage.setItem('lumina_ios_inapp_dismissed', '1'); } catch (e) {}
}
function applyComfortPreferencesUI() {
document.documentElement.style.setProperty('--study-font-scale', String(studyFontScale));
const fLbl = document.getElementById('drawerFontScaleLbl');
if (fLbl) fLbl.textContent = Math.round(studyFontScale * 100) + '%';
const overlay = document.getElementById('warmDimOverlay');
if (overlay) overlay.classList.toggle('hidden', !warmDimEnabled);
document.body.classList.toggle('warm-night-active', warmDimEnabled);
const wdBtn = document.getElementById('drawerWarmDimBtn');
if (wdBtn) wdBtn.classList.toggle('active', warmDimEnabled);
document.body.classList.toggle('density-compact', compactDensityMode);
const dBtn = document.getElementById('drawerDensityBtn');
if (dBtn) {
dBtn.textContent = compactDensityMode ? 'كثافة العرض: مضغوط' : 'كثافة العرض: مريح';
dBtn.classList.toggle('active', compactDensityMode);
}
setAccentColor(currentAccentColor, false);
document.body.classList.toggle('handed-left', leftHandedMode);
const hBtn = document.getElementById('drawerHandedBtn');
if (hBtn) {
hBtn.textContent = leftHandedMode ? 'الأزرار: يسار' : 'الأزرار: يمين';
hBtn.classList.toggle('active', leftHandedMode);
}
}
function adjustStudyFontScale(delta) {
studyFontScale = Math.max(0.85, Math.min(1.3, Math.round((studyFontScale + delta) * 100) / 100));
safeStorageSet('lumina_font_scale_v1', String(studyFontScale));
applyComfortPreferencesUI();
showToast(`حجم الخط: ${Math.round(studyFontScale * 100)}%`);
}
function toggleWarmDimFilter() {
warmDimEnabled = !warmDimEnabled;
safeStorageSet('lumina_warm_dim_v1', warmDimEnabled ? '1' : '0');
applyComfortPreferencesUI();
showToast(warmDimEnabled ? 'تم تفعيل مُرشّح راحة العين الدافئ' : 'تم إيقاف مُرشّح راحة العين');
}
function toggleHandednessMode() {
leftHandedMode = !leftHandedMode;
safeStorageSet('lumina_handed_left_v1', leftHandedMode ? '1' : '0');
applyComfortPreferencesUI();
showToast(leftHandedMode ? 'تم تبديل اتجاه الأزرار لليد اليسرى' : 'تم تبديل اتجاه الأزرار لليد اليمنى');
}
function getOrderedSubjects() {
return [...SUBJECTS].sort((a, b) => {
const ia = subjectOrderIds.indexOf(a.id);
const ib = subjectOrderIds.indexOf(b.id);
return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
});
}
let customOrderDraftIds = [];
let customOrderDraftScope = '';
let customOrderDraftItemsById = {};
let customOrderDragIdx = -1;
function getCurrentScopeItemsForCustomOrder() {
if (!currentSubject) return [];
const wantLabs = currentCategory === 'labs';
const wantTranscripts = !wantLabs && currentLectureSub === 'transcripts';
if (currentTab === 'files') {
const raw = allItems.filter(i => i.subject === currentSubject && i.kind === 'files' && isLabItem(i) === wantLabs);
return wantLabs ? raw : raw.filter(i => wantTranscripts ? isTranscriptItem(i) : !isTranscriptItem(i));
}
if (currentTab === 'recordings') {
return allItems.filter(i => i.subject === currentSubject && i.kind === 'recordings' && isLabItem(i) === wantLabs);
}
if (currentTab === 'quizzes') {
return allItems.filter(i => i.subject === currentSubject && i.kind === 'quizzes' && isLabItem(i) === wantLabs);
}
if (currentTab === 'paired') {
return computePairedBundles(currentSubject).map(b => ({ id: b.title, title: b.title, _isBundle: true }));
}
return [];
}
function getCurrentOrderScopeLabel() {
const sub = SUBJECTS_BY_ID[currentSubject];
const subName = sub ? sub.name : '';
if (currentTab === 'paired') return `${subName} • المحاضرات المجمّعة`;
const catLbl = currentCategory === 'labs' ? 'اللابات' : (currentTab === 'files' && currentLectureSub === 'transcripts' ? getTranscriptSectionLabel(currentSubject) : 'المحاضرات');
const tabLbl = currentTab === 'files' ? 'الملفات' : (currentTab === 'recordings' ? 'الريكوردات' : 'الاختبارات');
return `${subName} • ${tabLbl} — ${catLbl}`;
}
function openCustomOrderModal() {
if (!currentSubject) return;
const scopeKey = getOrderScopeKey();
const rawItems = getCurrentScopeItemsForCustomOrder();
if (!rawItems.length) {
showToast('لا توجد عناصر في هذا القسم لترتيبها');
return;
}
const sorted = sortItemsSmartly(rawItems, null, scopeKey);
customOrderDraftScope = scopeKey;
customOrderDraftIds = sorted.map(it => it.id);
customOrderDraftItemsById = {};
sorted.forEach(it => { customOrderDraftItemsById[it.id] = it; });
const subEl = document.getElementById('customOrderSubtitle');
if (subEl) subEl.textContent = `${getCurrentOrderScopeLabel()} (${sorted.length} عنصر)`;
const seqInp = document.getElementById('customOrderSeqInput');
if (seqInp) seqInp.value = '';
renderCustomOrderDraftList();
openModal('customOrderModal');
}
function renderCustomOrderDraftList() {
const box = document.getElementById('customOrderList');
if (!box) return;
box.innerHTML = customOrderDraftIds.map((id, idx) => {
const it = customOrderDraftItemsById[id];
if (!it) return '';
const num = extractItemNumber(it);
const numBadge = num ? `<span class="tag-pill" style="font-size:10px;direction:ltr;">#${num.primary}${num.secondary ? '.' + num.secondary : ''}</span>` : '';
return `
          <div class="co-item-row" draggable="true" data-co-idx="${idx}"
               ondragstart="onCustomOrderDragStart(${idx}, event)"
               ondragover="onCustomOrderDragOver(${idx}, event)"
               ondragleave="onCustomOrderDragLeave(this)"
               ondrop="onCustomOrderDrop(${idx}, event)"
               ondragend="onCustomOrderDragEnd()">
            <div class="co-item-main">
              <span class="co-drag-handle" title="اسحب لتغيير الترتيب">⋮⋮</span>
              <span class="co-pos-badge">${idx + 1}</span>
              <div style="min-width:0;flex:1;">
                <div class="co-item-title">${escapeHtml(it.title)}</div>
                ${numBadge ? `<div style="margin-top:2px;">${numBadge}</div>` : ''}
              </div>
            </div>
            <div class="co-row-btns">
              <button type="button" class="co-move-btn" ${idx === 0 ? 'disabled' : ''} onclick="moveCustomOrderItemToTop(${idx})" title="رفع للأول">⤒</button>
              <button type="button" class="co-move-btn" ${idx === 0 ? 'disabled' : ''} onclick="moveCustomOrderItem(${idx}, -1)" title="أعلى">▲</button>
              <button type="button" class="co-move-btn" ${idx === customOrderDraftIds.length - 1 ? 'disabled' : ''} onclick="moveCustomOrderItem(${idx}, 1)" title="أسفل">▼</button>
            </div>
          </div>
        `;
}).join('');
}
function onCustomOrderDragStart(idx, ev) {
customOrderDragIdx = idx;
if (ev && ev.dataTransfer) {
ev.dataTransfer.effectAllowed = 'move';
try { ev.dataTransfer.setData('text/plain', String(idx)); } catch (e) {}
}
if (ev && ev.currentTarget) ev.currentTarget.classList.add('is-dragging');
}
function onCustomOrderDragOver(idx, ev) {
if (ev) ev.preventDefault();
if (ev && ev.currentTarget && idx !== customOrderDragIdx) {
ev.currentTarget.classList.add('is-drag-over');
}
}
function onCustomOrderDragLeave(el) {
if (el) el.classList.remove('is-drag-over');
}
function onCustomOrderDrop(targetIdx, ev) {
if (ev) ev.preventDefault();
if (ev && ev.currentTarget) ev.currentTarget.classList.remove('is-drag-over');
if (customOrderDragIdx < 0 || customOrderDragIdx === targetIdx || targetIdx < 0 || targetIdx >= customOrderDraftIds.length) {
customOrderDragIdx = -1;
return;
}
const moved = customOrderDraftIds.splice(customOrderDragIdx, 1)[0];
customOrderDraftIds.splice(targetIdx, 0, moved);
customOrderDragIdx = -1;
renderCustomOrderDraftList();
}
function onCustomOrderDragEnd() {
customOrderDragIdx = -1;
document.querySelectorAll('#customOrderList .co-item-row').forEach(r => {
r.classList.remove('is-dragging', 'is-drag-over');
});
}
function moveCustomOrderItem(idx, delta) {
const next = idx + delta;
if (next < 0 || next >= customOrderDraftIds.length) return;
[customOrderDraftIds[idx], customOrderDraftIds[next]] = [customOrderDraftIds[next], customOrderDraftIds[idx]];
renderCustomOrderDraftList();
}
function moveCustomOrderItemToTop(idx) {
if (idx <= 0 || idx >= customOrderDraftIds.length) return;
const moved = customOrderDraftIds.splice(idx, 1)[0];
customOrderDraftIds.unshift(moved);
renderCustomOrderDraftList();
}
function applyCustomSequenceInput() {
const inp = document.getElementById('customOrderSeqInput');
const raw = String(inp ? inp.value : '')
.replace(/[\u0660-\u0669]/g, d => String(d.charCodeAt(0) - 0x0660))
.replace(/[\u06F0-\u06F9]/g, d => String(d.charCodeAt(0) - 0x06F0))
.trim();
if (!raw) {
showToast('اكتب أرقام المحاضرات بالترتيب المطلوب أولاً (مثال: 1, 3, 2)');
return;
}
const tokens = raw.split(/[\s,،;\-\/]+/).map(t => t.trim()).filter(t => /^\d+(?:\.\d+)?$/.test(t));
if (!tokens.length) {
showToast('أدخل أرقاماً صحيحة مفصولة بمسافة أو فاصلة (مثال: 1, 3, 2)');
return;
}
const ascBase = sortItemsSmartly(customOrderDraftIds.map(id => customOrderDraftItemsById[id]).filter(Boolean), 'asc');
const used = new Set();
const ordered = [];
tokens.forEach(tok => {
const parts = tok.split('.');
const wantP = parseInt(parts[0], 10);
const hasSub = parts.length > 1;
const wantS = hasSub ? parseInt(parts[1], 10) : 0;
let matchedAny = false;
ascBase.forEach(it => {
if (used.has(it.id)) return;
const num = extractItemNumber(it);
if (num && num.primary === wantP && (!hasSub || num.secondary === wantS)) {
ordered.push(it.id);
used.add(it.id);
matchedAny = true;
}
});
if (!matchedAny && !hasSub && wantP >= 1 && wantP <= customOrderDraftIds.length) {
const byPosId = customOrderDraftIds[wantP - 1];
if (byPosId && !used.has(byPosId)) {
ordered.push(byPosId);
used.add(byPosId);
}
}
});
if (!ordered.length) {
showToast('لم يتم العثور على محاضرات تطابق الأرقام المدخلة');
return;
}
customOrderDraftIds.forEach(id => {
if (!used.has(id)) ordered.push(id);
});
customOrderDraftIds = ordered;
renderCustomOrderDraftList();
showToast(`تم ترتيب ${used.size} عنصر حسب التسلسل — اضغط «حفظ وتطبيق ✓»`);
}
function applyCustomOrderPreset(mode) {
const items = customOrderDraftIds.map(id => customOrderDraftItemsById[id]).filter(Boolean);
if (mode === 'asc' || mode === 'desc') {
customOrderDraftIds = sortItemsSmartly(items, mode).map(it => it.id);
} else if (mode === 'incomplete') {
const base = sortItemsSmartly(items, 'asc');
customOrderDraftIds = [...base.filter(it => !completedMap[it.id]), ...base.filter(it => !!completedMap[it.id])].map(it => it.id);
} else if (mode === 'highyield') {
const base = sortItemsSmartly(items, 'asc');
customOrderDraftIds = [...base.filter(it => !!highYieldMap[it.id]), ...base.filter(it => !highYieldMap[it.id])].map(it => it.id);
}
renderCustomOrderDraftList();
}
function saveAndApplyCustomOrder() {
if (guardTouchLock()) return;
if (!customOrderDraftScope || !customOrderDraftIds.length) return;
customOrderMap[customOrderDraftScope] = {
active: true,
ids: [...customOrderDraftIds]
};
saveCustomOrderState();
closeModal('customOrderModal');
updateSortOrderUI();
if (currentSubject) {
renderSubjectLists();
if (currentTab === 'quizzes') renderMegaSourceSelector();
}
showToast('تم حفظ وتطبيق الترتيب المخصص ✓');
}
function resetCurrentCustomOrder() {
if (guardTouchLock()) return;
if (customOrderDraftScope && customOrderMap[customOrderDraftScope]) {
delete customOrderMap[customOrderDraftScope];
saveCustomOrderState();
}
closeModal('customOrderModal');
updateSortOrderUI();
if (currentSubject) {
renderSubjectLists();
if (currentTab === 'quizzes') renderMegaSourceSelector();
}
showToast('تم إلغاء الترتيب المخصص والعودة للترتيب التلقائي');
}
function openSubjectOrderModal() {
renderSubjectOrderList();
openModal('subjectOrderModal');
}
function renderSubjectOrderList() {
const box = document.getElementById('subjectOrderList');
if (!box) return;
const ordered = getOrderedSubjects();
box.innerHTML = ordered.map((sub, idx) => `
        <div class="reorder-row">
          <div style="display:flex;align-items:center;gap:9px;">
            <span style="width:12px;height:12px;border-radius:50%;background:${sub.color};display:inline-block;"></span>
            <strong style="font-size:13.5px;direction:ltr;">${sub.name}</strong>
          </div>
          <div style="display:flex;gap:5px;">
            <button type="button" class="btn btn-outline btn-sm" ${idx === 0 ? 'disabled' : ''} onclick="moveSubjectOrder(${idx}, -1)">▲</button>
            <button type="button" class="btn btn-outline btn-sm" ${idx === ordered.length - 1 ? 'disabled' : ''} onclick="moveSubjectOrder(${idx}, 1)">▼</button>
          </div>
        </div>
      `).join('');
}
function moveSubjectOrder(idx, delta) {
const ordered = getOrderedSubjects().map(s => s.id);
const next = idx + delta;
if (next < 0 || next >= ordered.length) return;
[ordered[idx], ordered[next]] = [ordered[next], ordered[idx]];
subjectOrderIds = ordered;
saveSubjectOrderState();
renderSubjectOrderList();
renderDashboard();
}
function resetSubjectOrder() {
subjectOrderIds = SUBJECTS.map(s => s.id);
saveSubjectOrderState();
renderSubjectOrderList();
renderDashboard();
showToast('تمت استعادة الترتيب الافتراضي');
}
function togglePreviewInlineNotes() {
if (!activePreviewItemId) return;
const box = document.getElementById('previewInlineNotes');
const ta = document.getElementById('previewInlineNoteInput');
const btn = document.getElementById('btnPreviewNotes');
if (!box || !ta) return;
const nowHidden = box.classList.toggle('hidden');
if (btn) btn.classList.toggle('btn-primary', !nowHidden);
if (!nowHidden) {
ta.value = notesMap[activePreviewItemId] || '';
const st = document.getElementById('previewNoteStatus');
if (st) st.textContent = ta.value.trim() ? 'محفوظ تلقائياً ✓' : 'اكتب ملاحظاتك...';
ta.focus();
}
if (activePreviewController && activePreviewController.refit) {
setTimeout(() => activePreviewController && activePreviewController.refit(), 60);
}
}
function savePreviewInlineNote() {
if (!activePreviewItemId) return;
const ta = document.getElementById('previewInlineNoteInput');
const st = document.getElementById('previewNoteStatus');
if (!ta) return;
const val = ta.value;
if (val.trim()) notesMap[activePreviewItemId] = val;
else delete notesMap[activePreviewItemId];
saveNotesState();
if (st) st.textContent = val.trim() ? 'تم الحفظ تلقائياً ✓' : 'تم المسح';
}
async function generateQuizScoreCard(score, total, pct) {
const sub = SUBJECTS_BY_ID[currentSubject];
const qTitle = (activeQuiz && activeQuiz.title) ? activeQuiz.title : 'Lumina Exam';
const elapsedSec = quizSessionOpenedAt ? Math.max(1, Math.round((Date.now() - quizSessionOpenedAt) / 1000)) : 0;
let improvedCnt = 0;
if (activeQuiz && Array.isArray(activeQuiz.workingQuestions) && activeQuizChangeLog) {
Object.keys(activeQuizChangeLog).forEach(k => {
const qIdx = parseInt(k, 10);
const seq = activeQuizChangeLog[k];
const q = activeQuiz.workingQuestions[qIdx];
if (q && Array.isArray(seq) && seq.length >= 2 && seq[0] !== q.answer && seq[seq.length - 1] === q.answer) {
improvedCnt++;
}
});
}
const canvas = document.createElement('canvas');
canvas.width = 1080;
canvas.height = 1080;
const ctx = canvas.getContext('2d');
const grad = ctx.createLinearGradient(0, 0, 1080, 1080);
grad.addColorStop(0, '#070a10');
grad.addColorStop(0.5, '#0f172a');
grad.addColorStop(1, '#0c2a2e');
ctx.fillStyle = grad;
ctx.fillRect(0, 0, 1080, 1080);
const glow = ctx.createRadialGradient(540, 420, 40, 540, 420, 380);
glow.addColorStop(0, 'rgba(45,212,191,0.16)');
glow.addColorStop(1, 'rgba(45,212,191,0)');
ctx.fillStyle = glow;
ctx.fillRect(0, 0, 1080, 1080);
ctx.strokeStyle = 'rgba(255,255,255,0.12)';
ctx.lineWidth = 3;
ctx.strokeRect(44, 44, 992, 992);
ctx.fillStyle = '#2dd4bf';
ctx.font = '800 40px sans-serif';
ctx.textAlign = 'center';
ctx.fillText('LUMINA', 540, 126);
ctx.fillStyle = '#94a3b8';
ctx.font = '600 26px sans-serif';
ctx.fillText(sub ? `${sub.name} — ${sub.en}` : 'Dental Study Vault', 540, 174);
const cx = 540, cy = 430, r = 165;
ctx.beginPath();
ctx.arc(cx, cy, r, 0, Math.PI * 2);
ctx.strokeStyle = 'rgba(255,255,255,0.10)';
ctx.lineWidth = 22;
ctx.stroke();
const ringColor = pct >= 80 ? '#34d399' : (pct >= 60 ? '#fbbf24' : '#f87171');
ctx.beginPath();
ctx.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + (Math.PI * 2 * (pct / 100)));
ctx.strokeStyle = ringColor;
ctx.lineWidth = 22;
ctx.lineCap = 'round';
ctx.stroke();
ctx.fillStyle = '#f8fafc';
ctx.font = '800 92px sans-serif';
ctx.fillText(`${pct}%`, cx, cy + 20);
ctx.fillStyle = '#cbd5e1';
ctx.font = '700 32px sans-serif';
ctx.fillText(`${score} / ${total}`, cx, cy + 72);
ctx.fillStyle = '#f1f5f9';
ctx.font = '700 31px sans-serif';
const trimmedTitle = qTitle.length > 46 ? qTitle.slice(0, 44) + '…' : qTitle;
ctx.fillText(trimmedTitle, 540, 680);
const drawStatPill = (x, y, w, h, lbl, val, accent) => {
ctx.fillStyle = 'rgba(255,255,255,0.06)';
ctx.strokeStyle = 'rgba(255,255,255,0.14)';
ctx.lineWidth = 2;
ctx.fillRect(x, y, w, h);
ctx.strokeRect(x, y, w, h);
ctx.fillStyle = accent;
ctx.font = '800 32px sans-serif';
ctx.fillText(val, x + w / 2, y + 50);
ctx.fillStyle = '#94a3b8';
ctx.font = '600 20px sans-serif';
ctx.fillText(lbl, x + w / 2, y + 86);
};
const isEn = isEnglishUI();
drawStatPill(110, 735, 265, 110, isEn ? 'Course' : 'المادة', sub ? sub.name : 'Lumina', '#38bdf8');
drawStatPill(407, 735, 265, 110, isEn ? 'Time Spent' : 'الوقت المستغرق', elapsedSec > 0 ? formatSeconds(elapsedSec) : '—', '#2dd4bf');
drawStatPill(705, 735, 265, 110, isEn ? 'Improved (W→R)' : 'تعديل للأفضل', String(improvedCnt), '#34d399');
ctx.fillStyle = '#64748b';
ctx.font = '600 23px sans-serif';
ctx.fillText(new Date().toLocaleDateString(getUiLocale(), { year: 'numeric', month: 'long', day: 'numeric' }), 540, 945);
canvas.toBlob(async (blob) => {
if (!blob) return;
const fname = `lumina-score-${pct}pct.png`;
try {
if (isIOSDevice() && typeof File !== 'undefined' && navigator.share && navigator.canShare) {
const fileObj = new File([blob], fname, { type: 'image/png' });
if (navigator.canShare({ files: [fileObj] })) {
await navigator.share({ files: [fileObj], title: `Lumina Score: ${pct}%` });
return;
}
}
} catch (e) {
if (e && e.name === 'AbortError') return;
}
const url = URL.createObjectURL(blob);
const a = document.createElement('a');
a.href = url;
a.download = fname;
document.body.appendChild(a);
a.click();
document.body.removeChild(a);
setTimeout(() => { try { URL.revokeObjectURL(url); } catch (e) {} }, 30000);
showToast('تم حفظ بطاقة النتيجة كصورة PNG ✓');
}, 'image/png');
}
function exportAllSubjectNotes() {
const sub = SUBJECTS_BY_ID[currentSubject];
if (!sub) return;
const subItems = sortItemsSmartly(
allItems.filter(i => i.subject === currentSubject && (notesMap[i.id] || sketchesMap[i.id])),
'asc'
);
if (!subItems.length) {
showToast('لا توجد ملاحظات أو رسومات محفوظة في هذه المادة بعد');
return;
}
const bodyHtml = subItems.map((i, idx) => `
        <div style="margin-bottom:14px;padding:12px 14px;border:1px solid var(--border);border-inline-start:3px solid var(--primary);border-radius:10px;background:var(--surface-2);">
          <div style="font-weight:800;font-size:14.5px;margin-bottom:6px;">${idx + 1}. ${escapeHtml(i.title)}</div>
          ${notesMap[i.id] ? `<div style="white-space:pre-wrap;line-height:1.7;">${escapeHtml(notesMap[i.id])}</div>` : ''}
          ${isSafeImageDataUrl(sketchesMap[i.id]) ? `<img src="${escapeAttr(sketchesMap[i.id])}" style="max-width:100%;max-height:360px;margin-top:8px;border-radius:8px;background:#fff;border:1px solid #cbd5e1;display:block;" />` : ''}
        </div>
      `).join('');
const fullHtml = `
        <div style="border-bottom:2px solid var(--primary);padding-bottom:10px;margin-bottom:14px;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;">
          <div>
            <h2 style="font-size:19px;font-weight:800;">دفتر ملاحظات ${escapeHtml(sub.name)}</h2>
            <div style="font-size:12px;color:var(--text-muted);">${sub.en} • ${subItems.length} محاضرة • ${new Date().toLocaleDateString(getUiLocale())}</div>
          </div>
          <button type="button" class="btn btn-outline btn-sm" onclick="downloadSubjectNotesHtmlFile()">تنزيل كملف HTML</button>
        </div>
        ${bodyHtml}
      `;
const revTitleEl = document.getElementById('revisionSheetModalTitle');
if (revTitleEl) revTitleEl.textContent = `دفتر ملاحظات ${sub.name}`;
document.getElementById('revisionSheetPrintable').innerHTML = fullHtml;
openModal('revisionSheetModal');
}
function downloadSubjectNotesHtmlFile() {
const sub = SUBJECTS_BY_ID[currentSubject];
const content = document.getElementById('revisionSheetPrintable');
if (!sub || !content) return;
const docLang = isEnglishUI() ? 'en' : 'ar';
const docDir = isEnglishUI() ? 'ltr' : 'rtl';
const docTitle = isEnglishUI() ? `${sub.name} Notes` : `ملاحظات ${sub.name}`;
const docStr = `<!DOCTYPE html><html lang="${docLang}" dir="${docDir}"><head><meta charset="UTF-8"><title>${escapeHtml(docTitle)}</title><style>body{font-family:system-ui,-apple-system,sans-serif;max-width:820px;margin:24px auto;padding:0 16px;color:#0f172a;line-height:1.7}button{display:none}img{max-width:100%}</style></head><body>${content.innerHTML}</body></html>`;
const blob = new Blob([docStr], { type: 'text/html;charset=utf-8' });
const url = URL.createObjectURL(blob);
const a = document.createElement('a');
a.href = url;
a.download = `lumina-notes-${sub.id}.html`;
document.body.appendChild(a);
a.click();
document.body.removeChild(a);
setTimeout(() => { try { URL.revokeObjectURL(url); } catch (e) {} }, 60000);
showToast('تم تنزيل دفتر ملاحظات المادة ✓');
}
function initKeyboardShortcuts() {
window.addEventListener('keydown', (e) => {
if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
e.preventDefault();
const cm = document.getElementById('commandPaletteModal');
if (cm && cm.classList.contains('open')) closeModal('commandPaletteModal');
else openCommandPalette();
return;
}
const tag = (e.target && e.target.tagName) ? e.target.tagName.toLowerCase() : '';
if (tag === 'input' || tag === 'textarea' || tag === 'select' || (e.target && e.target.isContentEditable)) return;
if (e.ctrlKey || e.metaKey || e.altKey) return;
const guideOpen = document.getElementById('luminaGuideModal') && document.getElementById('luminaGuideModal').classList.contains('open');
if (guideOpen) {
const nextKey = isEnglishUI() ? 'ArrowRight' : 'ArrowLeft';
const prevKey = isEnglishUI() ? 'ArrowLeft' : 'ArrowRight';
if (e.key === nextKey) { e.preventDefault(); stepGuidePage(1); }
else if (e.key === prevKey) { e.preventDefault(); stepGuidePage(-1); }
return;
}
const fcOpen = document.getElementById('flashcardsModal') && document.getElementById('flashcardsModal').classList.contains('open');
if (fcOpen) {
if (e.code === 'Space') { e.preventDefault(); flipFlashcard(); }
else if (e.key === 'ArrowRight') { e.preventDefault(); markFlashcard(true); }
else if (e.key === 'ArrowLeft') { e.preventDefault(); markFlashcard(false); }
return;
}
const prevOpen = document.getElementById('previewModal') && document.getElementById('previewModal').classList.contains('open');
if (prevOpen && activePreviewController) {
const nextPdfKey = isEnglishUI() ? 'ArrowRight' : 'ArrowLeft';
const prevPdfKey = isEnglishUI() ? 'ArrowLeft' : 'ArrowRight';
if (e.key === prevPdfKey && activePreviewController.stepPage) { e.preventDefault(); activePreviewController.stepPage(-1); }
else if (e.key === nextPdfKey && activePreviewController.stepPage) { e.preventDefault(); activePreviewController.stepPage(1); }
else if ((e.key === '+' || e.key === '=') && activePreviewController.zoomStep) { e.preventDefault(); activePreviewController.zoomStep(0.25); }
else if (e.key === '-' && activePreviewController.zoomStep) { e.preventDefault(); activePreviewController.zoomStep(-0.25); }
else if (e.key.toLowerCase() === 'r' && activePreviewController.rotate90) { e.preventDefault(); activePreviewController.rotate90(); }
return;
}
if (activeQuiz && !document.querySelector('.modal-backdrop.open')) {
if (['1', '2', '3', '4', '5'].includes(e.key)) {
const optIdx = parseInt(e.key, 10) - 1;
const visibleCards = Array.from(document.querySelectorAll('#activeQuizQuestions .q-card'));
const targetCard = visibleCards.find(c => !c.querySelector('.q-opt-btn.selected, .q-opt-btn.correct, .q-opt-btn.wrong')) || visibleCards[0];
if (targetCard) {
const btns = targetCard.querySelectorAll('.q-opt-btn');
if (btns[optIdx] && !btns[optIdx].disabled) {
e.preventDefault();
btns[optIdx].click();
}
}
}
return;
}
if (!document.querySelector('.modal-backdrop.open') && currentAudioObj && currentPlayingId) {
if (e.code === 'Space') { e.preventDefault(); toggleMiniPlayerPlayPause(); }
else if (e.key === 'ArrowRight') { e.preventDefault(); skipAudio(currentPlayingId, audioSkipStep); }
else if (e.key === 'ArrowLeft') { e.preventDefault(); skipAudio(currentPlayingId, -audioSkipStep); }
}
});
}
let currentGuidePageIdx = 0;
let guideSwipeBound = false;
const LUMINA_GUIDE_PAGES = [
{
tab: '1. البداية',
title: 'البداية والتنقل في Lumina',
sub: 'كل محاضراتك، تفاريغك، ريكورداتك، واختباراتك في مكان واحد',
icon: '<svg class="svg-ic" viewBox="0 0 24 24"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg>',
items: [
{
t: 'التنقل بين المواد وترتيبها',
d: 'اختر أي مادة (Anatomy, Oral, Pathology, Microbiology) من البطاقات أو الشريط السفلي، ويمكنك الضغط على «ترتيب المواد» لرفع مادة امتحانك القادم إلى أعلى الرئيسية.'
},
{
t: 'تقسيم المحاضرات واللابات والتفاريغ',
d: 'داخل كل مادة بدّل بوضوح بين «المحاضرات» و«اللابات»، وتحت المحاضرات بين «محاضرات» و«التفاريغ» (مثل تفاريغ By Majeda وتفاريغ By Enas)، مع زر الترتيب تنازلياً أو تصاعدياً، وشارة «جديد» لكل ما رُفع خلال آخر 48 ساعة.'
},
{
t: 'المتابعة السريعة والبحث الشامل',
d: 'تعرض لك الرئيسية بطاقات «أكمل الاستماع / المشاهدة» و«أكمل القراءة» لتعود فوراً من حيث توقفت، كما يبحث الشريط العلوي في أسماء الملفات وملاحظاتك، ومع «العد التنازلي للامتحانات» تضبط تواريخ امتحاناتك بالأيام.'
}
],
tip: 'مهم لطلاب الآيفون: افتح رابط الموقع في Safari (وليس من داخل واتساب أو إنستغرام) لضمان حفظ الملفات بسلاسة وإمكانية تثبيت Lumina كتطبيق على الشاشة الرئيسية.'
},
{
tab: '2. الملفات والـ PDF',
title: 'قارئ الـ PDF ودفتر الملاحظات',
sub: 'معاينة فورية وأدوات تسميع ورسم فوق السلايدات',
icon: '<svg class="svg-ic" viewBox="0 0 24 24"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>',
items: [
{
t: 'أدوات استوديو الـ PDF',
d: 'ابحث داخل النص («بحث»)، دوّر الصفحات المقلوبة («تدوير ↻»)، اعرض «صفحتان» معاً على الآيباد واللابتوب، تنقّل بشريط السحب السريع بالأسفل، واحفظ «علامة» لأي صفحة مهمة لتعود لها بلمسة، مع وضع «ليلي PDF» و«ملء الشاشة».'
},
{
t: 'شريط التسميع النشط واللقطة للرسم',
d: 'فعّل زر «تسميع» لإظهار شريط تغطية تسحبه فوق النقاط أو أسماء التراكيب وتضغط عليه للكشف. واضغط «للرسم» لأخذ لقطة للصفحة الحالية والكتابة والتخطيط فوقها مباشرة بأقلام وألوان متعددة.'
},
{
t: 'ملاحظاتك وتصديرها',
d: 'دوّن ملاحظاتك أثناء القراءة من زر «ملاحظاتي» داخل المعاينة بدون إغلاق الملف، أو من «دفتر ملاحظات» على البطاقة (نص + رسم حر). كما يجمع زر «ملاحظات المادة» كل ملاحظاتك ورسوماتك في ملف واحد جاهز للطباعة أو الحفظ.'
}
],
tip: 'لحفظ أي PDF على الآيفون: اضغط زر «تحميل» من البطاقة أو زر «حفظ في الملفات» بالأعلى داخل المعاينة (لا تستخدم زر مشاركة المتصفح بالأسفل حتى لا يُحفظ كصفحة ويب).'
},
{
tab: '3. الريكوردات',
title: 'مشغّل الريكوردات والفيديو المتقدّم',
sub: 'تحكّم كامل بالسرعة، القفز، قائمة التشغيل، والدقائق التفاعلية',
icon: '<svg class="svg-ic" viewBox="0 0 24 24"><path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/></svg>',
items: [
{
t: 'شريط السرعة الذكي والتسريع المؤقت (2x)',
d: 'اسحب شريط السرعة الدقيق من 0.5x حتى 2.5x (بخطوات 0.05x أو الأزرار السريعة، واضغط على رقم السرعة لإعادتها إلى 1x)، وبدّل خطوة القفز (±5s / ±10s / ±30s) بضغطة واحدة. وللتخطي السريع اضغط مطوّلاً على زر «2x ▸▸» فيتسارع الصوت ويرجع لسرعتك فور رفع إصبعك.'
},
{
t: 'قائمة التشغيل المتتالي والمشغّل المصغّر',
d: 'اضغط «+ التالي» على أي ريكورد ليشتغل تلقائياً بعد انتهاء الريكورد الحالي. ويبقى المشغّل المصغّر ظاهراً بالأسفل لتتصفح السلايدات وتحل الاختبارات بينما تستمع للشرح.'
},
{
t: 'العلامات والدقائق التفاعلية وخيارات •••',
d: 'احفظ أي دقيقة مهمة بزر «علامة»، وعند كتابة أي وقت داخل ملاحظة الريكورد مثل 14:20 يتحول تلقائياً لزر ينقلك لتلك الدقيقة فوراً. ومن قائمة ••• يمكنك تفعيل «وضوح الصوت»، «تكرار A-B»، و«مؤقت النوم».'
}
],
tip: 'يمكنك أيضاً تسجيل ريكورد شخصي مباشر من جهازك أو رفع ملف صوت/فيديو أو رابط يوتيوب ودرايف من زر «+ تسجيل ريكورد شخصي».'
},
{
tab: '4. الاختبارات',
title: 'نظام الاختبارات، Mega Exam، والبطاقات',
sub: 'تدريب فوري أو امتحان مؤقّت مع تتبّع ذكي لأدائك وأخطائك',
icon: '<svg class="svg-ic" viewBox="0 0 24 24"><polyline points="9 11 12 14 22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>',
items: [
{
t: 'وضع التدريب مقابل وضع الامتحان المؤقّت',
d: 'قبل بدء أي اختبار اختر بين «وضع التدريب» (كشف الإجابة والتوضيح فوراً بعد كل سؤال) أو «وضع الامتحان» (مؤقّت زمني وتصحيح عند التسليم)، مع خلط الأسئلة والخيارات واختيار عدد الأسئلة بالصفحة (1 إلى 6) وتكبير الخط (A+ / A−).'
},
{
t: 'Mega Exam وبطاقات الاستذكار (Flashcards)',
d: 'اجمع أسئلة عشوائية من محاضرات تختارها وحدّد عدد الأسئلة من كل محاضرة واحفظها كمفضلة («+ حفظ كمفضلة»). واضغط زر «بطاقات» بجانب أي اختبار لمراجعة الأسئلة كبطاقات تقليب سريعة قبل الامتحان.'
},
{
t: 'صندوق الأخطاء، رادار الإنقاذ، وبطاقة النتيجة',
d: 'كل سؤال تخطئ فيه يُحفظ تلقائياً في «صندوق الأخطاء الدائم» لتعيد التدرب عليه، ويظهر لك «تقرير الأداء» و«منحنى تطور الدرجات» عبر محاولاتك، مع زر «بطاقة النتيجة» لحفظ درجتك كصورة أنيقة.'
}
],
tip: 'تستطيع بناء اختبارك الخاص أو لصق أسئلة دفعة واحدة من «+ إنشاء اختبار جديد» وحفظه على جهازك أو تصديره بصيغة JSON لرفعه للدفعة.'
},
{
tab: '5. التركيز والأدوات',
title: 'مؤقت التركيز، المقارنة، وحاسبة المعدل',
sub: 'أدوات الاستوديو لتنظيم يومك الدراسي ومراجعة ليلة الامتحان',
icon: '<svg class="svg-ic" viewBox="0 0 24 24"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l2 2"/><path d="M9 2h6"/></svg>',
items: [
{
t: 'بومودورو الدائري، العدّاد المفتوح، وأصوات التركيز',
d: 'افتح المؤقت من الأعلى واسحب النقطة على الحلقة لتحديد مدة الجلسة والاستراحة، أو بدّل لتبويب «عدّاد مفتوح» واحفظ دقائقك في إنجاز اليوم. كما يتضمن «أصوات تركيز محيطة بدون نت» (ضوضاء بنية / بيضاء / مطر خفيف).'
},
{
t: 'إنجاز اليوم وملخص الأسبوع',
d: 'يعرض الشريط في الرئيسية دقائق تركيزك وعدد الأسئلة التي حللتها اليوم؛ اضغط عليه لفتح «ملخص إنجازك الأسبوعي» برسم بياني لآخر 7 أيام.'
},
{
t: 'المقارنة السريعة، الجداول، المعدل، وقفل اللمس',
d: 'افتح سلايدين أو سلايد مع ريكورد معاً بزر «مقارنة سريعة»، أنشئ جداول مقارنة في «مجمّعة وجداول»، واطبع «ملخص ليلة الامتحان». ومن القائمة الجانبية افتح «حاسبة المعدل» و«دفتر المسودات»، وفعّل قفل اللمس العرضي من القائمة الجانبية، أو بدّل لغة الموقع (عربي / English) بضغطة من أيقونة الكرة الأرضية بالأعلى.'
}
],
tip: 'ميّز المحاضرات الأهم بعلامة النجمة ★ من قائمة ••• وأضف ملاحظاتك لتتجمع تلقائياً داخل «ملخص ليلة الامتحان».'
},
{
tab: '6. الأوفلاين والتخصيص',
title: 'الأوفلاين، المزامنة، راحة العين، والاختصارات',
sub: 'ادرس بدون إنترنت وانقل تقدمك بين الآيباد والهاتف بثوانٍ',
icon: '<svg class="svg-ic" viewBox="0 0 24 24"><path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"/></svg>',
items: [
{
t: 'الحفظ أوفلاين وإدارة المساحة',
d: 'احفظ أي ملف أو اختبار للعمل بدون إنترنت من قائمة •••، أو احفظ القسم الحالي كاملاً دفعة واحدة بزر «حفظ أوفلاين» أعلى المادة. وللتحكم بالمساحة افتح القائمة الجانبية ← «نسخ» ← «مدير مساحة الأوفلاين».'
},
{
t: 'مزامنة التقدم ومشاركة الروابط المباشرة',
d: 'انقل إنجازاتك وملاحظاتك وصفحات القراءة بين الآيباد والهاتف عبر «رمز المزامنة السريع (Sync Code)» أو ملف .json من القائمة الجانبية ← «نسخ». ولمشاركة محاضرة أو اختبار محدد مع زميلك اضغط ••• ← «نسخ رابط مباشر».'
},
{
t: 'راحة العين، التحكم باليد اليسرى، والاختصارات',
d: 'بدّل بين 4 مظاهر (نهاري / ورقي / هادئ / ليلي)، وفعّل من القائمة الجانبية «مُرشّح ليلي دافئ»، وتكبير الخط (A+ / A−)، وتبديل اتجاه الأزرار (يمين / يسار). وعلى الكيبورد: Space للصوت/البطاقة، الأسهم لتقليب الصفحات والقفز، R لتدوير الـ PDF، وأرقام 1–5 للإجابات.'
}
],
tip: 'لضمان ظهور أحدث الملفات المرفوعة للدفعة، اضغط زر «متصل • …» في الأعلى لتحديث القائمة فوراً.'
}
];
function openGuideModal(pageIdx = 0) {
currentGuidePageIdx = Math.max(0, Math.min(LUMINA_GUIDE_PAGES.length - 1, parseInt(pageIdx, 10) || 0));
renderGuideModalPage();
openModal('luminaGuideModal');
if (!guideSwipeBound) {
guideSwipeBound = true;
const bodyEl = document.getElementById('guidePageBody');
if (bodyEl) {
let sx = 0, sy = 0;
bodyEl.addEventListener('touchstart', (e) => {
if (!e.touches || !e.touches.length) return;
sx = e.touches[0].clientX;
sy = e.touches[0].clientY;
}, { passive: true });
bodyEl.addEventListener('touchend', (e) => {
if (!e.changedTouches || !e.changedTouches.length) return;
const dx = e.changedTouches[0].clientX - sx;
const dy = e.changedTouches[0].clientY - sy;
if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.4) {
if (isEnglishUI()) {
if (dx < 0) stepGuidePage(1);
else stepGuidePage(-1);
} else {
if (dx > 0) stepGuidePage(1);
else stepGuidePage(-1);
}
}
}, { passive: true });
}
}
}
function stepGuidePage(delta) {
const next = currentGuidePageIdx + delta;
if (next < 0) return;
if (next >= LUMINA_GUIDE_PAGES.length) {
closeModal('luminaGuideModal');
return;
}
currentGuidePageIdx = next;
renderGuideModalPage();
}
function jumpGuidePage(idx) {
currentGuidePageIdx = Math.max(0, Math.min(LUMINA_GUIDE_PAGES.length - 1, idx));
renderGuideModalPage();
}
function getActiveGuidePages() {
return (isEnglishUI() && Array.isArray(window.LUMINA_GUIDE_PAGES_EN) && window.LUMINA_GUIDE_PAGES_EN.length) ? window.LUMINA_GUIDE_PAGES_EN : LUMINA_GUIDE_PAGES;
}
function renderGuideModalPage() {
const pages = getActiveGuidePages();
const total = pages.length;
const page = pages[currentGuidePageIdx];
if (!page) return;
const counterEl = document.getElementById('guidePageCounter');
const tabsEl = document.getElementById('guideTabsStrip');
const bodyEl = document.getElementById('guidePageBody');
const dotsEl = document.getElementById('guideDots');
const prevBtn = document.getElementById('guidePrevBtn');
const nextBtn = document.getElementById('guideNextBtn');
if (counterEl) counterEl.textContent = isEnglishUI()
? `Page ${currentGuidePageIdx + 1} of ${total} • Swipe or tap to navigate`
: `صفحة ${currentGuidePageIdx + 1} من ${total} • اسحب أو اضغط للتنقل`;
if (tabsEl) {
tabsEl.innerHTML = pages.map((p, i) => `
          <button type="button" class="guide-tab-pill ${i === currentGuidePageIdx ? 'active' : ''}" onclick="jumpGuidePage(${i})">${escapeHtml(p.tab)}</button>
        `).join('');
const activeTab = tabsEl.querySelector('.guide-tab-pill.active');
if (activeTab && activeTab.scrollIntoView) {
activeTab.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
}
}
if (bodyEl) {
bodyEl.innerHTML = `
          <div class="guide-hero-strip">
            <div class="guide-hero-ic">${page.icon}</div>
            <div style="min-width:0;flex:1;">
              <div style="font-size:14px;font-weight:800;line-height:1.3;">${escapeHtml(page.title)}</div>
              <div style="font-size:11.5px;color:var(--text-muted);margin-top:2px;">${escapeHtml(page.sub)}</div>
            </div>
          </div>
          ${page.items.map(it => `
            <div class="guide-item-card">
              <div class="guide-item-title"><span class="guide-item-dot"></span><span>${escapeHtml(it.t)}</span></div>
              <div class="guide-item-desc">${escapeHtml(it.d)}</div>
            </div>
          `).join('')}
          ${page.tip ? `<div class="guide-tip-box"><strong>${isEnglishUI() ? 'Quick Tip:' : 'تلميح سريع:'}</strong> ${escapeHtml(page.tip)}</div>` : ''}
        `;
bodyEl.scrollTop = 0;
}
if (dotsEl) {
dotsEl.innerHTML = pages.map((_, i) => `
          <button type="button" class="guide-dot ${i === currentGuidePageIdx ? 'active' : ''}" onclick="jumpGuidePage(${i})" aria-label="${isEnglishUI() ? 'Page ' : 'صفحة '}${i + 1}"></button>
        `).join('');
}
if (prevBtn) {
prevBtn.disabled = currentGuidePageIdx === 0;
prevBtn.textContent = isEnglishUI() ? '← Previous' : '→ السابق';
}
if (nextBtn) {
nextBtn.textContent = currentGuidePageIdx === total - 1
? (isEnglishUI() ? 'Got it ✓' : 'فهمت ✓')
: (isEnglishUI() ? 'Next →' : 'التالي ←');
}
}
const SUPPORT_FORM_URL = 'https://docs.google.com/forms/d/e/1FAIpQLScggnEStojsPyqlWOxe3oNlAzFzp3nKLxLGyhwk_cyPxci5mg/viewform?usp=publish-editor';
const WHATS_NEW_STORAGE_KEY = 'lumina_whats_new_v10_ack';
function openSupportModal() {
const inp = document.getElementById('supportFormUrlInput');
if (inp) inp.value = SUPPORT_FORM_URL;
openModal('supportFormModal');
}
function copySupportFormLink() {
if (navigator.clipboard && navigator.clipboard.writeText) {
navigator.clipboard.writeText(SUPPORT_FORM_URL)
.then(() => showToast('تم نسخ رابط نموذج الدعم والمقترحات'))
.catch(() => fallbackCopy(SUPPORT_FORM_URL, 'تم نسخ رابط نموذج الدعم والمقترحات'));
} else {
fallbackCopy(SUPPORT_FORM_URL, 'تم نسخ رابط نموذج الدعم والمقترحات');
}
}
function maybeShowWhatsNewModal() {
if (!isLocalStorageWritable()) return;
if (safeStorageGet(WHATS_NEW_STORAGE_KEY, '') === '1') return;
const chk = document.getElementById('whatsNewAgreeChk');
const btn = document.getElementById('whatsNewConfirmBtn');
const wrap = document.getElementById('whatsNewCheckWrap');
if (chk) chk.checked = false;
if (btn) btn.disabled = true;
if (wrap) wrap.classList.remove('is-checked', 'is-nudge');
openModal('whatsNewModal');
}
function onWhatsNewCheckToggle() {
const chk = document.getElementById('whatsNewAgreeChk');
const btn = document.getElementById('whatsNewConfirmBtn');
const wrap = document.getElementById('whatsNewCheckWrap');
const checked = !!(chk && chk.checked);
if (btn) btn.disabled = !checked;
if (wrap) {
wrap.classList.toggle('is-checked', checked);
wrap.classList.remove('is-nudge');
}
}
function nudgeWhatsNewCheckbox() {
const wrap = document.getElementById('whatsNewCheckWrap');
if (!wrap) return;
wrap.classList.remove('is-nudge');
void wrap.offsetWidth;
wrap.classList.add('is-nudge');
showToast('ضع إشارة ✓ على المربع ثم اضغط «حسناً، فهمت» للمتابعة');
}
function confirmWhatsNewAnnouncement() {
const chk = document.getElementById('whatsNewAgreeChk');
if (!chk || !chk.checked) {
nudgeWhatsNewCheckbox();
return;
}
safeStorageSet(WHATS_NEW_STORAGE_KEY, '1');
closeModal('whatsNewModal');
}
window.addEventListener('DOMContentLoaded', async () => {
if (await checkEmergencyCacheResetParam()) return;
initModalUX();
loadUserStorage();
loadPdfPagesMemory();
initTheme();
initLanguage();
initVaultId();
initWaveformBars();
initPomodoroDial();
restoreFocusTimerSession();
configureAudioSessionPlayback();
initIosInAppBanner();
initKeyboardShortcuts();
initScrollAndSheenUX();
initMultiTabStorageSync();
window.addEventListener('hashchange', () => { handleDeepLinkHash(); });
const hasCachedGh = hydrateCachedGitHubItems(true);
const handledDeepLinkEarly = handleDeepLinkHash();
if (!handledDeepLinkEarly) restoreSavedNavState();
if (!currentSubject) renderDashboard();
let restoredQuizEarly = false;
if (!handledDeepLinkEarly && hasCachedGh) {
restoredQuizEarly = !!tryRestoreSavedQuizSession();
if (!restoredQuizEarly && pendingRestoreQuizId && currentSubject && currentTab === 'quizzes') {
const qId = pendingRestoreQuizId;
pendingRestoreQuizId = null;
if (allItemsById.has(qId) && allItemsById.get(qId).subject === currentSubject) {
startQuiz(qId, true);
restoredQuizEarly = true;
}
}
}
maybeShowWhatsNewModal();
maybeShowBackupReminderBanner();
try {
window.__LUMINA_BOOT_MS__ = Math.round(typeof performance !== 'undefined' && performance.now ? performance.now() : 0);
} catch (e) {}
registerLuminaServiceWorker();
requestPersistentStorageSafe();
initAutoBackgroundCatalogSync();
const dbBootPromise = (async () => {
try {
await initDB();
if (!db) return;
const prevOfflineCount = Object.keys(offlineSavedIds).length;
await refreshOfflineIndex();
const didRenderLocal = await refreshLocalData(true);
if (!didRenderLocal && Object.keys(offlineSavedIds).length !== prevOfflineCount) {
if (currentSubject) renderSubjectLists();
}
const loadSketchesIdle = () => {
const prevSk = Object.keys(sketchesMap).length;
hydrateAndMigrateSketchesFromDB().then(() => {
if (Object.keys(sketchesMap).length !== prevSk && currentSubject) renderSubjectLists();
}).catch(() => {});
};
if (typeof requestIdleCallback === 'function') requestIdleCallback(loadSketchesIdle, { timeout: 2500 });
else setTimeout(loadSketchesIdle, 900);
} catch (e) {}
})();
const syncBootPromise = syncGitHubFiles(false).then(() => {
if (!handledDeepLinkEarly) handleDeepLinkHash();
if (!restoredQuizEarly && !activeQuiz) {
const rq = !handledDeepLinkEarly && tryRestoreSavedQuizSession();
if (!rq && pendingRestoreQuizId && currentSubject && currentTab === 'quizzes') {
const qId = pendingRestoreQuizId;
pendingRestoreQuizId = null;
if (allItemsById.has(qId) && allItemsById.get(qId).subject === currentSubject) {
startQuiz(qId, true);
}
} else {
pendingRestoreQuizId = null;
}
}
}).catch(() => {});
Promise.allSettled([dbBootPromise, syncBootPromise]);
if (typeof requestIdleCallback === 'function') {
requestIdleCallback(() => { setupPWA(); }, { timeout: 1500 });
} else {
setTimeout(() => { setupPWA(); }, 800);
}
});
function registerLuminaServiceWorker() {
if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) return;
const proto = window.location && window.location.protocol;
if (proto !== 'https:' && window.location.hostname !== 'localhost' && window.location.hostname !== '127.0.0.1') return;
try {
let hadController = !!navigator.serviceWorker.controller;
const syncSwVer = () => {
pingActiveServiceWorker(1000).then(info => {
if (info && info.version) activeSwVersion = String(info.version);
}).catch(() => {});
};
syncSwVer();
navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' }).then(reg => {
syncSwVer();
if (reg && typeof reg.update === 'function') {
setTimeout(() => { reg.update().catch(() => {}); }, 2500);
}
}).catch(() => {});
navigator.serviceWorker.addEventListener('controllerchange', () => {
syncSwVer();
if (!hadController) {
hadController = true;
return;
}
showToast('تم تحديث Lumina في الخلفية لأحدث نسخة ✓');
});
navigator.serviceWorker.addEventListener('message', (event) => {
if (event && event.data && event.data.type === 'LUMINA_SHELL_UPDATED') {
showToast('توفّر تحديث جديد لـ Lumina — سيظهر فور تحديث الصفحة ✓');
}
});
} catch (e) {}
}
function requestPersistentStorageSafe() {
try {
if (navigator.storage && typeof navigator.storage.persist === 'function') {
navigator.storage.persisted().then(already => {
if (!already) navigator.storage.persist().catch(() => {});
}).catch(() => {});
}
} catch (e) {}
}
let studyWakeLockSentinel = null;
function shouldHoldStudyWakeLock() {
return !!(activeQuiz || activePreviewItemId);
}
async function acquireStudyWakeLock() {
if (studyWakeLockSentinel || document.hidden) return;
if (typeof navigator === 'undefined' || !('wakeLock' in navigator) || !navigator.wakeLock) return;
try {
studyWakeLockSentinel = await navigator.wakeLock.request('screen');
studyWakeLockSentinel.addEventListener('release', () => { studyWakeLockSentinel = null; });
} catch (e) {}
}
function releaseStudyWakeLock() {
if (!studyWakeLockSentinel) return;
const ref = studyWakeLockSentinel;
studyWakeLockSentinel = null;
try { ref.release().catch(() => {}); } catch (e) {}
}
function syncStudyWakeLock() {
if (shouldHoldStudyWakeLock()) acquireStudyWakeLock();
else releaseStudyWakeLock();
}
function markBackupCompletedNow() {
safeStorageSet('lumina_last_backup_ts_v1', String(Date.now()));
safeStorageRemove('lumina_backup_snooze_until_v1');
const b = document.getElementById('backupReminderBanner');
if (b) b.classList.add('hidden');
}
function snoozeBackupReminder() {
safeStorageSet('lumina_backup_snooze_until_v1', String(Date.now() + 7 * 86400000));
const b = document.getElementById('backupReminderBanner');
if (b) b.classList.add('hidden');
showToast('سنذكّرك بالنسخ الاحتياطي بعد أسبوع');
}
function maybeShowBackupReminderBanner() {
const banner = document.getElementById('backupReminderBanner');
if (!banner || !isLocalStorageWritable()) return;
const snoozeUntil = parseInt(safeStorageGet('lumina_backup_snooze_until_v1', '0'), 10) || 0;
if (Date.now() < snoozeUntil) {
banner.classList.add('hidden');
return;
}
const completedCount = Object.keys(completedMap || {}).length;
const notesCount = Object.keys(notesMap || {}).length + Object.keys(sketchesMap || {}).length;
const quizCount = Object.keys(quizHistoryMap || {}).length;
const hasMeaningfulProgress = completedCount >= 5 || notesCount >= 3 || quizCount >= 2;
if (!hasMeaningfulProgress) {
banner.classList.add('hidden');
return;
}
const lastBackup = parseInt(safeStorageGet('lumina_last_backup_ts_v1', '0'), 10) || 0;
const thresholdDays = isIOSDevice() ? 5 : 14;
const isDue = !lastBackup || ((Date.now() - lastBackup) >= thresholdDays * 86400000);
if (isDue) {
const desc = document.getElementById('backupReminderDesc');
if (desc && isIOSDevice()) {
desc.textContent = 'متصفح Safari قد يحذف البيانات بعد 7 أيام خمول — احفظ نسخة أو انسخ رمز المزامنة السريع.';
}
banner.classList.remove('hidden');
} else {
banner.classList.add('hidden');
}
}
let lastAutoBgCacheRefreshTs = 0;
function triggerAutoCacheRefreshInBackground() {
const now = Date.now();
if (now - lastAutoBgCacheRefreshTs < 15000) return;
lastAutoBgCacheRefreshTs = now;
try {
if (typeof navigator !== 'undefined' && 'serviceWorker' in navigator) {
if (navigator.serviceWorker.controller) {
navigator.serviceWorker.controller.postMessage({ type: 'LUMINA_REFRESH_CACHE' });
}
navigator.serviceWorker.getRegistration().then(reg => {
if (reg && typeof reg.update === 'function') reg.update().catch(() => {});
}).catch(() => {});
}
} catch (e) {}
}
function maybeAutoSyncOnResume() {
if (document.hidden || !navigator.onLine || activeQuiz) return;
const lastTs = parseInt(safeStorageGet('lumina_gh_sync_ts', '0'), 10) || 0;
if (Date.now() - lastTs >= 20 * 1000) {
syncGitHubFiles(false);
}
}
function initAutoBackgroundCatalogSync() {
setInterval(() => {
if (document.hidden || !navigator.onLine || activeQuiz || isSyncInFlight) return;
syncGitHubFiles(false);
}, 120 * 1000);
}
const LUMINA_APP_VERSION = 'v39';
function pingActiveServiceWorker(timeoutMs = 1200) {
return new Promise((resolve) => {
try {
if (typeof navigator === 'undefined' || !('serviceWorker' in navigator) || !navigator.serviceWorker.controller) {
resolve(null);
return;
}
const ch = new MessageChannel();
const timer = setTimeout(() => resolve(null), timeoutMs);
ch.port1.onmessage = (ev) => {
clearTimeout(timer);
resolve(ev && ev.data ? ev.data : null);
};
navigator.serviceWorker.controller.postMessage({ type: 'LUMINA_PING' }, [ch.port2]);
} catch (e) {
resolve(null);
}
});
}
async function runSpeedAndSwDiagnostics(runNetBench = false) {
const el = document.getElementById('speedDiagnosticsSummary');
if (!el) return;
if (runNetBench) el.textContent = 'جاري فحص سرعة الكاش و Service Worker...';
const bootMs = Number(window.__LUMINA_BOOT_MS__) || 0;
const cacheBytes = (safeStorageGet('lumina_gh_cache', '') || '').length;
const cacheKb = (cacheBytes / 1024).toFixed(1);
const swInfo = await pingActiveServiceWorker(1000);
const swTag = swInfo && swInfo.version
? `SW ${swInfo.version} نشط ✓`
: (navigator.serviceWorker && navigator.serviceWorker.controller ? 'SW قديم (حدّث مرتين)' : 'SW غير مسجّل بعد');
let benchPart = '';
if (runNetBench) {
const t0 = typeof performance !== 'undefined' && performance.now ? performance.now() : Date.now();
try {
const res = await fetchWithTimeout('./catalog.json', { cache: 'no-cache' }, 4000);
const dt = Math.round((typeof performance !== 'undefined' && performance.now ? performance.now() : Date.now()) - t0);
benchPart = res.ok ? ` • catalog.json: ${dt}ms` : ` • catalog.json: HTTP ${res.status}`;
} catch (e) {
benchPart = ' • catalog.json: غير متاح';
}
}
el.textContent = `النسخة: ${LUMINA_APP_VERSION} • ${swTag} • إقلاع: ${bootMs}ms • كاش القائمة: ${cacheKb}KB${benchPart}`;
if (runNetBench) showToast('اكتمل فحص السرعة والنسخة ✓');
}
async function repairAppCacheSafely(reloadAfter = true) {
try {
if (typeof navigator !== 'undefined' && 'serviceWorker' in navigator) {
const regs = await navigator.serviceWorker.getRegistrations();
await Promise.all(regs.map(r => r.unregister().catch(() => {})));
}
} catch (e) {}
try {
if (typeof caches !== 'undefined' && caches.keys) {
const keys = await caches.keys();
await Promise.all(keys.map(k => caches.delete(k).catch(() => {})));
}
} catch (e) {}
['lumina_gh_cache', 'lumina_gh_sync_ts', 'lumina_gh_rl_until', 'lumina_gh_commits_rl_until', 'lumina_recent_commits_v1', 'lumina_gh_tree_sha', 'lumina_catalog_sig_v1', 'lumina_raw_cat_ts']
.forEach(k => safeStorageRemove(k));
if (reloadAfter) {
showToast('تم تنظيف الكاش بنجاح — جاري تحميل أحدث نسخة...');
setTimeout(() => { window.location.reload(); }, 450);
}
}
async function checkEmergencyCacheResetParam() {
try {
const params = new URLSearchParams(window.location.search || '');
const hash = String(window.location.hash || '');
if (params.get('reset-cache') === '1' || hash === '#reset-cache') {
await repairAppCacheSafely(false);
const cleanUrl = window.location.pathname;
try { window.history.replaceState(null, '', cleanUrl); } catch (e) {}
window.location.replace(cleanUrl);
return true;
}
} catch (e) {}
return false;
}
function initMultiTabStorageSync() {
const watchedKeys = new Set([
'lumina_completed_v1', 'lumina_high_yield_v1', 'lumina_notes_v1',
'lumina_bookmarks_v1', 'lumina_quiz_hist_v1', 'lumina_exam_dates_v1',
'lumina_mistakes_v1', 'lumina_comp_tables_v1', 'lumina_mega_presets_v1',
'lumina_pdf_bm_v1', 'lumina_pdf_pages_v1', 'lumina_daily_activity_v1',
'lumina_subject_order_v1', 'lumina_custom_order_v1', 'lumina_audio_clips_v1', 'lumina_slide_audio_links_v1', 'lumina_pinned_items_v1', 'lumina_streak_rest_v1', 'lumina_accent_v1', 'lumina_density_v1', 'lumina_theme', 'lumina_lang'
]);
window.addEventListener('storage', (e) => {
if (!e || !e.key || !watchedKeys.has(e.key)) return;
if (e.key === 'lumina_theme') {
initTheme();
return;
}
if (e.key === 'lumina_lang') {
initLanguage();
return;
}
loadUserStorage(true);
loadPdfPagesMemory();
renderDashboard();
if (currentSubject && !activeQuiz) renderSubjectView();
});
}

function getWeekIdFromDateKey(dateKey) {
const m = String(dateKey || '').match(/^(\d{4})-(\d{2})-(\d{2})$/);
if (!m) return '';
const d = new Date(Date.UTC(parseInt(m[1], 10), parseInt(m[2], 10) - 1, parseInt(m[3], 10)));
const dayNum = d.getUTCDay() || 7;
d.setUTCDate(d.getUTCDate() + 4 - dayNum);
const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
const wkNo = Math.ceil((((d - yearStart) / 86400000) + 1) / 7);
return `${d.getUTCFullYear()}-W${String(wkNo).padStart(2, '0')}`;
}
function isDayActiveForStreak(dateKey) {
const rec = dailyActivityMap && dailyActivityMap[dateKey];
if (!rec || typeof rec !== 'object') return false;
return (Number(rec.focusMins) || 0) >= 15 || (Number(rec.questions) || 0) >= 10 || (Number(rec.completed) || 0) >= 1;
}
function computeCalmStreakInfo() {
const restSet = new Set(Array.isArray(streakRestDays) ? streakRestDays : []);
const now = new Date();
const todayKey = getTodayDateKey();
const curWeekId = getWeekIdFromDateKey(todayKey);
const restUsedThisWeek = (streakRestDays || []).some(d => getWeekIdFromDateKey(d) === curWeekId);
let streak = 0;
let startOffset = (isDayActiveForStreak(todayKey) || restSet.has(todayKey)) ? 0 : 1;
for (let i = startOffset; i < 365; i++) {
const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
const k = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
if (isDayActiveForStreak(k)) {
streak++;
} else if (restSet.has(k)) {
continue;
} else {
break;
}
}
return {
streak,
todayActive: isDayActiveForStreak(todayKey),
todayIsRest: restSet.has(todayKey),
restUsedThisWeek
};
}
function updateStreakUI() {
const pill = document.getElementById('homeStreakPill');
if (!pill) return;
const info = computeCalmStreakInfo();
const isEn = isEnglishUI();
pill.classList.toggle('is-rest', info.todayIsRest);
if (info.todayIsRest) {
pill.textContent = isEn ? `Rest Day • ${info.streak}d` : `يوم استراحة • ${info.streak} ي`;
} else {
pill.textContent = isEn ? `${info.streak}d streak` : `${info.streak} يوم`;
}
}
function toggleTodayStreakRestDay() {
if (guardTouchLock()) return;
const todayKey = getTodayDateKey();
const curWeekId = getWeekIdFromDateKey(todayKey);
const idx = streakRestDays.indexOf(todayKey);
if (idx >= 0) {
streakRestDays.splice(idx, 1);
saveStreakRestDaysState();
updateStreakUI();
renderWeeklySummaryContent();
showToast('تم إلغاء يوم الاستراحة لهذا اليوم');
return;
}
const alreadyUsed = streakRestDays.some(d => getWeekIdFromDateKey(d) === curWeekId);
if (alreadyUsed) {
showToast('استخدمت يوم الاستراحة المجاني لهذا الأسبوع بالفعل');
return;
}
streakRestDays.push(todayKey);
if (streakRestDays.length > 60) streakRestDays = streakRestDays.slice(-60);
saveStreakRestDaysState();
triggerHaptic(10);
updateStreakUI();
renderWeeklySummaryContent();
showToast('تم تفعيل يوم استراحة — سلسلتك الدراسية محفوظة ✓');
}
function buildWeeklyStreakBannerHtml() {
const info = computeCalmStreakInfo();
const isEn = isEnglishUI();
const subTxt = info.todayIsRest
? (isEn ? 'Rest day active — your streak is safely paused today' : 'يوم الاستراحة مفعّل — سلسلتك محفوظة اليوم')
: (info.todayActive
? (isEn ? 'Today counted ✓ (15m+ focus or 10+ Qs)' : 'تم احتساب اليوم ✓ (15 د تركيز أو 10 أسئلة)')
: (isEn ? 'Study 15m or solve 10 Qs today to continue' : 'ادرس 15 دقيقة أو حل 10 أسئلة اليوم للاستمرار'));
const btnTxt = info.todayIsRest
? (isEn ? 'Cancel Rest Day' : 'إلغاء الاستراحة')
: (info.restUsedThisWeek ? (isEn ? 'Rest Used' : 'استُخدمت الاستراحة') : (isEn ? 'Use Rest Day' : 'يوم استراحة'));
return `
        <div class="wk-streak-banner">
          <div style="min-width:0;flex:1;">
            <div style="font-size:13px;font-weight:800;color:var(--text);">
              ${isEn ? `Study Streak: ${info.streak} day(s)` : `استمرارية الدراسة: ${info.streak} يوم`}
            </div>
            <div style="font-size:11px;color:var(--text-muted);margin-top:1px;">${subTxt}</div>
          </div>
          <button type="button" class="btn ${info.todayIsRest ? 'btn-primary' : 'btn-outline'} btn-sm" ${(!info.todayIsRest && info.restUsedThisWeek) ? 'disabled' : ''} onclick="toggleTodayStreakRestDay()">${btnTxt}</button>
        </div>
      `;
}
function checkDailyMilestones() {
const key = getTodayDateKey();
const today = dailyActivityMap[key] || { focusMins: 0, questions: 0, completed: 0 };
const storeKey = 'lumina_milestones_' + key;
let seen = {};
try { seen = JSON.parse(safeStorageGet(storeKey, '{}') || '{}') || {}; } catch (e) { seen = {}; }
let msg = '';
const fm = Number(today.focusMins) || 0;
const qs = Number(today.questions) || 0;
if (fm >= 60 && !seen.m60) { seen.m60 = 1; msg = 'أنجزت ساعة تركيز كاملة اليوم — استمرار ممتاز ✓'; }
else if (fm >= 30 && !seen.m30) { seen.m30 = 1; msg = 'أنجزت 30 دقيقة تركيز اليوم ✓'; }
else if (qs >= 30 && !seen.q30) { seen.q30 = 1; msg = 'حللت 30 سؤالاً اليوم — أداء رائع ✓'; }
else if (qs >= 15 && !seen.q15) { seen.q15 = 1; msg = 'أكملت 15 سؤالاً اليوم ✓'; }
if (msg) {
safeStorageSet(storeKey, JSON.stringify(seen));
triggerHaptic(12);
setTimeout(() => showToast(msg), 350);
}
}
let cmdkActiveIndex = 0;
let cmdkCurrentActions = [];
function openCommandPalette() {
const inp = document.getElementById('cmdkSearchInput');
if (inp) inp.value = '';
cmdkActiveIndex = 0;
renderCommandPaletteResults('');
openModal('commandPaletteModal');
setTimeout(() => { if (inp) inp.focus(); }, 40);
}
function renderCommandPaletteResults(rawQuery) {
const listEl = document.getElementById('cmdkResultsList');
if (!listEl) return;
const q = normalizeArabicText(String(rawQuery || '')).trim().toLowerCase();
const isEn = isEnglishUI();
const actions = [
{ title: isEn ? 'Focus Timer (Pomodoro)' : 'مؤقت التركيز (بومودورو)', sub: isEn ? 'Tool' : 'أداة', run: () => openPomodoroModal() },
{ title: isEn ? 'Weekly Progress & Compare' : 'ملخص الإنجاز الأسبوعي والمقارنة', sub: isEn ? 'Stats' : 'إنجاز', run: () => openWeeklySummaryModal() },
{ title: isEn ? 'Scratchpad & Drawing' : 'دفتر المسودات وسبورة الرسم', sub: isEn ? 'Tool' : 'أداة', run: () => openScratchpadModal() },
{ title: isEn ? 'Exam Dates Countdown' : 'جدول ومواعيد الامتحانات', sub: isEn ? 'Tool' : 'أداة', run: () => openExamDatesModal() },
{ title: isEn ? 'GPA Calculator' : 'حاسبة المعدل التراكمي', sub: isEn ? 'Tool' : 'أداة', run: () => openGpaModal() },
{ title: isEn ? 'Backup & Sync' : 'النسخ الاحتياطي والمزامنة', sub: isEn ? 'System' : 'نظام', run: () => openBackupModal() },
{ title: isEn ? 'Switch Theme' : 'تبديل المظهر البصري', sub: isEn ? 'Appearance' : 'مظهر', run: () => cycleTheme() },
{ title: isEn ? 'Switch Language (AR / EN)' : 'تبديل لغة الموقع (AR / EN)', sub: isEn ? 'Language' : 'لغة', run: () => toggleAppLanguage() }
];
getOrderedSubjects().forEach(s => {
actions.push({
title: `${s.name} — ${s.en}`,
sub: isEn ? 'Course' : 'مادة',
run: () => openSubject(s.id)
});
});
const matchedActions = actions.filter(a => !q || normalizeArabicText(a.title + ' ' + a.sub).toLowerCase().includes(q));
const matchedItems = q
? allItems.filter(it => normalizeArabicText(it.title || '').toLowerCase().includes(q)).slice(0, 14).map(it => {
const sub = SUBJECTS_BY_ID[it.subject];
return {
title: it.title,
sub: `${sub ? sub.name : ''} • ${it.kind === 'quizzes' ? (isEn ? 'Quiz' : 'اختبار') : (it.kind === 'recordings' ? (isEn ? 'Audio' : 'ريكورد') : (isEn ? 'File' : 'ملف'))}`,
run: () => openPinnedItem(it.id)
};
})
: [];
cmdkCurrentActions = [...matchedItems, ...matchedActions].slice(0, 18);
if (cmdkActiveIndex >= cmdkCurrentActions.length) cmdkActiveIndex = 0;
if (!cmdkCurrentActions.length) {
listEl.innerHTML = `<div class="empty-state" style="padding:18px;"><strong>${isEn ? 'No matching results' : 'لا توجد نتائج مطابقة'}</strong></div>`;
return;
}
listEl.innerHTML = cmdkCurrentActions.map((act, i) => `
        <button type="button" class="cmdk-row ${i === cmdkActiveIndex ? 'is-active' : ''}" onclick="executeCommandPaletteItem(${i})">
          <div class="cmdk-row-main">
            <span class="cmdk-row-title">${escapeHtml(act.title)}</span>
          </div>
          <span class="cmdk-row-sub">${escapeHtml(act.sub)}</span>
        </button>
      `).join('');
}
function executeCommandPaletteItem(idx) {
const act = cmdkCurrentActions[idx];
closeModal('commandPaletteModal');
if (act && typeof act.run === 'function') act.run();
}
function handleCommandPaletteKeydown(e) {
if (!cmdkCurrentActions.length) return;
if (e.key === 'ArrowDown') {
e.preventDefault();
cmdkActiveIndex = (cmdkActiveIndex + 1) % cmdkCurrentActions.length;
updateCmdkActiveRow();
} else if (e.key === 'ArrowUp') {
e.preventDefault();
cmdkActiveIndex = (cmdkActiveIndex - 1 + cmdkCurrentActions.length) % cmdkCurrentActions.length;
updateCmdkActiveRow();
} else if (e.key === 'Enter') {
e.preventDefault();
executeCommandPaletteItem(cmdkActiveIndex);
}
}
function updateCmdkActiveRow() {
const rows = document.querySelectorAll('#cmdkResultsList .cmdk-row');
rows.forEach((r, i) => {
r.classList.toggle('is-active', i === cmdkActiveIndex);
if (i === cmdkActiveIndex && r.scrollIntoView) r.scrollIntoView({ block: 'nearest' });
});
}
function scrollBackToTop() {
window.scrollTo({ top: 0, behavior: 'smooth' });
}
function initScrollAndSheenUX() {
let scrollRaf = false;
const syncScrollDecor = () => {
scrollRaf = false;
const y = window.scrollY || 0;
document.body.classList.toggle('is-scrolled', y > 10);
const topBtn = document.getElementById('backToTopBtn');
if (topBtn) topBtn.classList.toggle('is-visible', y > 420);
};
window.addEventListener('scroll', () => {
if (!scrollRaf) {
scrollRaf = true;
requestAnimationFrame(syncScrollDecor);
}
}, { passive: true });
syncScrollDecor();
if (window.matchMedia && window.matchMedia('(hover: hover)').matches) {
document.addEventListener('pointermove', (e) => {
const card = e.target && e.target.closest ? e.target.closest('.subject-card, .item-card') : null;
if (!card) return;
const rect = card.getBoundingClientRect();
card.style.setProperty('--mx', (e.clientX - rect.left) + 'px');
card.style.setProperty('--my', (e.clientY - rect.top) + 'px');
}, { passive: true });
}
}
