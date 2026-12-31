// Lumina v39 — Quiz Builder, Runner & Mega Exam Engine
function sanitizeQuizImageRef(raw) {
if (typeof raw !== 'string') return '';
const s = raw.trim();
if (!s) return '';
if (isSafeImageDataUrl(s)) return s;
if (/^https?:\/\//i.test(s)) return sanitizeHttpUrl(s);
if (!s.startsWith('/') && !s.includes('..') && !s.includes('\\') && !s.includes('://')) {
if (/^[a-zA-Z0-9_\-\u0600-\u06FF\s\.\(\)\/]+\.(?:png|jpe?g|webp|gif)$/i.test(s)) {
return s;
}
}
return '';
}
function resolveQuizImageCandidates(rawImg, imgCtx) {
const safe = sanitizeQuizImageRef(rawImg);
if (!safe) return [];
if (safe.startsWith('data:') || /^https?:\/\//i.test(safe)) return [safe];
const ctx = imgCtx || {};
const subjectId = ctx.subject || currentSubject || '';
const ghPath = String(ctx.ghPath || '');
const cleanRel = safe.replace(/^\.\//, '');
const folderValues = Object.values(GITHUB_CONFIG.folders);
const startsWithFolder = folderValues.some(f => cleanRel.toLowerCase().startsWith(f.toLowerCase() + '/'));
let fullRepoPath = cleanRel;
if (!startsWithFolder) {
if (ghPath && ghPath.includes('/')) {
const dir = ghPath.slice(0, ghPath.lastIndexOf('/'));
fullRepoPath = dir + '/' + cleanRel;
} else if (subjectId && GITHUB_CONFIG.folders[subjectId]) {
fullRepoPath = GITHUB_CONFIG.folders[subjectId] + '/' + cleanRel;
}
}
const targetLower = normalizeArabicText(fullRepoPath).toLowerCase();
const baseNameLower = normalizeArabicText(cleanRel.split('/').pop() || '').toLowerCase();
const matchedItem = allItems.find(it => {
if (!it || !it.isGitHub) return false;
const pLow = normalizeArabicText(it.ghPath || '').toLowerCase();
if (pLow === targetLower) return true;
if (it.subject === subjectId && normalizeArabicText(it.fileName || '').toLowerCase() === baseNameLower) return true;
return false;
});
if (matchedItem) {
return getCandidateUrlsForItem(matchedItem);
}
const pathVariants = [fullRepoPath];
const extMatch = fullRepoPath.match(/(\.[a-zA-Z0-9]+)$/);
if (extMatch) {
const lowerExt = fullRepoPath.slice(0, -extMatch[1].length) + extMatch[1].toLowerCase();
const upperExt = fullRepoPath.slice(0, -extMatch[1].length) + extMatch[1].toUpperCase();
if (lowerExt !== fullRepoPath) pathVariants.push(lowerExt);
if (upperExt !== fullRepoPath) pathVariants.push(upperExt);
}
const urls = [];
const isGhPages = typeof window !== 'undefined' && window.location && window.location.hostname.endsWith('github.io');
pathVariants.forEach(pv => {
const encPath = pv.split('/').filter(Boolean).map(p => encodeURIComponent(p)).join('/');
if (isGhPages) urls.push(`./${encPath}`);
urls.push(`https://cdn.jsdelivr.net/gh/${GITHUB_CONFIG.owner}/${GITHUB_CONFIG.repo}@${GITHUB_CONFIG.branch}/${encPath}`);
urls.push(`https://raw.githubusercontent.com/${GITHUB_CONFIG.owner}/${GITHUB_CONFIG.repo}/${GITHUB_CONFIG.branch}/${encPath}`);
});
return [...new Set(urls)];
}
function handleQuizImgError(imgEl) {
if (!imgEl) return;
try {
const list = JSON.parse(imgEl.dataset.fallbacks || '[]');
const nextIdx = (parseInt(imgEl.dataset.fbIdx || '0', 10) || 0) + 1;
if (Array.isArray(list) && nextIdx < list.length) {
imgEl.dataset.fbIdx = String(nextIdx);
imgEl.src = list[nextIdx];
return;
}
} catch (e) {}
const wrap = imgEl.parentElement;
if (wrap) {
wrap.innerHTML = `<div class="q-image-fallback">تعذر تحميل صورة السؤال — تأكد من الاتصال أو مسار الصورة</div>`;
}
}
function openQuizImageZoom(imgEl, captionText = '') {
const src = (imgEl && (imgEl.currentSrc || imgEl.src)) ? (imgEl.currentSrc || imgEl.src) : '';
if (!src) return;
const finalCap = captionText || (imgEl && imgEl.dataset ? (imgEl.dataset.caption || '') : '');
quizImageZoomPct = 100;
const modalImg = document.getElementById('quizImgModalEl');
const capEl = document.getElementById('quizImgModalCaption');
const lblEl = document.getElementById('quizImgZoomLbl');
if (modalImg) {
modalImg.src = src;
modalImg.style.maxWidth = '100%';
modalImg.style.width = 'auto';
}
if (lblEl) lblEl.textContent = '100%';
if (capEl) {
if (finalCap) {
capEl.textContent = finalCap;
capEl.classList.remove('hidden');
} else {
capEl.textContent = '';
capEl.classList.add('hidden');
}
}
openModal('quizImageModal');
}
function zoomQuizImageModal(delta) {
quizImageZoomPct = delta === 0 ? 100 : Math.max(60, Math.min(300, quizImageZoomPct + delta));
const modalImg = document.getElementById('quizImgModalEl');
const lblEl = document.getElementById('quizImgZoomLbl');
if (lblEl) lblEl.textContent = quizImageZoomPct + '%';
if (modalImg) {
modalImg.style.maxWidth = quizImageZoomPct === 100 ? '100%' : 'none';
modalImg.style.width = quizImageZoomPct === 100 ? 'auto' : (quizImageZoomPct + '%');
}
}
function previewQbImageInput() {
const urlInp = document.getElementById('qbImageUrl');
const box = document.getElementById('qbImagePreviewBox');
const img = document.getElementById('qbImagePreviewImg');
const lbl = document.getElementById('qbImagePreviewLabel');
if (!urlInp || !box || !img) return;
const raw = urlInp.value.trim();
if (!raw) {
draftQuestionImageData = '';
box.classList.add('hidden');
return;
}
if (raw !== '[صورة مرفوعة من الجهاز]') {
draftQuestionImageData = '';
}
const ref = draftQuestionImageData || raw;
const candidates = resolveQuizImageCandidates(ref, { subject: currentSubject, ghPath: '' });
if (!candidates.length) {
box.classList.add('hidden');
return;
}
img.src = candidates[0];
if (lbl) lbl.textContent = draftQuestionImageData ? 'صورة مضغوطة جاهزة من جهازك' : raw;
box.classList.remove('hidden');
}
function handleQbImageUpload(event) {
if (guardTouchLock()) { event.target.value = ''; return; }
const file = event.target.files && event.target.files[0];
event.target.value = '';
if (!file) return;
if (!file.type || !file.type.startsWith('image/')) {
showToast('اختر ملف صورة صالح (PNG / JPG / WebP)');
return;
}
if (file.size > 10 * 1024 * 1024) {
showToast('حجم الصورة كبير جداً (الحد الأقصى 10MB)');
return;
}
const reader = new FileReader();
reader.onload = () => {
const tmpImg = new Image();
tmpImg.onload = () => {
try {
const maxDim = 960;
let w = tmpImg.width;
let h = tmpImg.height;
if (w > maxDim || h > maxDim) {
const ratio = Math.min(maxDim / w, maxDim / h);
w = Math.max(1, Math.round(w * ratio));
h = Math.max(1, Math.round(h * ratio));
}
const cvs = document.createElement('canvas');
cvs.width = w;
cvs.height = h;
const ctx = cvs.getContext('2d');
ctx.fillStyle = '#ffffff';
ctx.fillRect(0, 0, w, h);
ctx.drawImage(tmpImg, 0, 0, w, h);
let dataUrl = '';
try {
const wp = cvs.toDataURL('image/webp', 0.80);
if (wp && wp.startsWith('data:image/webp')) dataUrl = wp;
} catch (we) {}
if (!dataUrl) dataUrl = cvs.toDataURL('image/jpeg', 0.82);
draftQuestionImageData = dataUrl;
const urlInp = document.getElementById('qbImageUrl');
if (urlInp) urlInp.value = '[صورة مرفوعة من الجهاز]';
previewQbImageInput();
showToast('تم إرفاق الصورة للسؤال بنجاح');
} catch (e) {
showToast('تعذر معالجة الصورة');
}
};
tmpImg.onerror = () => showToast('تعذر قراءة ملف الصورة');
tmpImg.src = reader.result;
};
reader.readAsDataURL(file);
}
function clearQbQuestionImage() {
draftQuestionImageData = '';
const urlInp = document.getElementById('qbImageUrl');
const capInp = document.getElementById('qbImageCaption');
const box = document.getElementById('qbImagePreviewBox');
if (urlInp) urlInp.value = '';
if (capInp) capInp.value = '';
if (box) box.classList.add('hidden');
}
function addQuestionToDraft() {
if (guardTouchLock()) return;
const qText = document.getElementById('qbQuestionText').value.trim();
const rawOpts = [0, 1, 2, 3, 4].map(i => document.getElementById('qbOpt' + i).value.trim());
const selectedRadio = document.querySelector('input[name="qbCorrect"]:checked');
let correctIdx = selectedRadio ? parseInt(selectedRadio.value, 10) : 0;
const explanation = document.getElementById('qbExplanation').value.trim();
if (!qText) { showToast('اكتب نص السؤال أولاً'); return; }
if (!rawOpts[correctIdx]) {
showToast('الخيار المحدد كإجابة صحيحة فارغ — اكتب نصه أو اختر خياراً آخر');
return;
}
const options = [];
let mappedCorrect = 0;
rawOpts.forEach((opt, idx) => {
if (opt) {
if (idx === correctIdx) mappedCorrect = options.length;
options.push(opt);
}
});
if (options.length < 2) { showToast('أدخل خيارين على الأقل للسؤال'); return; }
const imgInpEl = document.getElementById('qbImageUrl');
const capInpEl = document.getElementById('qbImageCaption');
const rawImgVal = draftQuestionImageData || (imgInpEl ? imgInpEl.value.trim() : '');
const cleanImg = rawImgVal === '[صورة مرفوعة من الجهاز]' ? '' : sanitizeQuizImageRef(rawImgVal);
const imgCaption = capInpEl ? capInpEl.value.trim() : '';
if (rawImgVal && rawImgVal !== '[صورة مرفوعة من الجهاز]' && !cleanImg) {
showToast('رابط أو اسم الصورة غير صالح (يدعم روابط https أو أسماء png/jpg/webp)');
return;
}
const diffSelEl = document.getElementById('qbDifficulty');
const qDiff = normalizeDifficultyValue(diffSelEl ? diffSelEl.value : '');
const qEntry = { question: qText, options, answer: mappedCorrect, explanation };
if (qDiff) qEntry.difficulty = qDiff;
if (cleanImg) qEntry.image = cleanImg;
if (imgCaption) qEntry.imageCaption = imgCaption;
draftQuestions.push(qEntry);
document.getElementById('qbQuestionText').value = '';
for (let i = 0; i < 5; i++) document.getElementById('qbOpt' + i).value = '';
document.getElementById('qbExplanation').value = '';
if (diffSelEl) diffSelEl.value = '';
document.querySelector('input[name="qbCorrect"][value="0"]').checked = true;
clearQbQuestionImage();
renderDraftQuestions();
showToast(`تمت إضافة السؤال (${draftQuestions.length})`);
}
function removeDraftQuestion(idx) { if (guardTouchLock()) return; draftQuestions.splice(idx, 1); renderDraftQuestions(); }
function clearQuizDraft() { if (guardTouchLock()) return; draftQuestions = []; document.getElementById('qbQuizTitle').value = ''; clearQbQuestionImage(); renderDraftQuestions(); }
function renderDraftQuestions() {
const box = document.getElementById('qbDraftSection');
const list = document.getElementById('qbDraftList');
document.getElementById('qbDraftCount').textContent = draftQuestions.length;
if (!draftQuestions.length) {
box.classList.add('hidden');
list.innerHTML = '';
return;
}
box.classList.remove('hidden');
list.innerHTML = draftQuestions.map((q, i) => `
        <div class="draft-q-item">
          <div style="min-width:0;flex:1;">
            <strong>${i + 1}.</strong> ${q.image ? '<span title="يحتوي على صورة" style="margin-inline-end:4px;">🖼️</span>' : ''}${escapeHtml(q.question.slice(0, 75))}${q.question.length > 75 ? '...' : ''}
            <span style="color:var(--success);font-weight:800;margin-inline-start:6px;">(${LETTERS[q.answer]})</span>${q.difficulty ? `<span class="q-diff-badge is-${q.difficulty}" style="margin-inline-start:6px;font-size:10px;padding:1px 6px;">${escapeHtml(getDifficultyLabel(q.difficulty))}</span>` : ''}
          </div>
          <button class="btn btn-danger btn-sm" onclick="removeDraftQuestion(${i})">✕</button>
        </div>
      `).join('');
}
function openBulkImportModal() {
document.getElementById('bulkQuizTextarea').value = '';
openModal('bulkQuizModal');
}
function parseBulkQuestions() {
if (guardTouchLock()) return;
const raw = document.getElementById('bulkQuizTextarea').value.replace(/\r\n?/g, '\n').trim();
if (!raw) { showToast('الصق نص الأسئلة أولاً'); return; }
const blocks = raw.split(/\n\s*\n+/);
let added = 0;
blocks.forEach(block => {
const lines = block.split('\n').map(l => l.trim()).filter(Boolean);
if (lines.length < 3) return;
let qLines = [];
let options = [];
let correctIdx = 0;
let explanation = '';
let image = '';
let imageCaption = '';
let difficulty = '';
lines.forEach(line => {
const ansMatch = line.match(/^(?:answer|ans|correct|الإجابة)\s*[:\-]\s*([A-Ea-e])/i);
const expMatch = line.match(/^(?:explanation|exp|شرح|توضيح)\s*[:\-]\s*(.+)/i);
const diffMatch = line.match(/^(?:difficulty|level|tier|المستوى|الصعوبة)\s*[:\-]\s*(.+)/i);
const imgMatch = line.match(/^(?:image|img|imageurl|photo|figure|صورة)\s*[:\-]\s*(.+)/i);
const capMatch = line.match(/^(?:caption|imagecaption|وصف\s*الصورة)\s*[:\-]\s*(.+)/i);
const optMatch = line.match(/^(\*?)\s*([A-Ea-e])[\)\.\:\-]\s*(.+)$/);
if (ansMatch) correctIdx = LETTERS.indexOf(ansMatch[1].toUpperCase());
else if (expMatch) explanation = expMatch[1].trim();
else if (diffMatch) difficulty = normalizeDifficultyValue(diffMatch[1].trim());
else if (imgMatch) image = sanitizeQuizImageRef(imgMatch[1].trim());
else if (capMatch) imageCaption = capMatch[1].trim();
else if (optMatch) {
if (optMatch[1] === '*') correctIdx = options.length;
options.push(optMatch[3].trim());
} else if (options.length === 0) {
qLines.push(line.replace(/^\d+[\)\.\-]\s*/, ''));
}
});
if (qLines.length && options.length >= 2) {
if (correctIdx < 0 || correctIdx >= options.length) correctIdx = 0;
const qObj = { question: qLines.join(' '), options, answer: correctIdx, explanation };
if (difficulty) qObj.difficulty = difficulty;
if (image) qObj.image = image;
if (imageCaption) qObj.imageCaption = imageCaption;
draftQuestions.push(qObj);
added++;
}
});
if (!added) { showToast('لم يتم التعرف على صيغة الأسئلة'); return; }
closeModal('bulkQuizModal');
renderDraftQuestions();
showToast(`تم استيراد ${added} سؤال بنجاح`);
}
async function saveQuizLocally() {
if (guardTouchLock()) return;
if (!draftQuestions.length) { showToast('أضف سؤالاً واحداً على الأقل أولاً'); return; }
const title = document.getElementById('qbQuizTitle').value.trim() || `${isEnglishUI() ? 'Quiz' : 'اختبار'} ${new Date().toLocaleDateString(getUiLocale())}`;
await dbAddItem({
id: 'quiz-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6),
vaultId: currentVaultId,
subject: currentSubject,
kind: 'quizzes',
title,
tag: 'اختبار شخصي',
questions: [...draftQuestions],
isGitHub: false,
isLink: false,
createdAt: Date.now()
});
clearQuizDraft();
await refreshLocalData();
showToast('تم حفظ الاختبار في القائمة بنجاح');
}
function triggerJsonDownload(title, questions) {
const cleanQuestions = (questions || []).map(q => {
const out = { question: q.question, options: q.options, answer: q.answer, explanation: q.explanation || '' };
if (q.difficulty) out.difficulty = q.difficulty;
if (q.image) out.image = q.image;
if (q.imageCaption) out.imageCaption = q.imageCaption;
return out;
});
const payload = { title, questions: cleanQuestions };
const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
const url = URL.createObjectURL(blob);
const safeName = title.replace(/[^\w\u0600-\u06FF\s-]/g, '').trim() || 'lumina-quiz';
const a = document.createElement('a');
a.href = url;
a.download = safeName + '.json';
document.body.appendChild(a);
a.click();
document.body.removeChild(a);
setTimeout(() => { try { URL.revokeObjectURL(url); } catch (e) {} }, 60000);
}
function exportQuizJsonFile() {
if (!draftQuestions.length) { showToast('أضف سؤالاً واحداً على الأقل أولاً'); return; }
const title = document.getElementById('qbQuizTitle').value.trim() || 'Lumina Quiz';
triggerJsonDownload(title, draftQuestions);
showToast('تم تنزيل ملف الاختبار (.json) — ارفعه في مجلد المادة على GitHub');
}
function exportSavedLocalQuiz(id) {
const item = allItemsById.get(id);
if (!item || !item.questions) return;
triggerJsonDownload(item.title, item.questions);
showToast('تم تصدير ملف (.json) جاهز للرفع على GitHub');
}
function recordMistakeInBank(subjectId, qObj) {
if (!subjectId || !qObj) return;
if (!mistakeBankMap[subjectId]) mistakeBankMap[subjectId] = [];
const exists = mistakeBankMap[subjectId].some(m => m.question === qObj.question);
if (!exists) {
const entry = {
question: qObj.question,
options: qObj.options,
answer: qObj.answer,
explanation: qObj.explanation || ''
};
if (qObj.image) entry.image = qObj.image;
if (qObj.imageCaption) entry.imageCaption = qObj.imageCaption;
if (qObj._imgCtx) entry._imgCtx = qObj._imgCtx;
mistakeBankMap[subjectId].push(entry);
saveMistakeBankState();
}
}
function startMistakeBankQuiz() {
const pool = mistakeBankMap[currentSubject] || [];
if (!pool.length) { showToast('صندوق الأخطاء فارغ حالياً — أحسنت!'); return; }
const sub = SUBJECTS_BY_ID[currentSubject];
const mbTitle = isEnglishUI() ? `Mistake Bank — ${sub ? sub.name : ''}` : `صندوق الأخطاء الدائم — ${sub ? sub.name : ''}`;
openQuizSetupModal('mistakes-' + currentSubject, mbTitle, pool, false);
}
function clearSubjectMistakeBank() {
if (guardTouchLock()) return;
if (!luminaConfirm('هل تريد مسح سجل الأسئلة الخاطئة لهذه المادة؟')) return;
mistakeBankMap[currentSubject] = [];
saveMistakeBankState();
renderSubjectView();
showToast('تم مسح صندوق الأخطاء');
}
function prepareWorkingQuestions(questionsList) {
const working = (questionsList || []).map(q => {
const opts = [...(q.options || [])];
const baseMeta = {};
if (q.image) baseMeta.image = q.image;
if (q.imageCaption) baseMeta.imageCaption = q.imageCaption;
if (q._imgCtx) baseMeta._imgCtx = q._imgCtx;
if (!quizShuffleOptions) {
return { question: q.question, options: opts, answer: q.answer, explanation: q.explanation || '', ...baseMeta };
}
const indexed = opts.map((text, idx) => ({ text, isCorrect: idx === q.answer }));
for (let i = indexed.length - 1; i > 0; i--) {
const j = Math.floor(Math.random() * (i + 1));
[indexed[i], indexed[j]] = [indexed[j], indexed[i]];
}
return {
question: q.question,
options: indexed.map(x => x.text),
answer: indexed.findIndex(x => x.isCorrect),
explanation: q.explanation || '',
...baseMeta
};
});
if (quizShuffleQuestions) {
for (let i = working.length - 1; i > 0; i--) {
const j = Math.floor(Math.random() * (i + 1));
[working[i], working[j]] = [working[j], working[i]];
}
}
return working;
}
const QUIZ_DIFF_ORDER = ['easy', 'medium', 'hard', 'higher'];
function normalizeDifficultyValue(raw) {
if (raw === undefined || raw === null) return '';
const s = normalizeArabicText(String(raw)).trim().toLowerCase().replace(/[_\-]+/g, ' ').replace(/\s+/g, ' ');
if (!s) return '';
if (s === 'easy' || s === 'simple' || s === 'basic' || s === 'beginner' || s === 'low' || s === '1' || s === 'سهل' || s === 'سهلة' || s === 'بسيط' || s === 'بسيطة' || s === 'مباشر' || s === 'مباشرة') return 'easy';
if (s === 'medium' || s === 'moderate' || s === 'intermediate' || s === 'mid' || s === 'normal' || s === 'average' || s === '2' || s === 'متوسط' || s === 'متوسطة' || s === 'عادي' || s === 'عادية') return 'medium';
if (s === 'hard' || s === 'difficult' || s === 'challenging' || s === 'tough' || s === 'complex' || s === '3' || s === 'صعب' || s === 'صعبة' || s === 'متقدم' || s === 'متقدمة') return 'hard';
if (s === 'higher' || s === 'higher order' || s === 'higherorder' || s === 'high order' || s === 'high' || s === 'hot' || s === 'hots' || s === 'critical' || s === 'critical thinking' || s === 'clinical' || s === 'application' || s === 'analysis' || s === 'synthesis' || s === 'advanced' || s === 'expert' || s === '4' || s.includes('قدرات') || s.includes('مهارات عليا') || s.includes('تفكير عليا') || s.includes('تفكير ناقد') || s.includes('higher order')) return 'higher';
return '';
}
function getDifficultyLabel(key) {
const isEn = isEnglishUI();
if (key === 'easy') return isEn ? 'Easy' : 'سهل';
if (key === 'medium') return isEn ? 'Medium' : 'متوسط';
if (key === 'hard') return isEn ? 'Hard' : 'صعب';
if (key === 'higher') return isEn ? 'Higher-Order' : 'قدرات عليا';
return isEn ? 'All' : 'الكل';
}
function countQuizDifficulties(questions) {
const counts = { total: 0, easy: 0, medium: 0, hard: 0, higher: 0, tagged: 0 };
if (!Array.isArray(questions)) return counts;
counts.total = questions.length;
questions.forEach(q => {
const d = normalizeDifficultyValue(q && q.difficulty);
if (d && counts[d] !== undefined) {
counts[d]++;
counts.tagged++;
}
});
return counts;
}
function getNormalizedMegaDiffList(subjectId, quizId) {
const raw = megaPerQuizDiffBySubject[subjectId] && megaPerQuizDiffBySubject[subjectId][quizId];
if (!Array.isArray(raw) || !raw.length) return [];
const clean = QUIZ_DIFF_ORDER.filter(d => raw.includes(d));
return clean.length === QUIZ_DIFF_ORDER.length ? [] : clean;
}
function getFilteredQuestionsForMega(qItem, diffList) {
const qs = Array.isArray(qItem && qItem.questions) ? qItem.questions : [];
if (!diffList || !diffList.length) return qs;
const allowed = new Set(diffList);
return qs.filter(q => allowed.has(normalizeDifficultyValue(q && q.difficulty)));
}
function normalizeQuizData(raw, srcCtx = null) {
let list = [];
if (Array.isArray(raw)) list = raw;
else if (raw && typeof raw === 'object') {
list = raw.questions || raw.exam || raw.mcqs || raw.items || raw.quiz || [];
}
if (!Array.isArray(list)) return [];
const letters = ['A', 'B', 'C', 'D', 'E', 'F'];
return list.map(q => {
if (!q || typeof q !== 'object') return null;
const qText = q.question || q.q || q.text || q.prompt || '';
let opts = q.options || q.choices || q.answers || [];
if (opts && !Array.isArray(opts) && typeof opts === 'object') {
opts = Object.values(opts);
}
let ans = q.answer !== undefined ? q.answer : (q.correct !== undefined ? q.correct : (q.correct_answer !== undefined ? q.correct_answer : q.correctIndex));
if (typeof ans === 'string') {
const trimmed = ans.trim();
const letterIdx = letters.indexOf(trimmed.toUpperCase());
if (letterIdx !== -1 && letterIdx < opts.length) ans = letterIdx;
else if (/^\d+$/.test(trimmed)) ans = parseInt(trimmed, 10);
else {
const matchIdx = opts.findIndex(o => String(o).trim().toLowerCase() === trimmed.toLowerCase());
ans = matchIdx !== -1 ? matchIdx : 0;
}
}
if (typeof ans !== 'number' || ans < 0 || ans >= opts.length) ans = 0;
const exp = q.explanation || q.exp || q.rationale || q.reason || '';
const rawImg = q.image || q.img || q.imageUrl || q.image_url || q.photo || q.figure || '';
const cleanImg = sanitizeQuizImageRef(String(rawImg || ''));
const imgCaption = String(q.imageCaption || q.image_caption || q.caption || '').trim();
if (!qText || !Array.isArray(opts) || opts.length < 2) return null;
const rawDiff = q.difficulty !== undefined ? q.difficulty : (q.level !== undefined ? q.level : (q.tier !== undefined ? q.tier : (q.bloom !== undefined ? q.bloom : '')));
const normDiff = normalizeDifficultyValue(rawDiff);
const normalized = { question: String(qText), options: opts.map(String), answer: ans, explanation: String(exp) };
if (normDiff) normalized.difficulty = normDiff;
if (cleanImg) normalized.image = cleanImg;
if (imgCaption) normalized.imageCaption = imgCaption;
const effectiveCtx = srcCtx || q._imgCtx || null;
if (effectiveCtx && typeof effectiveCtx === 'object') {
normalized._imgCtx = { subject: String(effectiveCtx.subject || ''), ghPath: String(effectiveCtx.ghPath || '') };
}
return normalized;
}).filter(Boolean);
}
async function loadQuizQuestions(item) {
const ctx = { subject: item.subject || currentSubject || '', ghPath: item.ghPath || '' };
if (item.questions && Array.isArray(item.questions) && item.questions.length) {
item.questions = normalizeQuizData(item.questions, ctx);
return item.questions;
}
const offlineEntry = await dbGetOfflineItem(item.id);
if (offlineEntry && offlineEntry.questions) {
item.questions = normalizeQuizData(offlineEntry.questions, ctx);
return item.questions;
}
if (item.isGitHub) {
const bytes = await loadItemBytesFast(item);
const data = parseLenientJson(new TextDecoder('utf-8').decode(bytes));
item.questions = normalizeQuizData(data, ctx);
return item.questions;
}
return [];
}
async function startQuiz(id, skipSetup = false) {
if (isStartingQuiz) return;
const item = allItemsById.get(id);
if (!item) return;
isStartingQuiz = true;
showToast('جاري تحميل أسئلة الاختبار...');
let questions = [];
try {
questions = await loadQuizQuestions(item);
} catch (e) {
isStartingQuiz = false;
showToast('تعذر تحميل ملف الاختبار');
return;
}
isStartingQuiz = false;
if (!Array.isArray(questions) || !questions.length) {
showToast('ملف الاختبار فارغ أو غير صالح');
return;
}
if (splitViewActive) {
destroySplitPanes();
splitViewActive = false;
const splitBox = document.getElementById('splitStudyContainer');
const regBox = document.getElementById('regularSubjectContent');
const splitBtn = document.getElementById('btnSplitView');
if (splitBox) splitBox.classList.add('hidden');
if (regBox) regBox.classList.remove('hidden');
if (splitBtn) splitBtn.classList.remove('btn-primary');
}
if (activeQuiz && activeQuiz.id !== item.id && !closeQuizRunner()) return;
if (currentSubject !== item.subject || document.getElementById('subjectView').classList.contains('hidden')) {
currentSubject = item.subject;
currentTab = 'quizzes';
currentCategory = isLabItem(item) ? 'labs' : 'lectures';
document.getElementById('homeView').classList.add('hidden');
document.getElementById('searchView').classList.add('hidden');
document.getElementById('searchResults').innerHTML = '';
document.getElementById('subjectView').classList.remove('hidden');
document.getElementById('globalSearch').value = '';
setBottomNavActive(currentSubject);
renderSubjectView();
} else if (currentTab !== 'quizzes') {
switchTab('quizzes');
}
if (skipSetup) launchQuizSession(item.id, item.title, questions);
else openQuizSetupModal(item.id, item.title, questions, false);
}
function ensureMegaSelectionInitialized(subjectId) {
const subQuizzes = allItems.filter(i => i.subject === subjectId && i.kind === 'quizzes');
if (!megaSelectedIdsBySubject[subjectId]) megaSelectedIdsBySubject[subjectId] = {};
if (!megaPerQuizCountsBySubject[subjectId]) megaPerQuizCountsBySubject[subjectId] = {};
if (!megaPerQuizDiffBySubject[subjectId]) megaPerQuizDiffBySubject[subjectId] = {};
subQuizzes.forEach(q => {
if (megaSelectedIdsBySubject[subjectId][q.id] === undefined) {
const isLab = isLabItem(q);
megaSelectedIdsBySubject[subjectId][q.id] = !isLab;
}
});
return subQuizzes;
}
let megaCountsPreloading = {};
async function preloadMegaQuestionCounts(subjectId) {
if (!subjectId || megaCountsPreloading[subjectId]) return;
const pending = allItems.filter(i => i.subject === subjectId && i.kind === 'quizzes' && !(Array.isArray(i.questions) && i.questions.length));
if (!pending.length) return;
megaCountsPreloading[subjectId] = true;
try {
const CONCURRENCY = 4;
for (let i = 0; i < pending.length; i += CONCURRENCY) {
const chunk = pending.slice(i, i + CONCURRENCY);
await Promise.allSettled(chunk.map(qItem => loadQuizQuestions(qItem)));
if (currentSubject === subjectId) {
chunk.forEach(qItem => { updateMegaLectureCardDynamicUI(qItem); });
updateMegaSelectionSummary();
}
}
} finally {
megaCountsPreloading[subjectId] = false;
}
}
function toggleMegaSourceSelector() {
const box = document.getElementById('megaSourceSelectorBox');
if (!box) return;
box.classList.toggle('hidden');
if (!box.classList.contains('hidden')) {
renderMegaSourceSelector();
preloadMegaQuestionCounts(currentSubject);
}
}
function setMegaQuickCount(n) {
const inp = document.getElementById('megaCustomCountInput');
if (inp) inp.value = String(n);
onMegaCountInputChange();
}
function onMegaCountInputChange() {
const inp = document.getElementById('megaCustomCountInput');
const val = parseInt(inp ? inp.value : '15', 10) || 0;
document.querySelectorAll('#megaQuickCounts .mega-qcount-pill').forEach(btn => {
const target = parseInt(btn.dataset.qcnt, 10);
btn.classList.toggle('active', target === val);
});
updateMegaSelectionSummary();
}
function filterMegaLectureList(query) {
megaLectureSearchQuery = normalizeArabicText(String(query || '')).trim().toLowerCase();
const cards = document.querySelectorAll('#megaSourceChecklists .mega-lec-card');
cards.forEach(card => {
const title = (card.dataset.searchTitle || '').toLowerCase();
const visible = !megaLectureSearchQuery || title.includes(megaLectureSearchQuery);
card.classList.toggle('hidden', !visible);
});
}
function getQuizQuestionCountLabel(q, diffList) {
if (Array.isArray(q.questions) && q.questions.length) {
if (Array.isArray(diffList) && diffList.length) {
const matchCount = getFilteredQuestionsForMega(q, diffList).length;
return `${matchCount} / ${q.questions.length} سؤال`;
}
return `${q.questions.length} سؤال`;
}
return 'JSON';
}
function buildMegaDiffRowHtml(q, diffList) {
const loaded = Array.isArray(q.questions) && q.questions.length > 0;
const counts = loaded ? countQuizDifficulties(q.questions) : null;
const isAllActive = !diffList.length;
const pills = [
`<button type="button" class="diff-pill is-all ${isAllActive ? 'active' : ''}" onclick="toggleMegaSourceDiff('${q.id}', 'all')"><span>الكل</span>${loaded ? `<span class="diff-cnt">(${counts.total})</span>` : ''}</button>`
];
QUIZ_DIFF_ORDER.forEach(dKey => {
const active = diffList.includes(dKey);
const cnt = counts ? counts[dKey] : null;
const emptyCls = (loaded && cnt === 0) ? 'is-empty' : '';
pills.push(`<button type="button" class="diff-pill is-${dKey} ${active ? 'active' : ''} ${emptyCls}" onclick="toggleMegaSourceDiff('${q.id}', '${dKey}')"><span>${escapeHtml(getDifficultyLabel(dKey))}</span>${loaded ? `<span class="diff-cnt">(${cnt})</span>` : ''}</button>`);
});
const untaggedHtml = (loaded && counts.tagged === 0) ? `<span class="mega-untagged-note">غير مصنّف</span>` : '';
return `<span class="mega-diff-lbl">نوع الأسئلة:</span>${pills.join('')}${untaggedHtml}`;
}
function updateMegaLectureCardDynamicUI(qItem) {
if (!qItem || !currentSubject) return;
const diffList = getNormalizedMegaDiffList(currentSubject, qItem.id);
const badge = document.getElementById('megaBadge-' + qItem.id);
if (badge) badge.textContent = getQuizQuestionCountLabel(qItem, diffList);
const diffRow = document.getElementById('megaDiffRow-' + qItem.id);
if (diffRow) diffRow.innerHTML = buildMegaDiffRowHtml(qItem, diffList);
const qInp = document.getElementById('megaQuota-' + qItem.id);
const qWrap = document.getElementById('megaQuotaWrap-' + qItem.id);
const filteredAvail = getFilteredQuestionsForMega(qItem, diffList).length;
if (qInp && Array.isArray(qItem.questions) && qItem.questions.length) {
qInp.max = String(Math.max(1, filteredAvail));
const curVal = parseInt(qInp.value, 10) || 0;
if (qWrap) qWrap.classList.toggle('is-over', curVal > filteredAvail);
}
const row = document.getElementById('megaRow-' + qItem.id);
const checked = (megaSelectedIdsBySubject[currentSubject] || {})[qItem.id] !== false;
const quotaNum = parseInt((megaPerQuizCountsBySubject[currentSubject] || {})[qItem.id], 10) || 0;
if (row) {
row.classList.toggle('is-unchecked', !checked);
row.classList.toggle('has-custom', checked && (quotaNum > 0 || diffList.length > 0));
}
}
function updateMegaSelectionSummary() {
if (!currentSubject) return;
const subQuizzes = ensureMegaSelectionInitialized(currentSubject);
const selMap = megaSelectedIdsBySubject[currentSubject] || {};
const quotaMap = megaPerQuizCountsBySubject[currentSubject] || {};
const chosen = subQuizzes.filter(q => selMap[q.id] !== false);
let customLectures = 0;
let customSum = 0;
let autoLectures = 0;
let diffFilteredLectures = 0;
chosen.forEach(q => {
const qVal = parseInt(quotaMap[q.id], 10) || 0;
if (qVal > 0) {
customLectures++;
customSum += qVal;
} else {
autoLectures++;
}
if (getNormalizedMegaDiffList(currentSubject, q.id).length > 0) {
diffFilteredLectures++;
}
});
const toggleBtn = document.getElementById('btnToggleMegaSelector');
if (toggleBtn) {
toggleBtn.textContent = subQuizzes.length ? `تحديد المحاضرات (${chosen.length}/${subQuizzes.length})` : 'تحديد المحاضرات';
}
const summaryEl = document.getElementById('megaSelectionSummary');
const hintEl = document.getElementById('megaCountHint');
const totalInp = document.getElementById('megaCustomCountInput');
const globalTarget = Math.max(1, parseInt(totalInp ? totalInp.value : '15', 10) || 15);
document.querySelectorAll('#megaQuickCounts .mega-qcount-pill').forEach(btn => {
const target = parseInt(btn.dataset.qcnt, 10);
btn.classList.toggle('active', target === globalTarget);
});
const diffNote = diffFilteredLectures > 0 ? ` • تصفية صعوبة مفعّلة في ${diffFilteredLectures} محاضرة` : '';
if (summaryEl) {
if (!subQuizzes.length) {
summaryEl.classList.add('hidden');
} else {
summaryEl.classList.remove('hidden');
if (!chosen.length) {
summaryEl.textContent = 'لم يتم تحديد أي محاضرة حالياً — اختر محاضرة واحدة على الأقل.';
} else if (customLectures === 0) {
summaryEl.textContent = `محدد: ${chosen.length} محاضرة${diffNote} • السحب عشوائي تلقائي (أو حدّد العدد والمستوى لكل محاضرة بالأسفل).`;
} else if (autoLectures === 0) {
summaryEl.textContent = `محدد: ${chosen.length} محاضرة${diffNote} • مجموع الأسئلة المخصصة: ${customSum} سؤال.`;
} else {
const extraNeed = Math.max(0, globalTarget - customSum);
summaryEl.textContent = `محدد: ${chosen.length} محاضرة${diffNote} • مخصص: ${customSum} سؤال من ${customLectures} محاضرة + ${extraNeed > 0 ? `${extraNeed} سؤال عشوائي` : 'تلقائي'} من الباقي (${autoLectures}).`;
}
}
}
if (hintEl) {
if (customLectures > 0 && autoLectures === 0) {
hintEl.textContent = `مفعّل: تحديد عدد لكل محاضرة (المجموع: ${customSum} سؤال)${diffNote}`;
} else if (customLectures > 0) {
hintEl.textContent = `مخصص ${customSum} سؤال + إكمال عشوائي من باقي المحاضرات المحددة${diffNote}`;
} else if (diffFilteredLectures > 0) {
hintEl.textContent = `تصفية مستوى الصعوبة مفعّلة على ${diffFilteredLectures} محاضرة — اضغط بدء Mega Exam`;
} else {
hintEl.textContent = 'كم سؤال بدك يطلعلك من الامتحانات المحددة';
}
}
}
function renderMegaSourceSelector() {
if (!currentSubject) return;
const container = document.getElementById('megaSourceChecklists');
if (!container) return;
const quizScopeKey = getOrderScopeKey(currentSubject, 'quizzes', currentCategory);
const subQuizzes = sortItemsSmartly(ensureMegaSelectionInitialized(currentSubject), null, quizScopeKey);
if (!subQuizzes.length) {
container.innerHTML = `<div style="font-size:12px;color:var(--text-muted);padding:8px 4px;">لا توجد ملفات اختبارات في هذه المادة بعد.</div>`;
renderMegaPresetsBar();
updateMegaSelectionSummary();
return;
}
const selMap = megaSelectedIdsBySubject[currentSubject] || {};
const quotaMap = megaPerQuizCountsBySubject[currentSubject] || {};
const searchInp = document.getElementById('megaLectureSearchInput');
if (searchInp && searchInp.value !== megaLectureSearchQuery) {
searchInp.value = megaLectureSearchQuery;
}
container.innerHTML = subQuizzes.map(q => {
const checked = selMap[q.id] !== false;
const diffList = getNormalizedMegaDiffList(currentSubject, q.id);
const badgeText = getQuizQuestionCountLabel(q, diffList);
const quotaNum = parseInt(quotaMap[q.id], 10) || 0;
const quotaVal = quotaNum > 0 ? String(quotaNum) : '';
const loaded = Array.isArray(q.questions) && q.questions.length > 0;
const availCount = loaded ? Math.max(1, getFilteredQuestionsForMega(q, diffList).length) : 500;
const isOver = loaded && quotaNum > 0 && quotaNum > getFilteredQuestionsForMega(q, diffList).length;
const hasCustom = checked && (quotaNum > 0 || diffList.length > 0);
const searchKey = normalizeArabicText(q.title || '').toLowerCase();
const hiddenCls = (megaLectureSearchQuery && !searchKey.includes(megaLectureSearchQuery)) ? 'hidden' : '';
return `
          <div class="mega-lec-card ${checked ? '' : 'is-unchecked'} ${hasCustom ? 'has-custom' : ''} ${hiddenCls}" id="megaRow-${q.id}" data-search-title="${escapeAttr(searchKey)}">
            <div class="mega-lec-top">
              <label class="mega-lec-title-wrap" title="${escapeAttr(q.title)}">
                <input type="checkbox" id="megaChk-${q.id}" ${checked ? 'checked' : ''} onchange="toggleMegaSourceItem('${q.id}', this.checked)" style="width:17px;height:17px;accent-color:var(--primary);flex-shrink:0;" />
                <span class="mega-lec-title">${escapeHtml(q.title)}</span>
              </label>
              <div class="mega-lec-meta">
                <span class="mega-check-qbadge" id="megaBadge-${q.id}">${escapeHtml(badgeText)}</span>
                <div class="mega-quota-wrap ${isOver ? 'is-over' : ''}" id="megaQuotaWrap-${q.id}" title="كم سؤال تريد من هذه المحاضرة (اتركه فارغاً للتلقائي)">
                  <input type="number" class="mega-quota-input" id="megaQuota-${q.id}" min="0" max="${availCount}" value="${escapeAttr(quotaVal)}" placeholder="تلقائي" aria-label="عدد الأسئلة من ${escapeAttr(q.title)}" oninput="setMegaSourceQuota('${q.id}', this.value)" />
                  <span class="mega-quota-unit">سؤال</span>
                </div>
              </div>
            </div>
            <div class="mega-diff-row" id="megaDiffRow-${q.id}">
              ${buildMegaDiffRowHtml(q, diffList)}
            </div>
          </div>
        `;
}).join('');
renderMegaPresetsBar();
updateMegaSelectionSummary();
}
function toggleMegaSourceDiff(quizId, diffKey) {
if (!currentSubject) return;
ensureMegaSelectionInitialized(currentSubject);
const diffMap = megaPerQuizDiffBySubject[currentSubject];
if (diffKey === 'all') {
delete diffMap[quizId];
} else if (QUIZ_DIFF_ORDER.includes(diffKey)) {
const cur = getNormalizedMegaDiffList(currentSubject, quizId);
const idx = cur.indexOf(diffKey);
if (idx >= 0) cur.splice(idx, 1);
else cur.push(diffKey);
const ordered = QUIZ_DIFF_ORDER.filter(d => cur.includes(d));
if (!ordered.length || ordered.length === QUIZ_DIFF_ORDER.length) delete diffMap[quizId];
else diffMap[quizId] = ordered;
if (megaSelectedIdsBySubject[currentSubject][quizId] === false) {
megaSelectedIdsBySubject[currentSubject][quizId] = true;
const chk = document.getElementById('megaChk-' + quizId);
if (chk) chk.checked = true;
}
}
const item = allItemsById.get(quizId);
if (item) updateMegaLectureCardDynamicUI(item);
updateMegaSelectionSummary();
}
function applyBulkMegaDifficulty(diffKey) {
if (!currentSubject) return;
const subQuizzes = ensureMegaSelectionInitialized(currentSubject);
const selMap = megaSelectedIdsBySubject[currentSubject] || {};
const diffMap = megaPerQuizDiffBySubject[currentSubject];
const chosen = subQuizzes.filter(q => selMap[q.id] !== false);
if (!chosen.length) {
showToast('حدّد محاضرة واحدة على الأقل أولاً');
return;
}
chosen.forEach(q => {
if (diffKey === 'all') delete diffMap[q.id];
else if (QUIZ_DIFF_ORDER.includes(diffKey)) diffMap[q.id] = [diffKey];
});
chosen.forEach(q => updateMegaLectureCardDynamicUI(q));
updateMegaSelectionSummary();
showToast(diffKey === 'all' ? 'تم ضبط كل المحاضرات المحددة على: الكل' : `تم ضبط المحاضرات المحددة على مستوى: ${getDifficultyLabel(diffKey)}`);
}
function renderMegaPresetsBar() {
const bar = document.getElementById('megaPresetsBar');
if (!bar || !currentSubject) return;
const presets = Array.isArray(megaPresetsMap[currentSubject]) ? megaPresetsMap[currentSubject] : [];
if (!presets.length) {
bar.classList.add('hidden');
bar.innerHTML = '';
return;
}
bar.classList.remove('hidden');
bar.innerHTML = `<span style="font-size:11px;font-weight:800;color:var(--text-muted);">المفضلات المحفوظة:</span>` + presets.map(p => `
        <div class="mega-preset-chip" onclick="applyMegaPreset('${p.id}')" title="تطبيق هذه المجموعة فوراً">
          <span>★ ${escapeHtml(p.name)}</span>
          <span style="font-size:10px;color:var(--primary);font-variant-numeric:tabular-nums;">(${p.selectedIds.length})</span>
          <button type="button" class="mega-preset-del" onclick="deleteMegaPreset('${p.id}', event)" title="حذف المفضلة">✕</button>
        </div>
      `).join('');
}
function toggleMegaPresetSaveRow(forceShow) {
if (guardTouchLock()) return;
const row = document.getElementById('megaPresetSaveRow');
const inp = document.getElementById('megaPresetNameInput');
if (!row) return;
const shouldShow = typeof forceShow === 'boolean' ? forceShow : row.classList.contains('hidden');
row.classList.toggle('hidden', !shouldShow);
if (shouldShow && inp) {
inp.value = '';
inp.focus();
}
}
function saveCurrentMegaPreset() {
if (guardTouchLock()) return;
if (!currentSubject) return;
const inp = document.getElementById('megaPresetNameInput');
const name = (inp ? inp.value : '').trim();
if (!name) {
showToast('اكتب اسماً للمجموعة المفضلة أولاً');
return;
}
const subQuizzes = ensureMegaSelectionInitialized(currentSubject);
const selMap = megaSelectedIdsBySubject[currentSubject] || {};
const quotaMap = megaPerQuizCountsBySubject[currentSubject] || {};
const selectedIds = subQuizzes.filter(q => selMap[q.id] !== false).map(q => q.id);
if (!selectedIds.length) {
showToast('حدّد محاضرة واحدة على الأقل قبل الحفظ');
return;
}
const countInp = document.getElementById('megaCustomCountInput');
const totalCount = Math.max(1, Math.min(500, parseInt(countInp ? countInp.value : '15', 10) || 15));
const cleanQuotas = {};
const cleanDiffs = {};
selectedIds.forEach(id => {
const qv = parseInt(quotaMap[id], 10);
if (!isNaN(qv) && qv > 0) cleanQuotas[id] = Math.min(500, qv);
const dl = getNormalizedMegaDiffList(currentSubject, id);
if (dl.length) cleanDiffs[id] = dl;
});
if (!Array.isArray(megaPresetsMap[currentSubject])) megaPresetsMap[currentSubject] = [];
const existingIdx = megaPresetsMap[currentSubject].findIndex(p => p.name === name);
const entry = {
id: existingIdx >= 0 ? megaPresetsMap[currentSubject][existingIdx].id : ('mp-' + Date.now() + '-' + Math.random().toString(36).slice(2, 5)),
name: name.slice(0, 60),
totalCount,
selectedIds,
quotas: cleanQuotas,
diffs: cleanDiffs
};
if (existingIdx >= 0) megaPresetsMap[currentSubject][existingIdx] = entry;
else megaPresetsMap[currentSubject].push(entry);
saveMegaPresetsState();
toggleMegaPresetSaveRow(false);
renderMegaPresetsBar();
showToast(`تم حفظ المفضلة "${entry.name}" بنجاح ★`);
}
function applyMegaPreset(presetId) {
if (!currentSubject) return;
const presets = Array.isArray(megaPresetsMap[currentSubject]) ? megaPresetsMap[currentSubject] : [];
const preset = presets.find(p => p.id === presetId);
if (!preset) return;
const subQuizzes = ensureMegaSelectionInitialized(currentSubject);
const chosenSet = new Set(preset.selectedIds || []);
subQuizzes.forEach(q => {
megaSelectedIdsBySubject[currentSubject][q.id] = chosenSet.has(q.id);
});
megaPerQuizCountsBySubject[currentSubject] = {};
const qMap = sanitizePlainObject(preset.quotas);
Object.keys(qMap).forEach(k => {
const n = parseInt(qMap[k], 10);
if (!isNaN(n) && n > 0 && chosenSet.has(k)) megaPerQuizCountsBySubject[currentSubject][k] = n;
});
megaPerQuizDiffBySubject[currentSubject] = {};
const dMap = sanitizePlainObject(preset.diffs);
Object.keys(dMap).forEach(k => {
if (Array.isArray(dMap[k]) && chosenSet.has(k)) {
const clean = QUIZ_DIFF_ORDER.filter(d => dMap[k].includes(d));
if (clean.length && clean.length < QUIZ_DIFF_ORDER.length) megaPerQuizDiffBySubject[currentSubject][k] = clean;
}
});
const countInp = document.getElementById('megaCustomCountInput');
if (countInp && preset.totalCount) countInp.value = String(preset.totalCount);
renderMegaSourceSelector();
showToast(`تم تطبيق مفضلة "${preset.name}" — اضغط «بدء Mega Exam» للانطلاق`);
}
function deleteMegaPreset(presetId, event) {
if (event) event.stopPropagation();
if (guardTouchLock()) return;
if (!currentSubject || !Array.isArray(megaPresetsMap[currentSubject])) return;
megaPresetsMap[currentSubject] = megaPresetsMap[currentSubject].filter(p => p.id !== presetId);
saveMegaPresetsState();
renderMegaPresetsBar();
showToast('تم حذف المجموعة المفضلة');
}
function toggleMegaSourceItem(quizId, isChecked) {
if (!currentSubject) return;
ensureMegaSelectionInitialized(currentSubject);
megaSelectedIdsBySubject[currentSubject][quizId] = !!isChecked;
const item = allItemsById.get(quizId);
if (item) updateMegaLectureCardDynamicUI(item);
updateMegaSelectionSummary();
}
function setMegaSourceQuota(quizId, rawVal) {
if (!currentSubject) return;
ensureMegaSelectionInitialized(currentSubject);
const quotaMap = megaPerQuizCountsBySubject[currentSubject];
const parsed = parseInt(rawVal, 10);
if (isNaN(parsed) || parsed <= 0) {
delete quotaMap[quizId];
} else {
const clamped = Math.min(500, parsed);
quotaMap[quizId] = clamped;
if (megaSelectedIdsBySubject[currentSubject][quizId] === false) {
megaSelectedIdsBySubject[currentSubject][quizId] = true;
const chk = document.getElementById('megaChk-' + quizId);
if (chk) chk.checked = true;
}
}
const item = allItemsById.get(quizId);
if (item) updateMegaLectureCardDynamicUI(item);
updateMegaSelectionSummary();
}
function clearAllMegaQuotas() {
if (!currentSubject) return;
ensureMegaSelectionInitialized(currentSubject);
megaPerQuizCountsBySubject[currentSubject] = {};
megaPerQuizDiffBySubject[currentSubject] = {};
renderMegaSourceSelector();
showToast('تم مسح الأعداد ومستويات الصعوبة المخصصة');
}
function setAllMegaSources(selectAll) {
if (!currentSubject) return;
const subQuizzes = ensureMegaSelectionInitialized(currentSubject);
subQuizzes.forEach(q => { megaSelectedIdsBySubject[currentSubject][q.id] = !!selectAll; });
renderMegaSourceSelector();
showToast(selectAll ? 'تم تحديد جميع ملفات الاختبارات' : 'تم إلغاء تحديد الكل');
}
function startCustomMegaQuiz() {
const inp = document.getElementById('megaCustomCountInput');
const rawVal = inp ? parseInt(inp.value, 10) : 15;
const count = (!isNaN(rawVal) && rawVal > 0) ? Math.min(500, rawVal) : 15;
if (inp) inp.value = String(count);
startMegaQuiz(count);
}
function shuffleArrayCopy(arr) {
const copy = [...(arr || [])];
for (let i = copy.length - 1; i > 0; i--) {
const j = Math.floor(Math.random() * (i + 1));
[copy[i], copy[j]] = [copy[j], copy[i]];
}
return copy;
}
async function startMegaQuiz(limit) {
if (isStartingQuiz) return;
const subQuizzes = ensureMegaSelectionInitialized(currentSubject);
if (!subQuizzes.length) {
showToast('لا توجد اختبارات في هذه المادة بعد لإنشاء بنك شامل');
return;
}
const selMap = megaSelectedIdsBySubject[currentSubject] || {};
const quotaMap = megaPerQuizCountsBySubject[currentSubject] || {};
const chosenQuizzes = subQuizzes.filter(q => selMap[q.id] !== false);
if (!chosenQuizzes.length) {
showToast('اختر محاضرة واحدة على الأقل من "تحديد المحاضرات"');
return;
}
const requestedCount = Math.max(1, parseInt(limit, 10) || 15);
isStartingQuiz = true;
showToast(`جاري تجميع الأسئلة من ${chosenQuizzes.length} امتحان محدد...`);
let results = [];
try {
results = await Promise.allSettled(chosenQuizzes.map(qItem => loadQuizQuestions(qItem)));
} finally {
isStartingQuiz = false;
}
const loadedSources = [];
let failedQuizCount = 0;
const emptyDiffSources = [];
results.forEach((r, idx) => {
if (r.status === 'fulfilled' && Array.isArray(r.value) && r.value.length) {
const item = chosenQuizzes[idx];
const diffList = getNormalizedMegaDiffList(currentSubject, item.id);
const filteredQs = diffList.length ? getFilteredQuestionsForMega(item, diffList) : r.value;
const quota = Math.max(0, parseInt(quotaMap[item.id], 10) || 0);
if (filteredQs.length) {
loadedSources.push({ item, questions: shuffleArrayCopy(filteredQs), quota, diffList });
} else if (diffList.length) {
emptyDiffSources.push(item.title);
}
} else {
failedQuizCount++;
}
});
if (!loadedSources.length) {
if (emptyDiffSources.length) {
showToast('لا توجد أسئلة مطابقة لمستوى الصعوبة المحدد في المحاضرات المختارة');
} else {
showToast('تعذر قراءة الأسئلة من الامتحانات المحددة');
}
return;
}
if (failedQuizCount > 0) {
showToast(`تم استبعاد ${failedQuizCount} ملف اختبار غير قابل للقراءة تلقائياً`);
}
const hasAnyQuota = loadedSources.some(s => s.quota > 0);
let selected = [];
const shortfalls = [];
if (!hasAnyQuota) {
let pool = [];
loadedSources.forEach(s => { pool = pool.concat(s.questions); });
pool = shuffleArrayCopy(pool);
if (requestedCount > pool.length) {
showToast(`العدد المطلوب (${requestedCount}) أكبر من المتاح (${pool.length}) — سيتم بدء الاختبار بـ ${pool.length} سؤال`);
}
selected = pool.slice(0, Math.min(requestedCount, pool.length));
} else {
let remainingPool = [];
loadedSources.forEach(s => {
if (s.quota > 0) {
const take = Math.min(s.quota, s.questions.length);
selected = selected.concat(s.questions.slice(0, take));
if (s.quota > s.questions.length) {
shortfalls.push(`${s.item.title} (${s.questions.length}/${s.quota})`);
}
} else {
remainingPool = remainingPool.concat(s.questions);
}
});
if (remainingPool.length > 0 && selected.length < requestedCount) {
const needed = requestedCount - selected.length;
const shuffledRest = shuffleArrayCopy(remainingPool);
selected = selected.concat(shuffledRest.slice(0, Math.min(needed, shuffledRest.length)));
}
selected = shuffleArrayCopy(selected);
if (shortfalls.length) {
showToast(`تم أخذ الحد الأقصى المتاح من: ${shortfalls.slice(0, 2).join('، ')}`);
}
}
if (emptyDiffSources.length && !shortfalls.length) {
showToast(`تنبيه: لم تُوجد أسئلة بالمستوى المحدد في: ${emptyDiffSources.slice(0, 2).join('، ')}`);
}
if (!selected.length) {
showToast('لم يتم العثور على أسئلة كافية في المحاضرات المحددة');
return;
}
const sub = SUBJECTS_BY_ID[currentSubject];
const megaTitle = isEnglishUI() ? `Mega Exam — ${sub ? sub.name : ''} (${selected.length} Qs)` : `Mega Exam — ${sub ? sub.name : ''} (${selected.length} سؤال)`;
openQuizSetupModal('mega-' + currentSubject, megaTitle, selected, false);
}
function saveQuizPrefs() {
safeStorageSet('lumina_quiz_prefs_v1', JSON.stringify({
examMode: !!quizExamMode,
shuffleQuestions: !!quizShuffleQuestions,
shuffleOptions: !!quizShuffleOptions,
showExplanations: !!quizShowExplanations
}));
safeStorageSet('lumina_quiz_per_page_v1', String(questionsPerPage));
}
let setupDraft = { examMode: false, shuffleQuestions: false, shuffleOptions: false, showExplanations: true, perPage: 6, durationMins: 0 };
function openQuizSetupModal(id, title, questions, isMidQuizEdit = false) {
if (!Array.isArray(questions) || !questions.length) {
showToast('ملف الاختبار فارغ أو غير صالح');
return;
}
pendingQuizSetup = { id, title, questions, isMidQuizEdit };
setupDraft = {
examMode: !!quizExamMode,
shuffleQuestions: !!quizShuffleQuestions,
shuffleOptions: !!quizShuffleOptions,
showExplanations: !!quizShowExplanations,
perPage: questionsPerPage,
durationMins: quizCustomDurationMins > 0 ? quizCustomDurationMins : questions.length
};
const titleEl = document.getElementById('quizSetupTitle');
const subEl = document.getElementById('quizSetupSubtitle');
if (titleEl) titleEl.textContent = title;
if (subEl) subEl.textContent = `${questions.length} سؤال • اختر الخيارات التي تناسبك ثم اضغط بدء`;
const durInp = document.getElementById('setupDurationInput');
if (durInp) durInp.value = String(setupDraft.durationMins);
syncQuizSetupModalUI();
openModal('quizSetupModal');
}
function openMidQuizSetup() {
if (guardTouchLock()) return;
if (!activeQuiz) return;
openQuizSetupModal(activeQuiz.id, activeQuiz.title, activeQuiz.baseQuestions, true);
}
function cancelQuizSetup() {
pendingQuizSetup = null;
closeModal('quizSetupModal');
}
function selectSetupExamMode(isExam) {
setupDraft.examMode = !!isExam;
syncQuizSetupModalUI();
}
function setSetupDurationPreset(mins) {
const qLen = pendingQuizSetup ? pendingQuizSetup.questions.length : 15;
setupDraft.durationMins = mins > 0 ? mins : qLen;
const durInp = document.getElementById('setupDurationInput');
if (durInp) durInp.value = String(setupDraft.durationMins);
}
function onSetupDurationInput() {
const durInp = document.getElementById('setupDurationInput');
const val = durInp ? parseInt(durInp.value, 10) : 0;
if (!isNaN(val) && val > 0) setupDraft.durationMins = Math.min(300, val);
}
function toggleSetupPref(key) {
if (key === 'shuffleQ') setupDraft.shuffleQuestions = !setupDraft.shuffleQuestions;
else if (key === 'shuffleOpts') setupDraft.shuffleOptions = !setupDraft.shuffleOptions;
else if (key === 'exp') setupDraft.showExplanations = !setupDraft.showExplanations;
syncQuizSetupModalUI();
}
function setSetupPerPage(n) {
setupDraft.perPage = Math.max(1, Math.min(6, parseInt(n, 10) || 6));
syncQuizSetupModalUI();
}
function syncQuizSetupModalUI() {
const studyCard = document.getElementById('setupModeStudy');
const examCard = document.getElementById('setupModeExam');
const studyChk = document.getElementById('setupModeStudyCheck');
const examChk = document.getElementById('setupModeExamCheck');
const durBox = document.getElementById('setupExamDurationBox');
const btnShQ = document.getElementById('setupToggleShuffleQ');
const btnShO = document.getElementById('setupToggleShuffleOpts');
const btnExp = document.getElementById('setupToggleExp');
const startBtn = document.getElementById('quizSetupStartBtn');
if (studyCard) studyCard.classList.toggle('active', !setupDraft.examMode);
if (examCard) examCard.classList.toggle('active', !!setupDraft.examMode);
if (studyChk) studyChk.textContent = !setupDraft.examMode ? '✓' : '';
if (examChk) examChk.textContent = setupDraft.examMode ? '✓' : '';
if (durBox) durBox.classList.toggle('hidden', !setupDraft.examMode);
if (btnShQ) {
btnShQ.classList.toggle('on', !!setupDraft.shuffleQuestions);
btnShQ.textContent = setupDraft.shuffleQuestions ? 'مفعّل ✓' : 'إيقاف';
}
if (btnShO) {
btnShO.classList.toggle('on', !!setupDraft.shuffleOptions);
btnShO.textContent = setupDraft.shuffleOptions ? 'مفعّل ✓' : 'إيقاف';
}
if (btnExp) {
btnExp.classList.toggle('on', !!setupDraft.showExplanations);
btnExp.textContent = setupDraft.showExplanations ? 'ظاهر ✓' : 'مخفي';
}
document.querySelectorAll('#setupPerPagePills .per-page-btn').forEach(btn => {
const val = parseInt(btn.dataset.setupPerPage, 10);
btn.classList.toggle('active', val === setupDraft.perPage);
});
if (startBtn) {
if (pendingQuizSetup && pendingQuizSetup.isMidQuizEdit) {
startBtn.textContent = 'تطبيق الإعدادات';
} else {
startBtn.textContent = setupDraft.examMode ? 'ابدأ الامتحان المؤقّت الآن' : 'ابدأ التدريب الفوري الآن';
}
}
}
function confirmStartQuizFromSetup() {
if (!pendingQuizSetup) return;
const { id, title, questions, isMidQuizEdit } = pendingQuizSetup;
const durInp = document.getElementById('setupDurationInput');
const rawDur = durInp ? parseInt(durInp.value, 10) : questions.length;
const chosenDur = (!isNaN(rawDur) && rawDur > 0) ? Math.min(300, rawDur) : questions.length;
const structuralChange = isMidQuizEdit && (
setupDraft.examMode !== quizExamMode ||
setupDraft.shuffleQuestions !== quizShuffleQuestions ||
setupDraft.shuffleOptions !== quizShuffleOptions ||
(setupDraft.examMode && chosenDur !== (quizCustomDurationMins || questions.length))
);
if (structuralChange && Object.keys(activeQuizAnswers).length > 0 && !quizExamSubmitted) {
if (!luminaConfirm('تغيير نظام الحل أو الخلط سيعيد بدء المحاولة من جديد، هل تريد المتابعة؟')) return;
}
quizExamMode = !!setupDraft.examMode;
quizShuffleQuestions = !!setupDraft.shuffleQuestions;
quizShuffleOptions = !!setupDraft.shuffleOptions;
quizShowExplanations = !!setupDraft.showExplanations;
questionsPerPage = setupDraft.perPage;
quizCustomDurationMins = (chosenDur !== questions.length) ? chosenDur : 0;
saveQuizPrefs();
updatePerPageUI();
pendingQuizSetup = null;
closeModal('quizSetupModal');
if (isMidQuizEdit && activeQuiz && !structuralChange) {
currentQuizPage = 1;
updateQuizControlButtons();
renderActiveQuiz();
showToast('تم تحديث إعدادات العرض');
return;
}
launchQuizSession(id, title, questions);
}
let activeQuizTimeMap = {};
let activeQuizChangeLog = {};
let activeQuizHighlights = {};
let quizHighlightMode = false;
let quizLastTrackTs = 0;
function initQuizAnalyticsTrackers() {
activeQuizTimeMap = {};
activeQuizChangeLog = {};
activeQuizHighlights = {};
quizLastTrackTs = Date.now();
}
function recordQuestionTimeDelta(qIdx) {
if (!activeQuiz || quizExamSubmitted) return;
const now = Date.now();
if (quizLastTrackTs > 0 && qIdx !== undefined && qIdx !== null) {
const dt = Math.min(240, Math.max(0, Math.round((now - quizLastTrackTs) / 1000)));
if (dt > 0) activeQuizTimeMap[qIdx] = (Number(activeQuizTimeMap[qIdx]) || 0) + dt;
}
quizLastTrackTs = now;
}
function toggleQuizHighlightMode() {
quizHighlightMode = !quizHighlightMode;
updateQuizControlButtons();
if (activeQuiz) renderActiveQuiz();
showToast(quizHighlightMode ? 'وضع تظليل النص مفعّل — اضغط على أي كلمة في السؤال لتظليلها' : 'تم إيقاف وضع التظليل');
}
function toggleQuizWordHighlight(qIdx, wordIdx, el) {
if (!activeQuiz || !quizHighlightMode) return;
if (!Array.isArray(activeQuizHighlights[qIdx])) activeQuizHighlights[qIdx] = [];
const list = activeQuizHighlights[qIdx];
const pos = list.indexOf(wordIdx);
let nowHl = false;
if (pos >= 0) {
list.splice(pos, 1);
if (!list.length) delete activeQuizHighlights[qIdx];
} else {
list.push(wordIdx);
nowHl = true;
}
if (el) el.classList.toggle('is-hl', nowHl);
saveActiveQuizSession();
}
function renderHighlightableQuestionHtml(qText, qIdx) {
const hlList = Array.isArray(activeQuizHighlights[qIdx]) ? activeQuizHighlights[qIdx] : [];
if (!quizHighlightMode && !hlList.length) {
return `${qIdx + 1}. ${escapeHtml(qText)}`;
}
const hlSet = new Set(hlList);
const tokens = String(qText || '').split(/(\s+)/);
let wIdx = 0;
const body = tokens.map(tok => {
if (!tok) return '';
if (/^\s+$/.test(tok)) return tok;
const curIdx = wIdx++;
const isHl = hlSet.has(curIdx);
return `<span class="q-word ${isHl ? 'is-hl' : ''}" onclick="toggleQuizWordHighlight(${qIdx}, ${curIdx}, this)">${escapeHtml(tok)}</span>`;
}).join('');
return `${qIdx + 1}. ${body}`;
}
function buildPerQuestionTelemetryHtml(q, qIdx, isFinished) {
if (!isFinished) return '';
const sec = Number(activeQuizTimeMap[qIdx]) || 0;
const seq = Array.isArray(activeQuizChangeLog[qIdx]) ? activeQuizChangeLog[qIdx] : [];
const hasSwitch = seq.length >= 2 && seq[0] !== seq[seq.length - 1];
if (!sec && !hasSwitch) return '';
const isEn = isEnglishUI();
const timeStr = sec > 0 ? (isEn ? `Time: ${formatSeconds(sec)}` : `الوقت: ${formatSeconds(sec)}`) : '';
let switchBadge = '';
if (hasSwitch) {
const firstOk = seq[0] === q.answer;
const finalOk = seq[seq.length - 1] === q.answer;
if (!firstOk && finalOk) switchBadge = `<span class="q-tel-badge is-good">${isEn ? 'Changed: Wrong → Right' : 'تعديل: غلط ← صح'}</span>`;
else if (firstOk && !finalOk) switchBadge = `<span class="q-tel-badge is-bad">${isEn ? 'Changed: Right → Wrong' : 'تعديل: صح ← غلط'}</span>`;
else switchBadge = `<span class="q-tel-badge is-mid">${isEn ? 'Changed: Wrong → Wrong' : 'تعديل: غلط ← غلط'}</span>`;
} else if (quizExamMode && activeQuizAnswers[qIdx] !== undefined) {
switchBadge = `<span class="q-tel-badge is-mid">${isEn ? 'First choice kept' : 'إجابة أولى ثابتة'}</span>`;
}
return `<div class="q-telemetry-line"><span>${timeStr}</span>${switchBadge}</div>`;
}
function buildExamAnalyticsCardHtml(qs) {
if (!quizExamMode || !quizExamSubmitted || !Array.isArray(qs) || !qs.length) return '';
let wrongToRight = 0;
let rightToWrong = 0;
let wrongToWrong = 0;
let totalSwitches = 0;
Object.keys(activeQuizChangeLog).forEach(k => {
const qIdx = parseInt(k, 10);
const seq = activeQuizChangeLog[k];
const q = qs[qIdx];
if (!q || !Array.isArray(seq) || seq.length < 2) return;
const first = seq[0];
const finalAns = seq[seq.length - 1];
if (first === finalAns) return;
totalSwitches++;
const firstOk = first === q.answer;
const finalOk = finalAns === q.answer;
if (!firstOk && finalOk) wrongToRight++;
else if (firstOk && !finalOk) rightToWrong++;
else if (!firstOk && !finalOk) wrongToWrong++;
});
const timeEntries = qs.map((q, idx) => ({ idx, sec: Number(activeQuizTimeMap[idx]) || 0 })).filter(x => x.sec > 0);
const totalTrackedSec = timeEntries.reduce((a, b) => a + b.sec, 0);
const answeredN = Math.max(1, Object.keys(activeQuizAnswers).length);
const avgSec = totalTrackedSec > 0 ? Math.round(totalTrackedSec / answeredN) : 0;
const slowest = [...timeEntries].sort((a, b) => b.sec - a.sec).slice(0, 3);
const slowPillsHtml = slowest.length
? slowest.map(x => `<button type="button" class="exam-slow-pill" onclick="jumpToQuestionNumber(${x.idx})">${isEnglishUI() ? 'Q' : 'س'} ${x.idx + 1} (${formatSeconds(x.sec)})</button>`).join('')
: '';
return `
          <div class="exam-analytics-box">
            <div class="exam-analytics-title">
              <span>تحليل الوقت وتغيير الإجابات</span>
              ${avgSec > 0 ? `<span style="font-size:11px;color:#7dd3fc;">متوسط السؤال: ${avgSec} ث</span>` : ''}
            </div>
            <div class="exam-an-grid">
              <div class="exam-an-tile">
                <div class="exam-an-val" style="color:#34d399;">${wrongToRight}</div>
                <div class="exam-an-lbl">غلط ← صح</div>
              </div>
              <div class="exam-an-tile">
                <div class="exam-an-val" style="color:#f87171;">${rightToWrong}</div>
                <div class="exam-an-lbl">صح ← غلط</div>
              </div>
              <div class="exam-an-tile">
                <div class="exam-an-val" style="color:#fbbf24;">${wrongToWrong}</div>
                <div class="exam-an-lbl">غلط ← غلط</div>
              </div>
              <div class="exam-an-tile">
                <div class="exam-an-val" style="color:#38bdf8;">${totalSwitches}</div>
                <div class="exam-an-lbl">إجمالي التعديلات</div>
              </div>
            </div>
            ${slowPillsHtml ? `<div class="exam-slowest-row"><span>أبطأ الأسئلة وقتاً:</span>${slowPillsHtml}</div>` : ''}
          </div>
        `;
}
function launchQuizSession(id, title, questions) {
clearInterval(quizExamInterval);
quizExamInterval = null;
activeQuiz = {
id,
title,
baseQuestions: questions,
workingQuestions: prepareWorkingQuestions(questions),
isRetrySubset: false,
historyRecorded: false
};
activeQuizAnswers = {};
activeQuizFlagged = {};
initQuizAnalyticsTrackers();
quizExamSubmitted = false;
quizFilterFlaggedOnly = false;
currentQuizPage = 1;
updatePerPageUI();
if (quizExamMode) {
const mins = quizCustomDurationMins > 0 ? quizCustomDurationMins : questions.length;
quizExamTimerSec = mins * 60;
startExamModeCountdown();
}
quizSessionOpenedAt = Date.now();
startQuizElapsedTicker();
document.body.classList.add('exam-focus-active');
syncStudyWakeLock();
const subObj = SUBJECTS_BY_ID[currentSubject];
const focusBadge = document.getElementById('examFocusSubBadge');
if (focusBadge && subObj) focusBadge.textContent = `تبويب الامتحان • ${subObj.name}`;
document.getElementById('quizBrowserView').classList.add('hidden');
document.getElementById('quizRunnerView').classList.remove('hidden');
persistNavState();
saveActiveQuizSession();
updateSubjectControlVisibility();
document.getElementById('activeQuizTitle').textContent = activeQuiz.title;
document.getElementById('quizScoreBanner').classList.add('hidden');
updateQuizControlButtons();
renderActiveQuiz();
window.scrollTo({ top: 0, behavior: 'smooth' });
}
const LUMINA_ACTIVE_QUIZ_KEY = 'lumina_active_quiz_session_v1';
function saveActiveQuizSession() {
if (!activeQuiz || !activeQuiz.workingQuestions || !activeQuiz.workingQuestions.length) {
safeStorageRemove(LUMINA_ACTIVE_QUIZ_KEY);
return;
}
try {
const stripHugeDataImg = (q) => {
const out = { question: q.question, options: q.options, answer: q.answer, explanation: q.explanation };
if (q.difficulty) out.difficulty = q.difficulty;
if (q.image && (!String(q.image).startsWith('data:') || String(q.image).length < 180000)) out.image = q.image;
if (q.imageCaption) out.imageCaption = q.imageCaption;
if (q._imgCtx) out._imgCtx = q._imgCtx;
return out;
};
const payload = {
id: activeQuiz.id,
subject: currentSubject || '',
title: activeQuiz.title,
workingQuestions: activeQuiz.workingQuestions.map(stripHugeDataImg),
isRetrySubset: !!activeQuiz.isRetrySubset,
historyRecorded: !!activeQuiz.historyRecorded,
dailyRecorded: !!activeQuiz.dailyRecorded,
answers: activeQuizAnswers,
flagged: activeQuizFlagged,
timeMap: activeQuizTimeMap,
changeLog: activeQuizChangeLog,
highlights: activeQuizHighlights,
examMode: !!quizExamMode,
examSubmitted: !!quizExamSubmitted,
examEndTime: quizExamEndTime || 0,
examTimerSec: quizExamTimerSec || 0,
currentQuizPage: currentQuizPage || 1,
sessionOpenedAt: quizSessionOpenedAt || Date.now(),
savedAt: Date.now()
};
safeStorageSet(LUMINA_ACTIVE_QUIZ_KEY, JSON.stringify(payload));
} catch (e) {}
}
function clearActiveQuizSession() {
safeStorageRemove(LUMINA_ACTIVE_QUIZ_KEY);
}
function tryRestoreSavedQuizSession() {
const raw = safeStorageGet(LUMINA_ACTIVE_QUIZ_KEY, '');
if (!raw) return false;
try {
const snap = JSON.parse(raw);
if (!snap || !Array.isArray(snap.workingQuestions) || !snap.workingQuestions.length) {
clearActiveQuizSession();
return false;
}
if (!snap.savedAt || (Date.now() - Number(snap.savedAt)) > 24 * 60 * 60 * 1000) {
clearActiveQuizSession();
return false;
}
const subId = snap.subject && SUBJECTS.some(s => s.id === snap.subject) ? snap.subject : currentSubject;
if (!subId) return false;
currentSubject = subId;
currentTab = 'quizzes';
document.getElementById('homeView').classList.add('hidden');
document.getElementById('searchView').classList.add('hidden');
document.getElementById('subjectView').classList.remove('hidden');
setBottomNavActive(currentSubject);
renderSubjectView();
clearInterval(quizExamInterval);
quizExamInterval = null;
quizExamMode = !!snap.examMode;
quizExamSubmitted = !!snap.examSubmitted;
activeQuiz = {
id: String(snap.id || ('restored-' + Date.now())),
title: String(snap.title || 'اختبار'),
baseQuestions: snap.workingQuestions,
workingQuestions: snap.workingQuestions,
isRetrySubset: !!snap.isRetrySubset,
historyRecorded: !!snap.historyRecorded,
dailyRecorded: !!snap.dailyRecorded
};
activeQuizAnswers = sanitizePlainObject(snap.answers);
activeQuizFlagged = sanitizePlainObject(snap.flagged);
activeQuizTimeMap = sanitizePlainObject(snap.timeMap);
activeQuizChangeLog = sanitizePlainObject(snap.changeLog);
activeQuizHighlights = sanitizePlainObject(snap.highlights);
quizLastTrackTs = Date.now();
quizFilterFlaggedOnly = false;
currentQuizPage = Math.max(1, parseInt(snap.currentQuizPage, 10) || 1);
quizSessionOpenedAt = Number(snap.sessionOpenedAt) || Date.now();
if (quizExamMode && !quizExamSubmitted) {
const remaining = snap.examEndTime
? Math.max(0, Math.ceil((Number(snap.examEndTime) - Date.now()) / 1000))
: Math.max(0, parseInt(snap.examTimerSec, 10) || (snap.workingQuestions.length * 60));
quizExamTimerSec = remaining;
if (remaining <= 0) {
quizExamEndTime = 0;
} else {
startExamModeCountdown();
}
}
startQuizElapsedTicker();
document.body.classList.add('exam-focus-active');
syncStudyWakeLock();
const subObj = SUBJECTS_BY_ID[currentSubject];
const focusBadge = document.getElementById('examFocusSubBadge');
if (focusBadge && subObj) focusBadge.textContent = `تبويب الامتحان • ${subObj.name}`;
document.getElementById('quizBrowserView').classList.add('hidden');
document.getElementById('quizRunnerView').classList.remove('hidden');
document.getElementById('activeQuizTitle').textContent = activeQuiz.title;
document.getElementById('quizScoreBanner').classList.add('hidden');
updateSubjectControlVisibility();
updateQuizControlButtons();
renderActiveQuiz();
if (quizExamMode && !quizExamSubmitted && quizExamTimerSec <= 0) {
submitExamMode();
showToast('انتهى وقت الامتحان أثناء الإغلاق وتم تسليم إجاباتك المحفوظة');
} else if (Object.keys(activeQuizAnswers).length > 0) {
showToast(`تمت استعادة إجاباتك المحفوظة (${Object.keys(activeQuizAnswers).length}/${activeQuiz.workingQuestions.length}) ✓`);
}
return true;
} catch (e) {
clearActiveQuizSession();
return false;
}
}
function syncExamModeWallClock() {
if (!activeQuiz || !quizExamMode || quizExamSubmitted || !quizExamEndTime) {
clearInterval(quizExamInterval);
quizExamInterval = null;
return;
}
const left = Math.max(0, Math.ceil((quizExamEndTime - Date.now()) / 1000));
quizExamTimerSec = left;
updateQuizMetaLine();
if (left <= 0) {
submitExamMode();
showToast('انتهى وقت الامتحان وتم تسليم الورقة تلقائياً');
}
}
function startExamModeCountdown() {
clearInterval(quizExamInterval);
quizExamEndTime = Date.now() + Math.max(1, quizExamTimerSec) * 1000;
quizExamInterval = setInterval(syncExamModeWallClock, 500);
}
function confirmAndSubmitExamMode() {
if (!activeQuiz || !quizExamMode || quizExamSubmitted) return;
const total = activeQuiz.workingQuestions.length;
const answeredCount = Object.keys(activeQuizAnswers).length;
const unanswered = Math.max(0, total - answeredCount);
if (unanswered > 0) {
if (!luminaConfirm(`متبقي ${unanswered} سؤال بدون إجابة من أصل ${total}.\nهل تريد تسليم الامتحان وعرض النتيجة الآن؟`)) return;
}
submitExamMode();
showToast('تم تسليم الامتحان بنجاح ✓');
}
function submitExamMode() {
if (!activeQuiz || !quizExamMode || quizExamSubmitted) return;
quizExamSubmitted = true;
clearInterval(quizExamInterval);
quizExamInterval = null;
quizExamEndTime = 0;
activeQuiz.workingQuestions.forEach((q, idx) => {
if (activeQuizAnswers[idx] !== undefined && activeQuizAnswers[idx] !== q.answer) {
recordMistakeInBank(currentSubject, q);
}
});
saveActiveQuizSession();
updateQuizControlButtons();
renderActiveQuiz();
window.scrollTo({ top: 0, behavior: 'smooth' });
}
function updateQuizControlButtons() {
const modePill = document.getElementById('activeQuizModePill');
const exBtn = document.getElementById('btnToggleExp');
const flBtn = document.getElementById('btnFilterFlagged');
if (modePill) {
modePill.textContent = quizExamMode
? (quizExamSubmitted ? 'وضع الامتحان (تم التسليم)' : 'وضع الامتحان المؤقّت')
: 'وضع التدريب الفوري';
modePill.classList.toggle('is-exam', !!quizExamMode);
}
const flagCount = Object.keys(activeQuizFlagged).length;
if (exBtn) exBtn.textContent = `التوضيح: ${quizShowExplanations ? 'ظاهر' : 'مخفي'}`;
if (flBtn) {
flBtn.textContent = `المؤشّرة (${flagCount})`;
flBtn.classList.toggle('btn-warning', quizFilterFlaggedOnly);
}
const hlBtn = document.getElementById('btnToggleHighlight');
if (hlBtn) {
hlBtn.classList.toggle('btn-warning', quizHighlightMode);
hlBtn.textContent = quizHighlightMode ? 'تظليل النص ✓' : 'تظليل النص';
}
}
function toggleShowExplanations() {
quizShowExplanations = !quizShowExplanations;
saveQuizPrefs();
updateQuizControlButtons();
if (activeQuiz) renderActiveQuiz();
}
function toggleQuestionFlag(qIdx) {
if (activeQuizFlagged[qIdx]) delete activeQuizFlagged[qIdx];
else activeQuizFlagged[qIdx] = true;
saveActiveQuizSession();
updateQuizControlButtons();
renderActiveQuiz();
}
function setQuestionsPerPage(n) {
const clamped = Math.max(1, Math.min(6, parseInt(n, 10) || 6));
questionsPerPage = clamped;
currentQuizPage = 1;
safeStorageSet('lumina_quiz_per_page_v1', String(questionsPerPage));
updatePerPageUI();
if (activeQuiz) {
renderActiveQuiz();
window.scrollTo({ top: 0, behavior: 'smooth' });
}
showToast(`${questionsPerPage} ${questionsPerPage === 1 ? 'سؤال' : 'أسئلة'} في كل صفحة`);
}
function updatePerPageUI() {
document.querySelectorAll('#perPagePills .per-page-btn').forEach(btn => {
const val = parseInt(btn.dataset.perPage, 10);
btn.classList.toggle('active', val === questionsPerPage);
});
}
function goToQuizPage(pageNum, totalPages) {
const target = Math.max(1, Math.min(totalPages || 1, parseInt(pageNum, 10) || 1));
currentQuizPage = target;
saveActiveQuizSession();
renderActiveQuiz();
const hdr = document.querySelector('.quiz-runner-header');
if (hdr) {
const top = hdr.getBoundingClientRect().top + window.scrollY - 64;
window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
}
}
function toggleFlaggedFilter() {
quizFilterFlaggedOnly = !quizFilterFlaggedOnly;
currentQuizPage = 1;
updateQuizControlButtons();
renderActiveQuiz();
}
function retryWrongQuestionsOnly() {
if (!activeQuiz) return;
const wrongOnes = [];
activeQuiz.workingQuestions.forEach((q, idx) => {
if (activeQuizAnswers[idx] !== undefined && activeQuizAnswers[idx] !== q.answer) {
const wObj = { question: q.question, options: q.options, answer: q.answer, explanation: q.explanation };
if (q.image) wObj.image = q.image;
if (q.imageCaption) wObj.imageCaption = q.imageCaption;
if (q._imgCtx) wObj._imgCtx = q._imgCtx;
wrongOnes.push(wObj);
}
});
if (!wrongOnes.length) { showToast('لا توجد أخطاء لإعادتها!'); return; }
clearInterval(quizExamInterval);
activeQuiz.workingQuestions = prepareWorkingQuestions(wrongOnes);
activeQuiz.isRetrySubset = true;
activeQuiz.historyRecorded = false;
activeQuiz.dailyRecorded = false;
activeQuizAnswers = {};
activeQuizFlagged = {};
quizExamSubmitted = false;
quizFilterFlaggedOnly = false;
currentQuizPage = 1;
if (quizExamMode) {
quizExamTimerSec = wrongOnes.length * 60;
startExamModeCountdown();
}
saveActiveQuizSession();
document.getElementById('quizScoreBanner').classList.add('hidden');
updateQuizControlButtons();
renderActiveQuiz();
showToast(`مراجعة الأخطاء فقط (${wrongOnes.length} سؤال)`);
window.scrollTo({ top: 0, behavior: 'smooth' });
}
function closeQuizRunner() {
if (guardTouchLock()) return false;
clearInterval(quizExamInterval);
quizExamInterval = null;
quizExamEndTime = 0;
clearInterval(quizElapsedTicker);
quizElapsedTicker = null;
quizSessionOpenedAt = 0;
activeQuiz = null;
activeQuizAnswers = {};
activeQuizFlagged = {};
quizExamSubmitted = false;
quizFilterFlaggedOnly = false;
document.body.classList.remove('exam-focus-active');
syncStudyWakeLock();
clearActiveQuizSession();
document.getElementById('quizRunnerView').classList.add('hidden');
document.getElementById('quizBrowserView').classList.remove('hidden');
persistNavState();
updateSubjectControlVisibility();
if (currentSubject) renderSubjectView();
return true;
}
function resetActiveQuiz() {
if (guardTouchLock()) return;
if (!activeQuiz) return;
clearInterval(quizExamInterval);
quizExamInterval = null;
activeQuiz.workingQuestions = prepareWorkingQuestions(activeQuiz.baseQuestions);
activeQuiz.isRetrySubset = false;
activeQuiz.historyRecorded = false;
activeQuiz.dailyRecorded = false;
activeQuizAnswers = {};
activeQuizFlagged = {};
initQuizAnalyticsTrackers();
quizExamSubmitted = false;
quizFilterFlaggedOnly = false;
currentQuizPage = 1;
quizSessionOpenedAt = Date.now();
updateQuizElapsedMinutesLabel();
if (quizExamMode) {
const mins = quizCustomDurationMins > 0 ? quizCustomDurationMins : activeQuiz.workingQuestions.length;
quizExamTimerSec = mins * 60;
startExamModeCountdown();
}
saveActiveQuizSession();
document.getElementById('quizScoreBanner').classList.add('hidden');
updateQuizControlButtons();
renderActiveQuiz();
window.scrollTo({ top: 0, behavior: 'smooth' });
}
function selectQuizOption(qIdx, optIdx) {
if (!activeQuiz) return;
if (quizExamMode) {
if (quizExamSubmitted) return;
recordQuestionTimeDelta(qIdx);
if (!Array.isArray(activeQuizChangeLog[qIdx])) activeQuizChangeLog[qIdx] = [];
const seq = activeQuizChangeLog[qIdx];
if (!seq.length || seq[seq.length - 1] !== optIdx) seq.push(optIdx);
activeQuizAnswers[qIdx] = optIdx;
triggerHaptic(6);
saveActiveQuizSession();
renderActiveQuiz();
} else {
if (activeQuizAnswers[qIdx] !== undefined) return;
recordQuestionTimeDelta(qIdx);
activeQuizAnswers[qIdx] = optIdx;
recordDailyQuestionSolved(1);
const q = activeQuiz.workingQuestions[qIdx];
if (q && optIdx !== q.answer) recordMistakeInBank(currentSubject, q);
saveActiveQuizSession();
renderActiveQuiz();
}
}
function updateQuizMetaLine() {
if (!activeQuiz) return;
const total = activeQuiz.workingQuestions.length;
const answeredCount = Object.keys(activeQuizAnswers).length;
let score = 0;
activeQuiz.workingQuestions.forEach((q, idx) => {
if (activeQuizAnswers[idx] === q.answer) score++;
});
const metaEl = document.getElementById('activeQuizMetaLine');
if (!metaEl) return;
if (quizExamMode && !quizExamSubmitted) {
metaEl.innerHTML = `مجاب: <strong>${answeredCount} / ${total}</strong> • الوقت المتبقي: <strong style="color:var(--danger);direction:ltr;">${formatSeconds(quizExamTimerSec)}</strong>`;
} else {
metaEl.innerHTML = `تمت الإجابة: <span>${answeredCount}</span> / <span>${total}</span> • النتيجة: <strong style="color:var(--success);">${score}</strong>`;
}
}
function startQuizElapsedTicker() {
clearInterval(quizElapsedTicker);
updateQuizElapsedMinutesLabel();
quizElapsedTicker = setInterval(() => {
if (!activeQuiz || !quizSessionOpenedAt) {
clearInterval(quizElapsedTicker);
return;
}
updateQuizElapsedMinutesLabel();
}, 15000);
}
function updateQuizElapsedMinutesLabel() {
const el = document.getElementById('quizElapsedMinutesLabel');
if (!el) return;
const mins = quizSessionOpenedAt ? Math.floor((Date.now() - quizSessionOpenedAt) / 60000) : 0;
el.textContent = mins === 1 ? 'دقيقة واحدة' : `${mins} دقيقة`;
}
function jumpToQuestionNumber(qIdx) {
if (!activeQuiz) return;
if (quizFilterFlaggedOnly && !activeQuizFlagged[qIdx]) {
quizFilterFlaggedOnly = false;
updateQuizControlButtons();
}
const qs = activeQuiz.workingQuestions;
const visibleIndices = [];
qs.forEach((q, idx) => {
if (!quizFilterFlaggedOnly || activeQuizFlagged[idx]) visibleIndices.push(idx);
});
const visPos = visibleIndices.indexOf(qIdx);
if (visPos === -1) return;
const perPage = Math.max(1, Math.min(6, questionsPerPage || 6));
const targetPage = Math.floor(visPos / perPage) + 1;
currentQuizPage = targetPage;
renderActiveQuiz();
setTimeout(() => {
const cards = document.querySelectorAll('#activeQuizQuestions .q-card');
const pageStart = (currentQuizPage - 1) * perPage;
const localPos = visPos - pageStart;
const cardEl = cards[localPos];
if (cardEl) {
const top = cardEl.getBoundingClientRect().top + window.scrollY - 120;
window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
}
}, 40);
}
function renderQuizSquaresGrid(qs, pageIndices) {
const grid = document.getElementById('quizSquaresGrid');
if (!grid || !Array.isArray(qs)) return;
const currentSet = new Set(pageIndices || []);
grid.innerHTML = qs.map((q, idx) => {
const isFlagged = !!activeQuizFlagged[idx];
const isAnswered = activeQuizAnswers[idx] !== undefined;
let cls = 'q-num-sq';
if (isFlagged) cls += ' is-flagged';
else if (isAnswered) cls += ' is-answered';
if (currentSet.has(idx)) cls += ' is-current';
return `<button type="button" class="${cls}" onclick="jumpToQuestionNumber(${idx})" title="السؤال ${idx + 1}">${idx + 1}</button>`;
}).join('');
}
function renderActiveQuiz() {
if (!activeQuiz) return;
const qs = activeQuiz.workingQuestions;
const total = qs.length;
const answeredCount = Object.keys(activeQuizAnswers).length;
let score = 0;
let wrongCount = 0;
qs.forEach((q, idx) => {
if (activeQuizAnswers[idx] !== undefined) {
if (activeQuizAnswers[idx] === q.answer) score++;
else wrongCount++;
}
});
updateQuizMetaLine();
document.getElementById('activeQuizProgress').style.width = `${total > 0 ? Math.round((answeredCount / total) * 100) : 0}%`;
const isFinished = total > 0 && (quizExamMode ? quizExamSubmitted : (answeredCount === total));
const retryWrongTop = document.getElementById('btnRetryWrongTop');
if (retryWrongTop) {
retryWrongTop.classList.toggle('hidden', !(isFinished && wrongCount > 0));
retryWrongTop.textContent = `إعادة الأخطاء (${wrongCount})`;
}
const banner = document.getElementById('quizScoreBanner');
if (isFinished) {
const pct = Math.round((score / total) * 100);
const prev = quizHistoryMap[activeQuiz.id];
const firstPct = (prev && prev.firstPct !== undefined) ? prev.firstPct : pct;
const delta = pct - firstPct;
if (quizExamMode && answeredCount > 0 && !activeQuiz.dailyRecorded) {
activeQuiz.dailyRecorded = true;
recordDailyQuestionSolved(answeredCount);
saveActiveQuizSession();
}
if (!activeQuiz.isRetrySubset && !activeQuiz.historyRecorded) {
activeQuiz.historyRecorded = true;
const prevAttempts = (prev && Array.isArray(prev.attempts))
? prev.attempts.slice(-7)
: (prev && prev.lastPct !== undefined ? [prev.lastPct] : []);
const prevBestPct = prev
? (prev.bestPct !== undefined
? prev.bestPct
: (prev.total > 0 && prev.bestScore !== undefined ? Math.min(100, Math.round((prev.bestScore / prev.total) * 100)) : (prev.lastPct || 0)))
: 0;
quizHistoryMap[activeQuiz.id] = {
firstPct,
lastPct: pct,
bestPct: Math.max(prevBestPct, pct),
lastScore: score,
bestScore: (prev && prev.total === total) ? Math.max(prev.bestScore, score) : score,
total,
attempts: [...prevAttempts, pct],
date: Date.now()
};
saveQuizHistoryState();
}
const deltaText = prev
? `<div style="font-size:12.5px;margin-top:4px;opacity:0.95;">أول محاولة: <strong>${firstPct}%</strong> • الحالية: <strong>${pct}%</strong> ${delta !== 0 ? `(${delta > 0 ? '+' : ''}${delta}%)` : ''}</div>`
: '';
const shouldAnimateScore = banner.classList.contains('hidden');
banner.classList.remove('hidden');
banner.innerHTML = `
          <div style="font-size:13px;opacity:0.9;">انتهى الاختبار! نتيجتك النهائية</div>
          <div style="font-size:28px;font-weight:800;margin:4px 0;font-variant-numeric:tabular-nums;">${score} / ${total} (<span id="quizBannerPctVal">${pct}%</span>)</div>
          ${deltaText}
          ${buildExamAnalyticsCardHtml(qs)}
          <div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin-top:10px;">
            <button class="btn btn-sm" style="background:#0d9488;color:#fff;" onclick="generateQuizScoreCard(${score}, ${total}, ${pct})">بطاقة النتيجة</button>
            ${wrongCount > 0 ? `<button class="btn btn-sm" style="background:#fee2e2;color:#b91c1c;" onclick="retryWrongQuestionsOnly()">إعادة الأخطاء فقط (${wrongCount})</button>` : ''}
            <button class="btn btn-sm" style="background:#fff;color:#0f766e;" onclick="resetActiveQuiz()">إعادة الاختبار كاملاً</button>
          </div>
        `;
if (shouldAnimateScore) {
const pctEl = document.getElementById('quizBannerPctVal');
if (pctEl) { pctEl.dataset.lastCountVal = '0'; animateCountUpEl(pctEl, pct, '%'); }
}
} else {
banner.classList.add('hidden');
}
const visibleIndices = [];
qs.forEach((q, qIdx) => {
const isFlagged = !!activeQuizFlagged[qIdx];
if (!quizFilterFlaggedOnly || isFlagged) visibleIndices.push(qIdx);
});
const perPage = Math.max(1, Math.min(6, questionsPerPage || 6));
const totalPages = Math.max(1, Math.ceil(visibleIndices.length / perPage));
if (currentQuizPage > totalPages) currentQuizPage = totalPages;
if (currentQuizPage < 1) currentQuizPage = 1;
const startIdx = (currentQuizPage - 1) * perPage;
const pageIndices = visibleIndices.slice(startIdx, startIdx + perPage);
const container = document.getElementById('activeQuizQuestions');
const cardsHtml = pageIndices.map((qIdx) => {
const q = qs[qIdx];
const isFlagged = !!activeQuizFlagged[qIdx];
const chosen = activeQuizAnswers[qIdx];
const isAnswered = chosen !== undefined;
const revealGrading = quizExamMode ? quizExamSubmitted : isAnswered;
const optsHtml = (q.options || []).map((optText, oIdx) => {
let cls = 'q-opt-btn';
if (revealGrading) {
if (oIdx === q.answer) cls += ' correct';
else if (oIdx === chosen) cls += ' wrong';
} else if (quizExamMode && chosen === oIdx) {
cls += ' selected';
}
const disabledAttr = (quizExamMode ? quizExamSubmitted : isAnswered) ? 'disabled' : '';
return `
            <button class="${cls}" ${disabledAttr} onclick="selectQuizOption(${qIdx}, ${oIdx})">
              <span class="q-opt-circle">${LETTERS[oIdx] || (oIdx + 1)}</span>
              <span style="flex:1;">${escapeHtml(optText)}</span>
              ${revealGrading && oIdx === q.answer ? '<span>✓</span>' : ''}
              ${revealGrading && oIdx === chosen && oIdx !== q.answer ? '<span>✕</span>' : ''}
            </button>
          `;
}).join('');
const imgCandidates = q.image ? resolveQuizImageCandidates(q.image, q._imgCtx || { subject: currentSubject }) : [];
const safeCap = q.imageCaption || '';
const qImgHtml = imgCandidates.length ? `
          <div class="q-image-wrap">
            <img
              class="q-image"
              src="${escapeAttr(imgCandidates[0])}"
              data-fallbacks="${escapeAttr(JSON.stringify(imgCandidates))}"
              data-fb-idx="0"
              data-caption="${escapeAttr(safeCap)}"
              loading="lazy"
              alt="${escapeAttr(safeCap || ('صورة السؤال ' + (qIdx + 1)))}"
              onclick="openQuizImageZoom(this)"
              onerror="handleQuizImgError(this)"
            />
            ${safeCap ? `<div class="q-image-caption">${escapeHtml(safeCap)}</div>` : ''}
            <span class="q-image-zoom-hint" onclick="openQuizImageZoom(this.parentElement.querySelector('img'))">اضغط على الصورة للتكبير</span>
          </div>
        ` : '';
const expHtml = (revealGrading && quizShowExplanations && q.explanation)
? `<div class="q-explanation"><strong>${isEnglishUI() ? 'Explanation:' : 'التوضيح:'}</strong> ${escapeHtml(q.explanation)}</div>`
: '';
return `
          <div class="q-card ${isFlagged ? 'flagged' : ''}">
            <div class="q-top-bar">
              <div class="q-text ${quizHighlightMode ? 'is-hl-mode' : ''}">${renderHighlightableQuestionHtml(q.question, qIdx)}</div>
              <div style="display:inline-flex;align-items:center;gap:5px;flex-shrink:0;">
                ${q.difficulty ? `<span class="q-diff-badge is-${q.difficulty}">${escapeHtml(getDifficultyLabel(q.difficulty))}</span>` : ''}
                <button class="flag-btn ${isFlagged ? 'active' : ''}" onclick="toggleQuestionFlag(${qIdx})">${isFlagged ? 'مؤشّر' : 'تأشير'}</button>
              </div>
            </div>
            ${qImgHtml}
            <div class="q-options">${optsHtml}</div>
            ${expHtml}
            ${buildPerQuestionTelemetryHtml(q, qIdx, isFinished)}
          </div>
        `;
}).join('');
container.innerHTML = cardsHtml || `<div class="empty-state"><strong>لا توجد أسئلة مؤشّرة حالياً</strong></div>`;
renderQuizSquaresGrid(qs, pageIndices);
updateQuizElapsedMinutesLabel();
const submitCard = document.getElementById('examSubmitBottomCard');
const isOnLastPage = (currentQuizPage >= totalPages);
if (submitCard) {
if (quizExamMode && !quizExamSubmitted && isOnLastPage) {
const unanswered = Math.max(0, total - answeredCount);
const statusMsg = unanswered === 0
? `أجبت على جميع الأسئلة (${answeredCount} / ${total}) — جاهز للتسليم!`
: `أجبت على ${answeredCount} من ${total} سؤال • متبقي ${unanswered} بدون إجابة (يمكنك مراجعتها من مربعات الأرقام بالأعلى)`;
submitCard.classList.remove('hidden');
submitCard.innerHTML = `
            <div style="font-size:14px;font-weight:800;">نهاية الامتحان</div>
            <div style="font-size:12px;color:var(--text-muted);">${statusMsg}</div>
            ${quizFilterFlaggedOnly ? `<button type="button" class="btn btn-outline btn-sm" style="align-self:center;" onclick="toggleFlaggedFilter()">إظهار جميع الأسئلة</button>` : ''}
            <button type="button" class="exam-submit-card-btn" onclick="confirmAndSubmitExamMode()">تسليم الامتحان وعرض النتيجة ✓</button>
          `;
} else {
submitCard.classList.add('hidden');
submitCard.innerHTML = '';
}
}
const pagBar = document.getElementById('quizPaginationBar');
if (pagBar) {
if (visibleIndices.length > perPage || totalPages > 1) {
pagBar.classList.remove('hidden');
const rangeStart = startIdx + 1;
const rangeEnd = Math.min(visibleIndices.length, startIdx + pageIndices.length);
const rightActionBtn = (quizExamMode && !quizExamSubmitted && isOnLastPage)
? `<button type="button" class="btn btn-success btn-sm" onclick="confirmAndSubmitExamMode()">تسليم الامتحان ✓</button>`
: `<button type="button" class="btn btn-outline btn-sm" ${currentQuizPage >= totalPages ? 'disabled' : ''} onclick="goToQuizPage(${currentQuizPage + 1}, ${totalPages})">التالية ←</button>`;
pagBar.innerHTML = `
            <button type="button" class="btn btn-outline btn-sm" ${currentQuizPage <= 1 ? 'disabled' : ''} onclick="goToQuizPage(${currentQuizPage - 1}, ${totalPages})">→ السابقة</button>
            <div class="quiz-page-indicator">صفحة ${currentQuizPage} / ${totalPages} • أسئلة ${rangeStart}–${rangeEnd} من ${visibleIndices.length}</div>
            ${rightActionBtn}
          `;
} else {
pagBar.classList.add('hidden');
pagBar.innerHTML = '';
}
}
}
