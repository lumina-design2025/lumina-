// Lumina v40 — Audio, Video, PDF.js Studio & Downloads
function initWaveformBars() {
const wf = document.getElementById('waveform');
wf.innerHTML = '';
for (let i = 0; i < 20; i++) {
const bar = document.createElement('div');
bar.className = 'wave-bar';
wf.appendChild(bar);
}
}
async function startRecording() {
if (mediaRecorder && mediaRecorder.state !== 'inactive') return;
if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || typeof MediaRecorder === 'undefined') {
showToast('المتصفح لا يدعم التسجيل المباشر؛ يمكنك رفع ملف صوتي جاهز.');
return;
}
try {
stopAnyAudio();
recStream = await navigator.mediaDevices.getUserMedia({ audio: true });
recordedChunks = [];
let chosenMime = '';
if (typeof MediaRecorder.isTypeSupported === 'function') {
const candidates = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg;codecs=opus'];
chosenMime = candidates.find(m => MediaRecorder.isTypeSupported(m)) || '';
}
mediaRecorder = chosenMime ? new MediaRecorder(recStream, { mimeType: chosenMime }) : new MediaRecorder(recStream);
mediaRecorder.ondataavailable = (e) => {
if (e.data && e.data.size > 0) recordedChunks.push(e.data);
};
mediaRecorder.onstop = () => {
const mime = mediaRecorder.mimeType || 'audio/webm';
const blob = new Blob(recordedChunks, { type: mime });
const durText = formatSeconds(recSeconds);
cleanupRecorder();
if (blob.size > 0) {
pendingItem = {
kind: 'recordings',
blob,
mimeType: mime,
size: blob.size,
duration: durText,
fileName: 'recording-' + Date.now() + (mime.includes('mp4') ? '.m4a' : '.webm')
};
document.getElementById('metaModalTitle').textContent = 'حفظ الريكورد الصوتي';
document.getElementById('metaTitleInput').value = (isEnglishUI() ? 'Lecture Recording ' : 'ريكورد محاضرة ') + new Date().toLocaleDateString(getUiLocale());
openModal('metaModal');
}
};
mediaRecorder.start(250);
recSeconds = 0;
recPaused = false;
document.getElementById('recTimer').textContent = '00:00';
document.getElementById('btnStartRec').classList.add('hidden');
document.getElementById('btnPauseRec').classList.remove('hidden');
document.getElementById('btnPauseRec').textContent = '⏸ إيقاف مؤقت';
document.getElementById('btnStopRec').classList.remove('hidden');
document.getElementById('waveform').classList.add('recording');
recTimerInterval = setInterval(() => {
if (!recPaused) {
recSeconds++;
document.getElementById('recTimer').textContent = formatSeconds(recSeconds);
}
}, 1000);
startWaveVisualizer(recStream);
} catch (err) {
showToast('تعذر الوصول للميكروفون. تأكد من السماح بصلاحية الميكروفون في المتصفح.');
}
}
function startWaveVisualizer(stream) {
try {
audioCtx = new (window.AudioContext || window.webkitAudioContext)();
const src = audioCtx.createMediaStreamSource(stream);
analyser = audioCtx.createAnalyser();
analyser.fftSize = 64;
src.connect(analyser);
const data = new Uint8Array(analyser.frequencyBinCount);
const bars = document.querySelectorAll('#waveform .wave-bar');
function draw() {
if (!analyser) return;
analyser.getByteFrequencyData(data);
bars.forEach((bar, i) => {
const val = recPaused ? 6 : Math.max(6, Math.min(34, (data[i % data.length] / 255) * 34));
bar.style.height = val + 'px';
});
waveAnimFrame = requestAnimationFrame(draw);
}
draw();
} catch (e) {}
}
function togglePauseRecording() {
if (!mediaRecorder) return;
if (mediaRecorder.state === 'recording') {
mediaRecorder.pause();
recPaused = true;
document.getElementById('btnPauseRec').textContent = '▶ متابعة التسجيل';
} else if (mediaRecorder.state === 'paused') {
mediaRecorder.resume();
recPaused = false;
document.getElementById('btnPauseRec').textContent = '⏸ إيقاف مؤقت';
}
}
function stopRecording() {
if (mediaRecorder && mediaRecorder.state !== 'inactive') mediaRecorder.stop();
}
function cleanupRecorder() {
clearInterval(recTimerInterval);
cancelAnimationFrame(waveAnimFrame);
if (recStream) { recStream.getTracks().forEach(t => t.stop()); recStream = null; }
if (audioCtx) { audioCtx.close().catch(() => {}); audioCtx = null; analyser = null; }
document.getElementById('btnStartRec').classList.remove('hidden');
document.getElementById('btnPauseRec').classList.add('hidden');
document.getElementById('btnStopRec').classList.add('hidden');
document.getElementById('waveform').classList.remove('recording');
document.getElementById('recTimer').textContent = '00:00';
document.querySelectorAll('#waveform .wave-bar').forEach(b => b.style.height = '8px');
}
function hideFloatingMiniPlayer() {
const bar = document.getElementById('floatingMiniPlayer');
if (bar) bar.classList.add('hidden');
document.body.classList.remove('has-mini-player');
}
function updateFloatingMiniPlayer(item, isPlaying) {
const bar = document.getElementById('floatingMiniPlayer');
if (!bar || !item) return;
bar.classList.remove('hidden');
document.body.classList.add('has-mini-player');
document.getElementById('miniPlayerTitle').textContent = item.title;
document.getElementById('miniPlayBtn').textContent = isPlaying ? '⏸' : '▶';
if (currentAudioObj) {
document.getElementById('miniSpeedBtn').textContent = formatPlaybackSpeedLabel(currentAudioObj.playbackRate || 1);
}
}
function toggleMiniPlayerPlayPause() {
if (currentPlayingId) togglePlayAudio(currentPlayingId);
}
function seekMiniPlayer(percent) {
if (currentPlayingId) seekAudio(currentPlayingId, percent);
}
function cycleMiniPlayerSpeed() {
if (!currentAudioObj || !currentPlayingId) return;
const quickSpeeds = [1, 1.25, 1.5, 1.75, 2];
const cur = Math.round((currentAudioObj.playbackRate || 1) * 100) / 100;
const next = quickSpeeds.find(s => s > cur + 0.01) || quickSpeeds[0];
currentPlaybackRate = next;
currentAudioObj.defaultPlaybackRate = next;
currentAudioObj.playbackRate = next;
const msb = document.getElementById('miniSpeedBtn');
if (msb) msb.textContent = formatPlaybackSpeedLabel(next);
syncAudioSpeedControlsUI(currentPlayingId, next);
updateMediaSessionPositionState(currentAudioObj);
}
function updateMediaSessionPositionState(audio) {
if (!audio || !('mediaSession' in navigator) || typeof navigator.mediaSession.setPositionState !== 'function') return;
try {
if (isFinite(audio.duration) && audio.duration > 0) {
navigator.mediaSession.setPositionState({
duration: audio.duration,
playbackRate: audio.playbackRate || 1,
position: Math.max(0, Math.min(audio.duration, audio.currentTime || 0))
});
}
} catch (e) {}
}
function saveCurrentAudioSnapshot() {
if (!currentAudioObj || !currentPlayingId) return;
const t = currentAudioObj.currentTime || 0;
const d = isFinite(currentAudioObj.duration) ? currentAudioObj.duration : 0;
if (t > 2) {
audioProgressMap[currentPlayingId] = { time: t, duration: d, updatedAt: Date.now() };
saveAudioProgressState();
}
}
function configureAudioSessionPlayback() {
try {
if (typeof navigator !== 'undefined' && navigator.audioSession && 'type' in navigator.audioSession) {
navigator.audioSession.type = 'playback';
}
} catch (e) {}
}
function cancelAudioFocusRetries() {
clearTimeout(audioFocusRetryTimer);
audioFocusRetryTimer = null;
audioFocusRetryCount = 0;
}
function scheduleAudioFocusRecovery(id, audio) {
if (audioUserPaused || !audio || audio.ended) return;
if (currentPlayingId !== id || currentAudioObj !== audio) return;
const retryDelays = [450, 1200, 2400];
if (audioFocusRetryCount >= retryDelays.length) return;
const delay = retryDelays[audioFocusRetryCount++];
clearTimeout(audioFocusRetryTimer);
audioFocusRetryTimer = setTimeout(() => {
if (audioUserPaused || currentPlayingId !== id || currentAudioObj !== audio || !audio.paused || audio.ended) return;
configureAudioSessionPlayback();
audio.muted = false;
audio.volume = 1;
const p = audio.play();
if (p && typeof p.then === 'function') {
p.then(() => {
if (currentPlayingId === id && currentAudioObj === audio) {
cancelAudioFocusRetries();
updateMediaSessionPositionState(audio);
}
}).catch(() => {
scheduleAudioFocusRecovery(id, audio);
});
}
}, delay);
}
function stopAnyAudio() {
audioUserPaused = true;
cancelAudioFocusRetries();
clearTimeout(audioWatchdogTimer);
audioWatchdogTimer = null;
audioRequestSeq++;
if (currentAudioObj) {
saveCurrentAudioSnapshot();
try { currentAudioObj.pause(); } catch (e) {}
if (currentPlayingId) {
getAllMatchingEls('playBtn-' + currentPlayingId).forEach(btn => { btn.textContent = '▶'; });
}
currentAudioObj = null;
currentPlayingId = null;
currentAudioUrl = '';
}
if (window._activeAudioBlobUrl) {
try { URL.revokeObjectURL(window._activeAudioBlobUrl); } catch (e) {}
window._activeAudioBlobUrl = null;
}
endAudioHold2x();
if (abLoopState.itemId) abLoopState = { itemId: null, a: null, b: null };
if ('mediaSession' in navigator) {
try { navigator.mediaSession.playbackState = 'none'; } catch (e) {}
}
hideFloatingMiniPlayer();
}
function createCleanAudioElement(withCors = false) {
const el = document.createElement('audio');
el.id = 'luminaPersistentBgAudio';
el.setAttribute('playsinline', '');
el.setAttribute('webkit-playsinline', '');
el.preload = 'auto';
if (withCors) el.crossOrigin = 'anonymous';
el.style.cssText = 'position:fixed;width:1px;height:1px;opacity:0.001;pointer-events:none;left:-9999px;top:-9999px;';
document.body.appendChild(el);
return el;
}
function getPersistentAudioElement(needFreshNative = false) {
if (needFreshNative && bgAudioElement) {
try { bgAudioElement.pause(); } catch (e) {}
try { bgAudioElement.removeAttribute('src'); bgAudioElement.load(); } catch (e) {}
try { bgAudioElement.remove(); } catch (e) {}
bgAudioElement = null;
boostConnectedToEl = null;
}
if (!bgAudioElement) {
bgAudioElement = createCleanAudioElement(false);
}
return bgAudioElement;
}
function attachVoiceBoostChain(audioEl) {
if (!voiceBoostEnabled || !audioEl) return;
try {
const src = audioEl.currentSrc || audioEl.src || '';
const isLocalOrSameOrigin = src.startsWith('blob:') || src.startsWith(window.location.origin) || src.startsWith('./');
if (!isLocalOrSameOrigin && !audioEl.crossOrigin) {
voiceBoostEnabled = false;
if (boostConnectedToEl === audioEl) detachVoiceBoostToNative();
showToast('وضوح الصوت يعمل مع الريكوردات المحفوظة أوفلاين أو المحلية');
return;
}
if (!boostAudioCtx) {
boostAudioCtx = new (window.AudioContext || window.webkitAudioContext)();
boostAudioCtx.onstatechange = () => {
if (boostAudioCtx && boostAudioCtx.state === 'interrupted' && currentAudioObj && !currentAudioObj.paused) {
voiceBoostEnabled = false;
detachVoiceBoostToNative();
}
};
}
if (boostAudioCtx.state === 'suspended') boostAudioCtx.resume().catch(() => {});
if (boostConnectedToEl !== audioEl) {
const srcNode = boostAudioCtx.createMediaElementSource(audioEl);
boostFilterNode = boostAudioCtx.createBiquadFilter();
boostFilterNode.type = 'peaking';
boostFilterNode.frequency.value = 2400;
boostFilterNode.Q.value = 1.2;
boostGainNode = boostAudioCtx.createGain();
srcNode.connect(boostFilterNode);
boostFilterNode.connect(boostGainNode);
boostGainNode.connect(boostAudioCtx.destination);
boostConnectedToEl = audioEl;
}
if (boostFilterNode) boostFilterNode.gain.value = 8;
if (boostGainNode) boostGainNode.gain.value = 1.45;
} catch (e) {}
}
function detachVoiceBoostToNative() {
if (!currentAudioObj || !currentPlayingId || boostConnectedToEl !== currentAudioObj) return;
const id = currentPlayingId;
const item = allItemsById.get(id);
const savedTime = currentAudioObj.currentTime || 0;
const savedRate = currentAudioObj.playbackRate || 1;
const wasPlaying = !currentAudioObj.paused;
const activeSrc = currentAudioUrl || currentAudioObj.currentSrc || currentAudioObj.src;
if (!item || !activeSrc) return;
const fresh = getPersistentAudioElement(true);
currentAudioObj = fresh;
bindAudioElementLifecycle(fresh, item, [activeSrc], () => 0);
fresh.src = activeSrc;
fresh.playbackRate = savedRate;
fresh.load();
const applySeekAndPlay = () => {
if (savedTime > 0 && isFinite(fresh.duration) && savedTime < fresh.duration - 1) {
try { fresh.currentTime = savedTime; } catch (e) {}
}
fresh.playbackRate = savedRate;
if (wasPlaying) fresh.play().catch(() => {});
};
if (fresh.readyState >= 1) applySeekAndPlay();
else fresh.addEventListener('loadedmetadata', applySeekAndPlay, { once: true });
}
function bindAudioElementLifecycle(audio, item, audioCandidates, getSrcIdx, setSrcIdx) {
const id = item.id;
let lastSaveTick = 0;
audio.onerror = () => {
if (currentPlayingId !== id || currentAudioObj !== audio) return;
const idx = typeof getSrcIdx === 'function' ? getSrcIdx() : 0;
if (idx + 1 < audioCandidates.length && typeof setSrcIdx === 'function') {
const nextIdx = idx + 1;
setSrcIdx(nextIdx);
currentAudioUrl = audioCandidates[nextIdx];
audio.src = currentAudioUrl;
audio.load();
audio.play().catch(() => {});
}
};
audio.onplay = () => {
if (currentPlayingId !== id || currentAudioObj !== audio) return;
audioUserPaused = false;
cancelAudioFocusRetries();
configureAudioSessionPlayback();
audio.muted = false;
audio.volume = 1;
if (Math.abs((audio.playbackRate || 1) - currentPlaybackRate) > 0.01) {
audio.playbackRate = currentPlaybackRate;
}
if (boostAudioCtx && boostAudioCtx.state === 'suspended') {
boostAudioCtx.resume().catch(() => {});
}
getAllMatchingEls('playBtn-' + id).forEach(b => { b.textContent = '⏸'; });
updateFloatingMiniPlayer(item, true);
if ('mediaSession' in navigator) {
try { navigator.mediaSession.playbackState = 'playing'; } catch (e) {}
}
updateMediaSessionPositionState(audio);
};
audio.onpause = () => {
if (currentPlayingId !== id || currentAudioObj !== audio) return;
saveCurrentAudioSnapshot();
getAllMatchingEls('playBtn-' + id).forEach(b => { b.textContent = '▶'; });
updateFloatingMiniPlayer(item, false);
if ('mediaSession' in navigator) {
try { navigator.mediaSession.playbackState = 'paused'; } catch (e) {}
}
updateMediaSessionPositionState(audio);
if (!audioUserPaused && !audio.ended) {
scheduleAudioFocusRecovery(id, audio);
}
};
audio.onratechange = () => {
if (currentPlayingId !== id || currentAudioObj !== audio) return;
updateMediaSessionPositionState(audio);
};
audio.ontimeupdate = () => {
if (currentPlayingId !== id || currentAudioObj !== audio) return;
if (abLoopState.itemId === id && abLoopState.a !== null && abLoopState.b !== null) {
if (audio.currentTime >= abLoopState.b) audio.currentTime = abLoopState.a;
}
if (activeAudioClipPlay && activeAudioClipPlay.itemId === id && audio.currentTime >= activeAudioClipPlay.end) {
handleActiveClipEnded();
return;
}
updatePreviewAudioSyncTick(id, audio.currentTime);
const dur = isFinite(audio.duration) ? audio.duration : 0;
const pct = dur > 0 ? (audio.currentTime / dur) * 100 : 0;
const curSecStr = formatSeconds(audio.currentTime);
const timeTxt = `${curSecStr} / ${dur ? formatSeconds(dur) : (item.duration || '--:--')}`;
if (dur > 0) getAllMatchingEls('seek-' + id).forEach(seek => { seek.value = pct; });
if (audio._lastTimeTxt !== timeTxt) {
audio._lastTimeTxt = timeTxt;
getAllMatchingEls('time-' + id).forEach(timeEl => { timeEl.textContent = timeTxt; });
const miniTime = document.getElementById('miniTimeLabel');
if (miniTime) miniTime.textContent = curSecStr;
}
const miniSeek = document.getElementById('miniSeekBar');
const miniTopFill = document.getElementById('miniTopProgressFill');
if (dur > 0 && miniSeek) miniSeek.value = pct;
if (dur > 0 && miniTopFill) miniTopFill.style.width = pct.toFixed(2) + '%';
if (Math.abs(audio.currentTime - lastSaveTick) >= 4) {
lastSaveTick = audio.currentTime;
audioProgressMap[id] = { time: audio.currentTime, duration: dur, updatedAt: Date.now() };
saveAudioProgressState();
updateMediaSessionPositionState(audio);
}
};
audio.onended = () => {
if (currentPlayingId !== id || currentAudioObj !== audio) return;
audioUserPaused = true;
cancelAudioFocusRetries();
clearTimeout(audioWatchdogTimer);
audioWatchdogTimer = null;
getAllMatchingEls('playBtn-' + id).forEach(b => { b.textContent = '▶'; });
getAllMatchingEls('seek-' + id).forEach(s => { s.value = 0; });
delete audioProgressMap[id];
saveAudioProgressState();
currentPlayingId = null;
currentAudioObj = null;
currentAudioUrl = '';
if ('mediaSession' in navigator) {
try { navigator.mediaSession.playbackState = 'none'; } catch (e) {}
}
if (audioPlayQueue.length > 0) {
const nextId = audioPlayQueue.shift();
updateMiniQueueUI();
if (currentSubject) renderSubjectLists();
const nextItem = allItemsById.get(nextId);
if (nextItem) {
showToast(`تشغيل التالي: ${nextItem.title}`);
setTimeout(() => togglePlayAudio(nextId), 250);
return;
}
}
hideFloatingMiniPlayer();
};
}
function resumeCurrentAudioSafely(rewindSeconds = 3) {
if (!currentAudioObj || !currentPlayingId) return;
audioUserPaused = false;
cancelAudioFocusRetries();
configureAudioSessionPlayback();
const id = currentPlayingId;
const item = allItemsById.get(id);
const audio = currentAudioObj;
if (!item) return;
if (boostConnectedToEl === audio && (!voiceBoostEnabled || (document.hidden && boostAudioCtx && boostAudioCtx.state !== 'running'))) {
voiceBoostEnabled = false;
detachVoiceBoostToNative();
if (currentAudioObj) currentAudioObj.play().catch(() => {});
return;
}
audio.muted = false;
audio.volume = 1;
if (boostAudioCtx && boostAudioCtx.state === 'suspended') {
boostAudioCtx.resume().catch(() => {});
}
const savedFallback = (audioProgressMap[id] && audioProgressMap[id].time) ? audioProgressMap[id].time : 0;
const baseTime = (audio.currentTime > 0 ? audio.currentTime : savedFallback);
const targetTime = (rewindSeconds > 0 && baseTime > rewindSeconds) ? Math.max(0, baseTime - rewindSeconds) : baseTime;
const activeSrc = currentAudioUrl || audio.currentSrc || audio.src;
const savedRate = currentPlaybackRate || audio.playbackRate || 1;
const reloadSameElementAndPlay = () => {
if (currentPlayingId !== id || currentAudioObj !== audio || !activeSrc) return;
audio.src = activeSrc;
audio.muted = false;
audio.volume = 1;
audio.defaultPlaybackRate = savedRate;
audio.playbackRate = savedRate;
audio.load();
const seekOnce = () => {
if (currentPlayingId !== id || currentAudioObj !== audio) return;
if (targetTime > 0 && isFinite(audio.duration) && targetTime < audio.duration - 1) {
try { audio.currentTime = targetTime; } catch (e) {}
}
audio.playbackRate = savedRate;
updateMediaSessionPositionState(audio);
};
audio.addEventListener('loadedmetadata', seekOnce, { once: true });
audio.play().catch(() => {
audio.addEventListener('canplay', () => {
if (currentPlayingId === id && currentAudioObj === audio) audio.play().catch(() => {});
}, { once: true });
});
};
if (!activeSrc || audio.error || audio.readyState < 2 || audio.networkState === 3) {
reloadSameElementAndPlay();
return;
}
const startPosBeforePlay = audio.currentTime;
const playPromise = audio.play();
if (playPromise && typeof playPromise.then === 'function') {
playPromise.then(() => {
if (currentPlayingId !== id || currentAudioObj !== audio) return;
audio.muted = false;
audio.volume = 1;
audio.playbackRate = savedRate;
if (rewindSeconds > 0 && targetTime < startPosBeforePlay - 0.3 && isFinite(audio.duration)) {
try { audio.currentTime = targetTime; } catch (e) {}
}
updateMediaSessionPositionState(audio);
clearTimeout(audioWatchdogTimer);
const checkPos = audio.currentTime;
audioWatchdogTimer = setTimeout(() => {
if (currentPlayingId !== id || currentAudioObj !== audio || audio.paused) return;
if (audio.readyState < 2 || (Math.abs(audio.currentTime - checkPos) < 0.05 && audio.readyState < 3)) {
reloadSameElementAndPlay();
}
}, 900);
}).catch(() => {
reloadSameElementAndPlay();
});
}
}
async function togglePlayAudio(id) {
const item = allItemsById.get(id);
if (!item) return;
document.querySelectorAll('video.studio-video-el').forEach(v => { try { if (!v.paused) v.pause(); } catch (e) {} });
if (currentPlayingId === id && currentAudioObj) {
if (currentAudioObj.paused) {
audioUserPaused = false;
resumeCurrentAudioSafely(3);
} else {
audioUserPaused = true;
cancelAudioFocusRetries();
clearTimeout(audioWatchdogTimer);
currentAudioObj.pause();
saveCurrentAudioSnapshot();
}
return;
}
stopAnyAudio();
audioUserPaused = false;
configureAudioSessionPlayback();
const reqSeq = ++audioRequestSeq;
let audioCandidates = [];
const offlineEntry = await dbGetOfflineItem(id);
if (reqSeq !== audioRequestSeq) return;
if (offlineEntry && offlineEntry.blob) {
if (window._activeAudioBlobUrl) URL.revokeObjectURL(window._activeAudioBlobUrl);
const blobUrl = URL.createObjectURL(offlineEntry.blob);
window._activeAudioBlobUrl = blobUrl;
audioCandidates = [blobUrl];
} else if (item.isGitHub && item.remoteUrl) {
audioCandidates = getCandidateUrlsForItem(item);
if (!audioCandidates.length) audioCandidates = [item.remoteUrl];
} else if (item.blob) {
if (window._activeAudioBlobUrl) URL.revokeObjectURL(window._activeAudioBlobUrl);
const blobUrl = URL.createObjectURL(item.blob);
window._activeAudioBlobUrl = blobUrl;
audioCandidates = [blobUrl];
} else {
return;
}
let audioSrcIdx = 0;
const firstAudioSrc = audioCandidates[0] || '';
const firstIsLocalOrSameOrigin = firstAudioSrc.startsWith('blob:') || firstAudioSrc.startsWith(window.location.origin) || firstAudioSrc.startsWith('./');
if (voiceBoostEnabled && !firstIsLocalOrSameOrigin) {
voiceBoostEnabled = false;
showToast('تم إيقاف مضاعف الصوت تلقائياً للتشغيل السحابي السلس');
}
const needFresh = !!boostConnectedToEl && (!voiceBoostEnabled || !firstIsLocalOrSameOrigin);
const audio = getPersistentAudioElement(needFresh);
currentAudioObj = audio;
currentPlayingId = id;
currentAudioUrl = audioCandidates[0];
bindAudioElementLifecycle(audio, item, audioCandidates, () => audioSrcIdx, (v) => { audioSrcIdx = v; });
audio.muted = false;
audio.volume = 1;
audio.src = currentAudioUrl;
audio.load();
if (voiceBoostEnabled) attachVoiceBoostChain(audio);
const speedBoxEl = getAllMatchingEls('speeds-' + id)[0];
const boxSpeed = speedBoxEl ? parseFloat(speedBoxEl.dataset.selectedSpeed || '1') : 1;
currentPlaybackRate = (isFinite(boxSpeed) && boxSpeed >= 0.5 && boxSpeed <= 2.5) ? boxSpeed : 1;
audio.defaultPlaybackRate = currentPlaybackRate;
audio.playbackRate = currentPlaybackRate;
getAllMatchingEls('playBtn-' + id).forEach(btn => { btn.textContent = '⏳'; });
updateFloatingMiniPlayer(item, true);
const savedPos = audioProgressMap[id];
audio.onloadedmetadata = () => {
if (currentPlayingId !== id || currentAudioObj !== audio) return;
if (savedPos && (savedPos.forceSeek || savedPos.time > 3) && isFinite(audio.duration) && savedPos.time < audio.duration - 2) {
try { audio.currentTime = savedPos.time; } catch (e) {}
if (savedPos.forceSeek) delete savedPos.forceSeek;
}
audio.playbackRate = currentPlaybackRate;
if (isFinite(audio.duration) && audio.duration > 0) updateAudioSeekMarkers(id, audio.duration);
updateMediaSessionPositionState(audio);
};
if ('mediaSession' in navigator) {
try {
const sub = SUBJECTS_BY_ID[item.subject];
navigator.mediaSession.metadata = new MediaMetadata({
title: item.title,
artist: sub ? sub.name : 'Lumina Dental',
album: 'Lumina 26-27'
});
navigator.mediaSession.playbackState = 'playing';
navigator.mediaSession.setActionHandler('play', () => {
if (currentPlayingId === id && currentAudioObj) resumeCurrentAudioSafely(2);
});
navigator.mediaSession.setActionHandler('pause', () => {
if (currentPlayingId === id && currentAudioObj) {
audioUserPaused = true;
cancelAudioFocusRetries();
clearTimeout(audioWatchdogTimer);
currentAudioObj.pause();
}
});
navigator.mediaSession.setActionHandler('stop', () => { stopAnyAudio(); });
navigator.mediaSession.setActionHandler('seekbackward', (d) => {
if (currentAudioObj) {
currentAudioObj.currentTime = Math.max(0, currentAudioObj.currentTime - (d.seekOffset || 10));
updateMediaSessionPositionState(currentAudioObj);
}
});
navigator.mediaSession.setActionHandler('seekforward', (d) => {
if (currentAudioObj) {
currentAudioObj.currentTime = Math.min(currentAudioObj.duration || 99999, currentAudioObj.currentTime + (d.seekOffset || 10));
updateMediaSessionPositionState(currentAudioObj);
}
});
navigator.mediaSession.setActionHandler('seekto', (d) => {
if (currentAudioObj && d && isFinite(d.seekTime)) {
currentAudioObj.currentTime = Math.max(0, Math.min(currentAudioObj.duration || 99999, d.seekTime));
updateMediaSessionPositionState(currentAudioObj);
}
});
} catch (e) {}
}
const tryPlayCandidate = () => {
if (reqSeq !== audioRequestSeq || currentPlayingId !== id || currentAudioObj !== audio) return;
audio.play().then(() => {
getAllMatchingEls('playBtn-' + id).forEach(b => { b.textContent = '⏸'; });
updateFloatingMiniPlayer(item, true);
updateMediaSessionPositionState(audio);
}).catch(() => {
if (currentPlayingId === id && currentAudioObj === audio && audioSrcIdx + 1 < audioCandidates.length) {
audioSrcIdx++;
currentAudioUrl = audioCandidates[audioSrcIdx];
audio.src = currentAudioUrl;
audio.load();
tryPlayCandidate();
return;
}
getAllMatchingEls('playBtn-' + id).forEach(b => { b.textContent = '▶'; });
hideFloatingMiniPlayer();
showToast('تعذر تشغيل الصوت مباشرة، جرّب زر التحميل');
});
};
tryPlayCandidate();
}
function seekAudio(id, percent) {
if (currentPlayingId === id && currentAudioObj && isFinite(currentAudioObj.duration)) {
currentAudioObj.currentTime = (percent / 100) * currentAudioObj.duration;
updateMediaSessionPositionState(currentAudioObj);
}
}
function skipAudio(id, delta) {
if (currentPlayingId === id && currentAudioObj) {
currentAudioObj.currentTime = Math.max(0, Math.min(currentAudioObj.duration || 99999, currentAudioObj.currentTime + delta));
updateMediaSessionPositionState(currentAudioObj);
}
}
function formatPlaybackSpeedLabel(speed) {
const clean = Math.round(Number(speed) * 100) / 100;
return clean + 'x';
}
function syncAudioSpeedControlsUI(id, speed) {
const clean = Math.max(0.5, Math.min(2.5, Math.round(Number(speed) * 100) / 100));
const pct = (((clean - 0.5) / 2.0) * 100).toFixed(1) + '%';
const label = formatPlaybackSpeedLabel(clean);
getAllMatchingEls('speeds-' + id).forEach(box => {
box.dataset.selectedSpeed = String(clean);
box.querySelectorAll('.yt-speed-preset').forEach(b => {
b.classList.toggle('active', Math.abs(parseFloat(b.dataset.sp) - clean) < 0.01);
});
});
getAllMatchingEls('speedVal-' + id).forEach(badge => {
badge.textContent = label;
});
getAllMatchingEls('speedSlider-' + id).forEach(slider => {
slider.value = String(clean);
slider.style.setProperty('--sp-pct', pct);
});
}
let mediaSessionSpeedTimer = null;
function setAudioSpeed(id, speed) {
const parsed = parseFloat(speed);
const clean = isFinite(parsed) ? Math.max(0.5, Math.min(2.5, Math.round(parsed * 100) / 100)) : 1;
syncAudioSpeedControlsUI(id, clean);
if (currentPlayingId === id && currentAudioObj) {
currentPlaybackRate = clean;
currentAudioObj.defaultPlaybackRate = clean;
if (Math.abs(currentAudioObj.playbackRate - clean) > 0.001) {
currentAudioObj.playbackRate = clean;
}
const msb = document.getElementById('miniSpeedBtn');
if (msb) msb.textContent = formatPlaybackSpeedLabel(clean);
clearTimeout(mediaSessionSpeedTimer);
const audioRef = currentAudioObj;
mediaSessionSpeedTimer = setTimeout(() => {
if (currentAudioObj === audioRef) updateMediaSessionPositionState(audioRef);
}, 160);
}
}
function stepAudioSpeed(id, delta) {
const box = getAllMatchingEls('speeds-' + id)[0];
const cur = (currentPlayingId === id && currentAudioObj)
? (currentAudioObj.playbackRate || currentPlaybackRate || 1)
: (box ? parseFloat(box.dataset.selectedSpeed || '1') : 1);
const next = Math.max(0.5, Math.min(2.5, Math.round((cur + delta) * 100) / 100));
setAudioSpeed(id, next);
}
function handleAudioUpload(e) {
if (guardTouchLock()) { if (e && e.target && 'value' in e.target) e.target.value = ''; return; }
const file = e.target && e.target.files && e.target.files[0];
if (e && e.target && 'value' in e.target) e.target.value = '';
if (!file) return;
const mime = file.type || guessMimeFromName(file.name) || 'audio/mpeg';
const isVid = mime.startsWith('video/') || isVideoFilename(file.name);
pendingItem = { kind: 'recordings', blob: file, mimeType: mime, size: file.size, fileName: file.name, duration: '' };
document.getElementById('metaModalTitle').textContent = isVid ? 'حفظ فيديو في الريكوردات' : 'حفظ ملف صوتي شخصي';
document.getElementById('metaTitleInput').value = file.name.replace(/\.[^/.]+$/, '');
openModal('metaModal');
}
async function handleDocUpload(e) {
if (guardTouchLock()) { if (e && e.target && 'value' in e.target) e.target.value = ''; return; }
const files = Array.from((e && e.target && e.target.files) || []);
if (e && e.target && 'value' in e.target) e.target.value = '';
if (!files.length) return;
if (files.length === 1) {
const file = files[0];
const mime = file.type || guessMimeFromName(file.name);
const isVid = mime.startsWith('video/') || isVideoFilename(file.name);
pendingItem = { kind: isVid ? 'recordings' : 'files', blob: file, mimeType: mime, size: file.size, fileName: file.name };
document.getElementById('metaModalTitle').textContent = isVid ? 'حفظ فيديو في الريكوردات' : 'حفظ الملف الشخصي';
document.getElementById('metaTitleInput').value = file.name.replace(/\.[^/.]+$/, '');
openModal('metaModal');
} else {
for (const file of files) {
const mime = file.type || guessMimeFromName(file.name);
const isVid = mime.startsWith('video/') || isVideoFilename(file.name);
await dbAddItem({
id: 'item-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6),
vaultId: currentVaultId,
subject: currentSubject,
kind: isVid ? 'recordings' : 'files',
title: file.name.replace(/\.[^/.]+$/, ''),
tag: 'محاضرة',
blob: file,
mimeType: mime,
size: file.size,
fileName: file.name,
isLink: false,
createdAt: Date.now()
});
}
await refreshLocalData();
showToast(`تم حفظ ${files.length} ملفات على جهازك`);
}
}
async function confirmPendingItem() {
if (guardTouchLock()) return;
if (!pendingItem) return;
const title = document.getElementById('metaTitleInput').value.trim() || pendingItem.fileName || 'بدون عنوان';
const tag = document.getElementById('metaTagSelect').value;
await dbAddItem({
id: 'item-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6),
vaultId: currentVaultId,
subject: currentSubject,
kind: pendingItem.kind,
title,
tag,
blob: pendingItem.blob,
mimeType: pendingItem.mimeType,
size: pendingItem.size,
duration: pendingItem.duration || '',
fileName: pendingItem.fileName,
isLink: false,
createdAt: Date.now()
});
pendingItem = null;
closeModal('metaModal');
await refreshLocalData();
showToast('تم الحفظ على جهازك بنجاح');
}
function cancelPendingItem() { pendingItem = null; closeModal('metaModal'); }
function openLinkModal(target) {
linkTargetTab = target;
document.getElementById('linkModalTitle').textContent = target === 'recordings' ? 'إضافة رابط ريكورد أو فيديو' : 'إضافة رابط ملف خارجي';
document.getElementById('linkTitleInput').value = '';
document.getElementById('linkUrlInput').value = '';
openModal('linkModal');
}
async function saveExternalLink() {
if (guardTouchLock()) return;
const title = document.getElementById('linkTitleInput').value.trim();
let url = document.getElementById('linkUrlInput').value.trim();
const tag = document.getElementById('linkTagSelect').value;
if (!title || !url) { showToast('يرجى إدخال العنوان والرابط'); return; }
const safeUrl = sanitizeHttpUrl(url);
if (!safeUrl) { showToast('الرابط غير صالح — يجب أن يبدأ بـ https:// أو http://'); return; }
url = safeUrl;
const targetKind = extractEmbeddableVideoInfo(url) ? 'recordings' : linkTargetTab;
await dbAddItem({
id: 'link-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6),
vaultId: currentVaultId,
subject: currentSubject,
kind: targetKind,
title,
tag,
url,
isLink: true,
createdAt: Date.now()
});
closeModal('linkModal');
await refreshLocalData();
showToast('تمت إضافة الرابط بنجاح');
}
let pdfDarkInvertActive = false;
let distractionFreeActive = false;
let activePreviewController = null;
let activePreviewItemId = null;
let activePreviewEngine = 'fast';
let pdfJsLoadPromise = null;
let pdfPagesMemoryMap = {};
const ramFileCache = new Map();
const RAM_CACHE_MAX_ITEMS = 6;
const RAM_CACHE_MAX_BYTES = 75 * 1024 * 1024;
function loadPdfPagesMemory() {
try { pdfPagesMemoryMap = sanitizePlainObject(JSON.parse(localStorage.getItem('lumina_pdf_pages_v1') || '{}')); } catch (e) { pdfPagesMemoryMap = {}; }
}
function getSavedPdfMeta(id) {
const entry = pdfPagesMemoryMap[id];
if (typeof entry === 'number' && isFinite(entry) && entry >= 1) {
return { page: Math.round(entry), total: 0, updatedAt: 0 };
}
if (entry && typeof entry === 'object' && isFinite(Number(entry.page)) && Number(entry.page) >= 1) {
return {
page: Math.round(Number(entry.page)),
total: Math.max(0, Math.round(Number(entry.total) || 0)),
updatedAt: isFinite(Number(entry.updatedAt)) ? Number(entry.updatedAt) : 0
};
}
return { page: 0, total: 0, updatedAt: 0 };
}
function getSavedPdfPage(id) {
return getSavedPdfMeta(id).page;
}
function savePdfPage(id, pageNum, totalPages = 0) {
if (!id || !pageNum || pageNum < 1) return;
const prev = getSavedPdfMeta(id);
pdfPagesMemoryMap[id] = {
page: Math.round(pageNum),
total: totalPages > 0 ? Math.round(totalPages) : prev.total,
updatedAt: Date.now()
};
safeStorageSet('lumina_pdf_pages_v1', JSON.stringify(pdfPagesMemoryMap));
}
function normalizePdfSearchText(str) {
return String(str || '')
.toLowerCase()
.replace(/[\u064B-\u065F\u0670]/g, '')
.replace(/[أإآ]/g, 'ا')
.replace(/ى/g, 'ي')
.replace(/ة/g, 'ه')
.replace(/[\u0660-\u0669]/g, d => String(d.charCodeAt(0) - 0x0660))
.replace(/[\u06F0-\u06F9]/g, d => String(d.charCodeAt(0) - 0x06F0))
.replace(/\s+/g, ' ')
.trim();
}
function putInRamCache(id, bytes, mimeType) {
if (!bytes || bytes.byteLength > 35 * 1024 * 1024) return;
if (ramFileCache.has(id)) ramFileCache.delete(id);
ramFileCache.set(id, { bytes, mimeType });
let totalBytes = 0;
ramFileCache.forEach(v => { totalBytes += v.bytes.byteLength; });
while (ramFileCache.size > RAM_CACHE_MAX_ITEMS || totalBytes > RAM_CACHE_MAX_BYTES) {
const oldestKey = ramFileCache.keys().next().value;
if (!oldestKey || oldestKey === id) break;
totalBytes -= ramFileCache.get(oldestKey).bytes.byteLength;
ramFileCache.delete(oldestKey);
}
}
function getCandidateUrlsForItem(item) {
const urls = [];
const isGhPages = typeof window !== 'undefined' && window.location && window.location.hostname.endsWith('github.io');
if (isGhPages && item.pagesUrl) urls.push(item.pagesUrl);
if (item.jsdelivrUrl && (!item.size || item.size < 19 * 1024 * 1024)) urls.push(item.jsdelivrUrl);
if (item.remoteUrl) urls.push(item.remoteUrl);
return [...new Set(urls)];
}
function getPagesBaseUrl() {
if (typeof window === 'undefined' || !window.location) return '';
const cleanHref = window.location.href.split('#')[0].split('?')[0];
if (cleanHref.endsWith('/')) return cleanHref;
const lastSeg = cleanHref.slice(cleanHref.lastIndexOf('/') + 1);
if (lastSeg.includes('.')) return cleanHref.slice(0, cleanHref.lastIndexOf('/') + 1);
return cleanHref + '/';
}
function getBestPublicUrl(item) {
const isGhPages = typeof window !== 'undefined' && window.location && window.location.hostname.endsWith('github.io');
if (isGhPages && item.pagesUrl) {
try { return new URL(item.pagesUrl, getPagesBaseUrl()).href; } catch (e) {}
}
if (item.jsdelivrUrl && (!item.size || item.size < 19 * 1024 * 1024)) return item.jsdelivrUrl;
return item.remoteUrl || '';
}
function isUnexpectedHtmlPayload(url, contentType, bytes) {
const cleanUrl = String(url || '').split('?')[0].split('#')[0].toLowerCase();
if (cleanUrl.endsWith('.html') || cleanUrl.endsWith('.htm')) return false;
const ct = String(contentType || '').toLowerCase();
if (ct.includes('text/html') || ct.includes('application/xhtml')) return true;
if (bytes && bytes.byteLength >= 5) {
let head = '';
const lim = Math.min(1024, bytes.byteLength);
for (let i = 0; i < lim; i++) head += String.fromCharCode(bytes[i]);
const trimmed = head.trimStart().toLowerCase();
if (trimmed.startsWith('<!doctype html') || trimmed.startsWith('<html')) return true;
if (cleanUrl.endsWith('.pdf') && !head.includes('%PDF-')) return true;
}
return false;
}
async function fetchBytesWithProgress(url, onProgress, signal) {
const STALL_MS = 25000;
const ctrl = new AbortController();
let stallTimer = null;
const resetStall = () => {
clearTimeout(stallTimer);
stallTimer = setTimeout(() => ctrl.abort(), STALL_MS);
};
const onExternalAbort = () => ctrl.abort();
if (signal) {
if (signal.aborted) throw new DOMException('Aborted', 'AbortError');
signal.addEventListener('abort', onExternalAbort, { once: true });
}
let reader = null;
try {
resetStall();
const res = await fetch(url, { signal: ctrl.signal });
if (!res.ok) throw new Error('HTTP ' + res.status);
const resCt = res.headers.get('content-type') || '';
if (isUnexpectedHtmlPayload(url, resCt, null)) throw new Error('Unexpected HTML response');
const total = parseInt(res.headers.get('content-length') || '0', 10);
if (!res.body || !res.body.getReader) {
clearTimeout(stallTimer);
stallTimer = setTimeout(() => ctrl.abort(), Math.max(STALL_MS, 90000));
const buf = await res.arrayBuffer();
const outBytes = new Uint8Array(buf);
if (isUnexpectedHtmlPayload(url, resCt, outBytes)) throw new Error('Unexpected HTML payload');
if (onProgress) onProgress(100);
return outBytes;
}
reader = res.body.getReader();
const chunks = [];
let loaded = 0;
while (true) {
resetStall();
const { done, value } = await reader.read();
if (done) break;
chunks.push(value);
loaded += value.byteLength;
if (onProgress && total > 0) {
onProgress(Math.min(99, Math.round((loaded / total) * 100)));
}
}
const merged = new Uint8Array(loaded);
let offset = 0;
for (const c of chunks) {
merged.set(c, offset);
offset += c.byteLength;
}
if (isUnexpectedHtmlPayload(url, resCt, merged)) throw new Error('Unexpected HTML payload');
if (onProgress) onProgress(100);
return merged;
} catch (err) {
if (reader) { try { reader.cancel().catch(() => {}); } catch (e) {} }
throw err;
} finally {
clearTimeout(stallTimer);
if (signal) signal.removeEventListener('abort', onExternalAbort);
}
}
async function fetchFirstAvailableBytes(urls, onProgress, signal) {
const list = Array.isArray(urls) ? urls.filter(Boolean) : [];
if (!list.length) throw new Error('No URLs');
if (list.length === 1) return await fetchBytesWithProgress(list[0], onProgress, signal);
return await new Promise((resolve, reject) => {
let settled = false;
let failures = 0;
let mirrorsLaunched = false;
let bestPct = 0;
const controllers = [];
let hedgeTimer = null;
const reportProgress = (pct) => {
if (settled || !onProgress) return;
if (pct > bestPct) {
bestPct = pct;
onProgress(pct);
}
};
const cleanupAll = (winnerCtrl) => {
clearTimeout(hedgeTimer);
controllers.forEach(c => {
if (c !== winnerCtrl) {
try { c.abort(); } catch (e) {}
}
});
};
if (signal) {
if (signal.aborted) { reject(new DOMException('Aborted', 'AbortError')); return; }
signal.addEventListener('abort', () => {
if (!settled) {
settled = true;
cleanupAll(null);
reject(new DOMException('Aborted', 'AbortError'));
}
}, { once: true });
}
const launchCandidate = (url) => {
const ctrl = new AbortController();
controllers.push(ctrl);
fetchBytesWithProgress(url, reportProgress, ctrl.signal)
.then((b) => {
if (!settled && b && b.byteLength > 0) {
settled = true;
cleanupAll(ctrl);
resolve(b);
}
})
.catch((e) => {
failures++;
if (!settled && !mirrorsLaunched) {
launchMirrors();
}
if (!settled && failures >= list.length) {
settled = true;
cleanupAll(null);
reject(e || new Error('All mirrors failed'));
}
});
};
const launchMirrors = () => {
if (mirrorsLaunched || settled) return;
mirrorsLaunched = true;
clearTimeout(hedgeTimer);
list.slice(1).forEach(u => launchCandidate(u));
};
launchCandidate(list[0]);
hedgeTimer = setTimeout(launchMirrors, 1800);
});
}
async function loadItemBytesFast(item, onProgress, signal) {
if (ramFileCache.has(item.id)) {
if (onProgress) onProgress(100);
return ramFileCache.get(item.id).bytes;
}
const offlineEntry = await dbGetOfflineItem(item.id);
const localBlob = (offlineEntry && offlineEntry.blob) ? offlineEntry.blob : item.blob;
if (localBlob) {
const buf = await localBlob.arrayBuffer();
const bytes = new Uint8Array(buf);
putInRamCache(item.id, bytes, item.mimeType);
if (onProgress) onProgress(100);
return bytes;
}
const candidates = getCandidateUrlsForItem(item);
const bytes = await fetchFirstAvailableBytes(candidates, onProgress, signal);
putInRamCache(item.id, bytes, item.mimeType);
return bytes;
}
function ensurePdfJsLoaded() {
if (window.pdfjsLib) return Promise.resolve(window.pdfjsLib);
if (pdfJsLoadPromise) return pdfJsLoadPromise;
const loadScript = (src, workerSrc) => new Promise((resolve, reject) => {
const s = document.createElement('script');
s.src = src;
s.async = true;
s.onload = () => {
if (window.pdfjsLib) {
window.pdfjsLib.GlobalWorkerOptions.workerSrc = workerSrc;
resolve(window.pdfjsLib);
} else {
reject(new Error('pdfjsLib missing'));
}
};
s.onerror = () => reject(new Error('Script load failed: ' + src));
document.head.appendChild(s);
});
pdfJsLoadPromise = loadScript(
'https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.min.js',
'https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.worker.min.js'
).catch(() => loadScript(
'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js',
'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js'
)).catch(err => {
pdfJsLoadPromise = null;
throw err;
});
return pdfJsLoadPromise;
}
async function mountFastPdfReader(item, container, opts = {}) {
const abortCtrl = new AbortController();
let destroyed = false;
let observer = null;
let pdfDoc = null;
let zoomScale = 1.0;
let rotationDeg = 0;
let spreadMode = false;
let recallCoverActive = false;
let enhanceLevel = 0;
let currentPage = 1;
let scrollTick = null;
let activeDragCleanup = null;
const renderedPages = new Map();
const uid = 'pdf-' + Math.random().toString(36).slice(2, 8);
container.innerHTML = `
        <div class="preview-loader" id="${uid}-loader">
          <div style="font-size:13.5px;font-weight:800;">جاري فتح الملف بأقصى سرعة...</div>
          <div class="preview-progress-track"><div class="preview-progress-fill" id="${uid}-prog"></div></div>
          <div style="font-size:11.5px;color:var(--text-muted);" id="${uid}-pct">جاري التجهيز...</div>
        </div>
      `;
const controller = {
destroy() {
destroyed = true;
abortCtrl.abort();
if (scrollTick) { clearTimeout(scrollTick); scrollTick = null; }
if (typeof activeDragCleanup === 'function') {
try { activeDragCleanup(); } catch (e) {}
activeDragCleanup = null;
}
if (observer) { observer.disconnect(); observer = null; }
renderedPages.forEach(entry => {
try { if (entry.renderTask) entry.renderTask.cancel(); } catch (e) {}
});
renderedPages.clear();
try {
container.querySelectorAll('canvas').forEach(c => { c.width = 0; c.height = 0; });
} catch (e) {}
if (pdfDoc) { pdfDoc.destroy().catch(() => {}); pdfDoc = null; }
},
setDark(isDark) {
const stack = document.getElementById(`${uid}-stack`);
if (stack) stack.classList.toggle('pdf-dark-invert', isDark);
},
refit: null,
getPage: () => currentPage,
getTotalPages: () => (pdfDoc ? pdfDoc.numPages : 0),
jumpToPage: null
};
try {
const [pdfjsLib, bytes] = await Promise.all([
ensurePdfJsLoaded(),
loadItemBytesFast(item, (pct) => {
const fill = document.getElementById(`${uid}-prog`);
const lbl = document.getElementById(`${uid}-pct`);
if (fill) fill.style.width = Math.max(10, pct) + '%';
if (lbl) lbl.textContent = pct >= 100 ? 'جاري عرض الصفحات...' : `تم تحميل ${pct}%`;
}, abortCtrl.signal)
]);
if (destroyed) return controller;
const loadingTask = pdfjsLib.getDocument({
data: bytes.slice(0),
cMapUrl: 'https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/cmaps/',
cMapPacked: true
});
pdfDoc = await loadingTask.promise;
if (destroyed) { pdfDoc.destroy().catch(() => {}); return controller; }
const totalPages = pdfDoc.numPages;
const firstPage = await pdfDoc.getPage(1);
const baseVp = firstPage.getViewport({ scale: 1 });
const aspect = baseVp.height / baseVp.width;
container.innerHTML = `
          <div class="pdf-toolbar">
            <div class="pdf-toolbar-group">
              <button class="btn btn-outline btn-sm" id="${uid}-prev" style="padding:3px 8px;" title="الصفحة السابقة">‹</button>
              <input type="number" min="1" max="${totalPages}" value="1" id="${uid}-pageInput" class="pdf-page-input" aria-label="رقم الصفحة" />
              <span style="font-weight:700;color:var(--text-muted);font-variant-numeric:tabular-nums;">/ ${totalPages}</span>
              <button class="btn btn-outline btn-sm" id="${uid}-next" style="padding:3px 8px;" title="الصفحة التالية">›</button>
            </div>
            <div class="pdf-toolbar-group">
              ${!opts.compact ? `<button class="btn btn-outline btn-sm" id="${uid}-findToggle" style="padding:3px 8px;" title="البحث داخل صفحات الملف">بحث</button>` : ''}
              ${!opts.compact ? `<button class="btn btn-outline btn-sm" id="${uid}-bmAdd" style="padding:3px 8px;" title="حفظ علامة مرجعية للصفحة الحالية">علامة</button>` : ''}
              <button class="btn btn-outline btn-sm" id="${uid}-enhance" style="padding:3px 8px;" title="توضيح الصفحات الباهتة والمسحوبة بالسكانر">توضيح</button>
              <button class="btn btn-outline btn-sm" id="${uid}-rot" style="padding:3px 8px;" title="تدوير الصفحات 90 درجة">تدوير ↻</button>
              ${!opts.compact ? `<button class="btn btn-outline btn-sm" id="${uid}-spread" style="padding:3px 8px;" title="عرض صفحتين معاً">صفحتان</button>` : ''}
              ${!opts.compact ? `<button class="btn btn-outline btn-sm" id="${uid}-recall" style="padding:3px 8px;" title="شريط حجب للتسميع النشط">تسميع</button>` : ''}
              ${!opts.compact ? `<button class="btn btn-outline btn-sm" id="${uid}-snap" style="padding:3px 8px;" title="أخذ لقطة لهذه الصفحة للرسم عليها">للرسم</button>` : ''}
              <button class="btn btn-outline btn-sm" id="${uid}-zout" style="padding:3px 8px;" title="تصغير">−</button>
              <span id="${uid}-zlabel" style="font-size:11px;font-weight:800;min-width:36px;text-align:center;font-variant-numeric:tabular-nums;">100%</span>
              <button class="btn btn-outline btn-sm" id="${uid}-zin" style="padding:3px 8px;" title="تكبير">+</button>
              <button class="btn btn-outline btn-sm" id="${uid}-zfit" style="padding:3px 7px;">ملاءمة</button>
            </div>
          </div>
          ${!opts.compact ? `<div class="pdf-bm-strip hidden" id="${uid}-bmStrip"></div>` : ''}
          ${!opts.compact ? `
            <div class="pdf-search-bar hidden" id="${uid}-searchBar">
              <input type="search" id="${uid}-searchInput" class="pdf-search-input" dir="auto" placeholder="ابحث عن مصطلح داخل صفحات الملف..." />
              <button type="button" class="btn btn-primary btn-sm" id="${uid}-searchRun" style="padding:4px 9px;">بحث</button>
              <span class="pdf-search-status" id="${uid}-searchStatus"></span>
              <button type="button" class="btn btn-outline btn-sm hidden" id="${uid}-searchPrev" style="padding:3px 7px;" title="النتيجة السابقة">‹</button>
              <button type="button" class="btn btn-outline btn-sm hidden" id="${uid}-searchNext" style="padding:3px 7px;" title="النتيجة التالية">›</button>
            </div>
          ` : ''}
          <div style="position:relative;flex:1;min-height:0;display:flex;flex-direction:column;">
            <div class="pdf-viewport" id="${uid}-viewport">
              <div class="pdf-pages-stack ${pdfDarkInvertActive ? 'pdf-dark-invert' : ''}" id="${uid}-stack"></div>
            </div>
            ${!opts.compact ? `<div class="pdf-recall-cover hidden" id="${uid}-recallCover"><div class="pdf-recall-handle"></div><span style="font-size:11px;font-weight:800;">شريط التسميع النشط — اسحب للتحريك أو اضغط للكشف</span></div>` : ''}
          </div>
          ${(!opts.compact && totalPages > 1) ? `
            <div class="pdf-scrubber-bar">
              <span style="font-size:11px;font-weight:800;color:var(--text-muted);">1</span>
              <input type="range" id="${uid}-scrubber" min="1" max="${totalPages}" value="1" aria-label="شريط تصفح الصفحات السريع" />
              <span id="${uid}-scrubLbl" style="font-size:11px;font-weight:800;color:var(--primary);min-width:44px;text-align:center;">1 / ${totalPages}</span>
            </div>
          ` : ''}
          ${(!opts.compact && isIOSDevice()) ? `<div class="video-status-note">لحفظ الـ PDF في الملفات على الآيفون: اضغط زر «حفظ في الملفات» بالأعلى (وليس زر مشاركة المتصفح).</div>` : ''}
        `;
const viewportEl = document.getElementById(`${uid}-viewport`);
const stackEl = document.getElementById(`${uid}-stack`);
const pageInputEl = document.getElementById(`${uid}-pageInput`);
const zLabelEl = document.getElementById(`${uid}-zlabel`);
const scrubberEl = document.getElementById(`${uid}-scrubber`);
const scrubLblEl = document.getElementById(`${uid}-scrubLbl`);
const syncScrubber = (p) => {
if (scrubberEl) scrubberEl.value = String(p);
if (scrubLblEl) scrubLblEl.textContent = `${p} / ${totalPages}`;
if (!opts.compact) updatePreviewReadingProgress(p, totalPages);
};
const getBasePageWidth = () => {
const avail = (viewportEl.clientWidth || 340) - 24;
if (spreadMode) {
return Math.max(150, Math.min(Math.floor((avail - 12) / 2), 480));
}
return Math.max(240, Math.min(avail, 860));
};
const getCurrentAspect = () => (rotationDeg % 180 === 90 ? (1 / aspect) : aspect);
const slots = [];
const baseW = getBasePageWidth();
for (let p = 1; p <= totalPages; p++) {
const slot = document.createElement('div');
slot.className = 'pdf-page-slot';
slot.dataset.page = String(p);
slot.style.width = Math.round(baseW * zoomScale) + 'px';
slot.style.height = Math.round(baseW * zoomScale * getCurrentAspect()) + 'px';
slot.innerHTML = `<span class="pdf-page-placeholder">صفحة ${p}</span><span class="pdf-page-num-badge">${p}</span>`;
stackEl.appendChild(slot);
slots.push(slot);
}
const renderPage = async (pageNum) => {
if (destroyed || !pdfDoc) return;
const existing = renderedPages.get(pageNum);
if (existing && Math.abs(existing.scale - zoomScale) < 0.01 && existing.rotation === rotationDeg && existing.spread === spreadMode) return;
if (existing && existing.renderTask) {
try { existing.renderTask.cancel(); } catch (e) {}
}
const slot = slots[pageNum - 1];
if (!slot) return;
try {
const page = await pdfDoc.getPage(pageNum);
if (destroyed) return;
const cssWidth = Math.round(getBasePageWidth() * zoomScale);
const unscaledVp = page.getViewport({ scale: 1, rotation: rotationDeg });
const fitScale = cssWidth / unscaledVp.width;
const dpr = Math.min(window.devicePixelRatio || 1, 2);
const renderVp = page.getViewport({ scale: fitScale * dpr, rotation: rotationDeg });
const cssHeight = Math.round(unscaledVp.height * fitScale);
slot.style.width = cssWidth + 'px';
slot.style.height = cssHeight + 'px';
const canvas = document.createElement('canvas');
canvas.width = Math.floor(renderVp.width);
canvas.height = Math.floor(renderVp.height);
const ctx = canvas.getContext('2d', { alpha: false });
const renderTask = page.render({ canvasContext: ctx, viewport: renderVp });
renderedPages.set(pageNum, { scale: zoomScale, rotation: rotationDeg, spread: spreadMode, renderTask });
await renderTask.promise;
if (destroyed) return;
slot.innerHTML = '';
slot.appendChild(canvas);
const badge = document.createElement('span');
badge.className = 'pdf-page-num-badge';
badge.textContent = String(pageNum);
slot.appendChild(badge);
const MAX_RENDERED_PDF_PAGES = (window.innerWidth <= 640 || zoomScale > 1.6) ? 8 : 12;
if (renderedPages.size > MAX_RENDERED_PDF_PAGES) {
const sortedByDist = Array.from(renderedPages.keys())
.filter(p => Math.abs(p - currentPage) > 4)
.sort((a, b) => Math.abs(b - currentPage) - Math.abs(a - currentPage));
while (renderedPages.size > MAX_RENDERED_PDF_PAGES && sortedByDist.length) {
const evictP = sortedByDist.shift();
const evEntry = renderedPages.get(evictP);
try { if (evEntry && evEntry.renderTask) evEntry.renderTask.cancel(); } catch (e) {}
renderedPages.delete(evictP);
const evSlot = slots[evictP - 1];
if (evSlot) {
const oldCvs = evSlot.querySelector('canvas');
if (oldCvs) { oldCvs.width = 0; oldCvs.height = 0; }
evSlot.innerHTML = `<span class="pdf-page-placeholder">صفحة ${evictP}</span><span class="pdf-page-num-badge">${evictP}</span>`;
}
}
}
} catch (e) {
if (e && e.name !== 'RenderingCancelledException') {
renderedPages.delete(pageNum);
}
}
};
const updateVisiblePageNumber = () => {
const vTop = viewportEl.scrollTop + viewportEl.clientHeight * 0.25;
let found = 1;
for (let i = 0; i < slots.length; i++) {
if (slots[i].offsetTop <= vTop) found = i + 1;
else break;
}
if (found !== currentPage) {
currentPage = found;
if (pageInputEl) pageInputEl.value = String(found);
syncScrubber(found);
savePdfPage(item.id, found, totalPages);
if (typeof opts.onPageChange === 'function') opts.onPageChange(found, totalPages);
}
};
viewportEl.addEventListener('scroll', () => {
if (destroyed || scrollTick) return;
scrollTick = setTimeout(() => {
scrollTick = null;
if (!destroyed) updateVisiblePageNumber();
}, 120);
}, { passive: true });
observer = new IntersectionObserver((entries) => {
entries.forEach(entry => {
if (entry.isIntersecting) {
const p = parseInt(entry.target.dataset.page, 10);
renderPage(p);
if (p < totalPages) renderPage(p + 1);
}
});
}, { root: viewportEl, rootMargin: '650px 0px' });
slots.forEach(s => observer.observe(s));
const jumpToPage = (p, silentSync = false) => {
const target = Math.max(1, Math.min(totalPages, parseInt(p, 10) || 1));
currentPage = target;
if (pageInputEl) pageInputEl.value = String(target);
syncScrubber(target);
savePdfPage(item.id, target, totalPages);
if (!silentSync && typeof opts.onPageChange === 'function') opts.onPageChange(target, totalPages);
const slot = slots[target - 1];
if (slot) {
viewportEl.scrollTo({ top: Math.max(0, slot.offsetTop - 8), behavior: 'smooth' });
renderPage(target);
if (target < totalPages) renderPage(target + 1);
}
};
const relayoutPdfPages = (preservePage) => {
const prevP = preservePage || currentPage;
const newW = Math.round(getBasePageWidth() * zoomScale);
const curAsp = getCurrentAspect();
renderedPages.forEach(entry => {
try { if (entry && entry.renderTask) entry.renderTask.cancel(); } catch (e) {}
});
renderedPages.clear();
slots.forEach((slot) => {
slot.style.width = newW + 'px';
slot.style.height = Math.round(newW * curAsp) + 'px';
});
renderPage(prevP);
if (prevP < totalPages) renderPage(prevP + 1);
if (prevP > 1) renderPage(prevP - 1);
const targetSlot = slots[prevP - 1];
if (targetSlot) viewportEl.scrollTop = Math.max(0, targetSlot.offsetTop - 8);
};
const applyZoom = (newZoom) => {
const clamped = Math.max(0.6, Math.min(2.4, Math.round(newZoom * 100) / 100));
if (Math.abs(clamped - zoomScale) < 0.01) return;
zoomScale = clamped;
if (zLabelEl) zLabelEl.textContent = Math.round(zoomScale * 100) + '%';
relayoutPdfPages(currentPage);
};
document.getElementById(`${uid}-prev`).onclick = () => jumpToPage(currentPage - 1);
document.getElementById(`${uid}-next`).onclick = () => jumpToPage(currentPage + 1);
pageInputEl.onchange = () => jumpToPage(pageInputEl.value);
document.getElementById(`${uid}-zin`).onclick = () => applyZoom(zoomScale + 0.25);
document.getElementById(`${uid}-zout`).onclick = () => applyZoom(zoomScale - 0.25);
document.getElementById(`${uid}-zfit`).onclick = () => applyZoom(1.0);
controller.jumpToPage = (p) => jumpToPage(p, true);
const enhanceBtn = document.getElementById(`${uid}-enhance`);
if (enhanceBtn) {
enhanceBtn.onclick = () => {
enhanceLevel = (enhanceLevel + 1) % 3;
stackEl.classList.toggle('pdf-enhance-1', enhanceLevel === 1);
stackEl.classList.toggle('pdf-enhance-2', enhanceLevel === 2);
enhanceBtn.classList.toggle('btn-primary', enhanceLevel > 0);
const lbls = ['توضيح', 'توضيح +', 'مسح حاد'];
enhanceBtn.textContent = lbls[enhanceLevel];
showToast(enhanceLevel === 0 ? 'توضيح الصفحات: عادي' : (enhanceLevel === 1 ? 'توضيح الصفحات الباهتة: متوسط +' : 'توضيح الصفحات الباهتة: مسح حاد'));
};
}
const rotBtn = document.getElementById(`${uid}-rot`);
if (rotBtn) {
rotBtn.onclick = () => {
rotationDeg = (rotationDeg + 90) % 360;
relayoutPdfPages(currentPage);
showToast(`تم تدوير الصفحات (${rotationDeg}°)`);
};
}
const spreadBtn = document.getElementById(`${uid}-spread`);
if (spreadBtn) {
spreadBtn.onclick = () => {
spreadMode = !spreadMode;
stackEl.classList.toggle('is-spread', spreadMode);
spreadBtn.classList.toggle('btn-primary', spreadMode);
relayoutPdfPages(currentPage);
showToast(spreadMode ? 'عرض صفحتين معاً مفعّل' : 'عرض صفحة واحدة');
};
}
if (scrubberEl) {
scrubberEl.oninput = () => {
const p = parseInt(scrubberEl.value, 10) || 1;
if (scrubLblEl) scrubLblEl.textContent = `${p} / ${totalPages}`;
};
scrubberEl.onchange = () => jumpToPage(scrubberEl.value);
}
const bmStripEl = document.getElementById(`${uid}-bmStrip`);
const bmAddBtn = document.getElementById(`${uid}-bmAdd`);
const renderPdfBookmarksStrip = () => {
if (!bmStripEl) return;
const bms = pdfBookmarksMap[item.id] || [];
if (!bms.length) {
bmStripEl.classList.add('hidden');
bmStripEl.innerHTML = '';
return;
}
bmStripEl.classList.remove('hidden');
bmStripEl.innerHTML = bms.map((b, idx) => `
            <span class="bm-chip" data-bm-page="${b.page}">
              <span class="time">ص ${b.page}</span>
              <span>${escapeHtml(b.label || 'مهم')}</span>
              <button type="button" class="del" data-bm-del="${idx}" title="حذف">✕</button>
            </span>
          `).join('');
bmStripEl.querySelectorAll('.bm-chip').forEach(ch => {
ch.onclick = (ev) => {
if (ev.target && ev.target.dataset && ev.target.dataset.bmDel !== undefined) {
ev.stopPropagation();
const dIdx = parseInt(ev.target.dataset.bmDel, 10);
if (pdfBookmarksMap[item.id]) {
pdfBookmarksMap[item.id].splice(dIdx, 1);
savePdfBookmarksState();
renderPdfBookmarksStrip();
}
return;
}
jumpToPage(parseInt(ch.dataset.bmPage, 10) || 1);
};
});
};
if (bmAddBtn) {
bmAddBtn.onclick = () => {
if (guardTouchLock()) return;
const label = luminaPrompt(`عنوان مختصر لعلامة صفحة ${currentPage}:`, `ص ${currentPage} — مهم`);
if (label === null) return;
if (!pdfBookmarksMap[item.id]) pdfBookmarksMap[item.id] = [];
pdfBookmarksMap[item.id] = pdfBookmarksMap[item.id].filter(x => x.page !== currentPage);
pdfBookmarksMap[item.id].push({ page: currentPage, label: (label.trim() || 'مهم').slice(0, 40) });
pdfBookmarksMap[item.id].sort((a, b) => a.page - b.page);
savePdfBookmarksState();
renderPdfBookmarksStrip();
showToast(`تم حفظ علامة مرجعية لصفحة ${currentPage}`);
};
}
renderPdfBookmarksStrip();
const recallBtn = document.getElementById(`${uid}-recall`);
const recallCoverEl = document.getElementById(`${uid}-recallCover`);
if (recallBtn && recallCoverEl) {
recallBtn.onclick = () => {
recallCoverActive = !recallCoverActive;
recallBtn.classList.toggle('btn-primary', recallCoverActive);
recallCoverEl.classList.toggle('hidden', !recallCoverActive);
recallCoverEl.classList.remove('is-peeking');
};
let dragStartY = 0;
let coverStartTop = 0;
let didMove = false;
const onDragStart = (e) => {
const clientY = e.touches ? e.touches[0].clientY : e.clientY;
dragStartY = clientY;
coverStartTop = recallCoverEl.offsetTop;
didMove = false;
const onMove = (me) => {
const cy = me.touches ? me.touches[0].clientY : me.clientY;
const dy = cy - dragStartY;
if (Math.abs(dy) > 4) didMove = true;
const maxTop = Math.max(20, (recallCoverEl.parentElement.clientHeight || 300) - recallCoverEl.offsetHeight - 8);
const nextTop = Math.max(8, Math.min(maxTop, coverStartTop + dy));
recallCoverEl.style.top = nextTop + 'px';
};
const cleanupListeners = () => {
window.removeEventListener('mousemove', onMove);
window.removeEventListener('mouseup', onEnd);
window.removeEventListener('touchmove', onMove);
window.removeEventListener('touchend', onEnd);
if (activeDragCleanup === cleanupListeners) activeDragCleanup = null;
};
const onEnd = () => {
cleanupListeners();
if (!destroyed && !didMove) recallCoverEl.classList.toggle('is-peeking');
};
activeDragCleanup = cleanupListeners;
window.addEventListener('mousemove', onMove);
window.addEventListener('mouseup', onEnd);
window.addEventListener('touchmove', onMove, { passive: true });
window.addEventListener('touchend', onEnd);
};
recallCoverEl.addEventListener('mousedown', onDragStart);
recallCoverEl.addEventListener('touchstart', onDragStart, { passive: true });
}
const snapBtn = document.getElementById(`${uid}-snap`);
if (snapBtn) {
snapBtn.onclick = async () => {
if (guardTouchLock()) return;
const slot = slots[currentPage - 1];
let cvs = slot ? slot.querySelector('canvas') : null;
if (!cvs) {
await renderPage(currentPage);
cvs = slot ? slot.querySelector('canvas') : null;
}
if (!cvs) { showToast('انتظر لحظة حتى تكتمل الصفحة'); return; }
try {
const outCvs = document.createElement('canvas');
const maxW = 900;
const ratio = Math.min(1, maxW / cvs.width);
outCvs.width = Math.max(240, Math.round(cvs.width * ratio));
outCvs.height = Math.max(180, Math.round(cvs.height * ratio));
const octx = outCvs.getContext('2d');
octx.fillStyle = '#ffffff';
octx.fillRect(0, 0, outCvs.width, outCvs.height);
octx.drawImage(cvs, 0, 0, outCvs.width, outCvs.height);
let snapUrl = '';
try {
const w = outCvs.toDataURL('image/webp', 0.78);
if (w && w.startsWith('data:image/webp')) snapUrl = w;
} catch (we) {}
if (!snapUrl) snapUrl = outCvs.toDataURL('image/png');
sketchesMap[item.id] = snapUrl;
delete lectureCanvasControllers[item.id];
saveSketchesState(item.id);
const snappedPage = currentPage;
closePreview();
if (!getScopedEl('noteEditor-' + item.id) && item.subject) {
openSubject(item.subject, item.kind, isLabItem(item) ? 'labs' : 'lectures', isTranscriptItem(item) ? 'transcripts' : 'lectures');
}
setTimeout(() => {
const cardEl = getScopedEl('card-' + item.id);
if (cardEl && cardEl.scrollIntoView) cardEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
openNoteEditor(item.id);
switchLectureNoteTab(item.id, 'draw');
showToast(`تم نقل صفحة ${snappedPage} إلى لوحة الرسم — ارسم عليها الآن`);
}, 180);
} catch (err) {
showToast('تعذر التقاط الصفحة للرسم');
}
};
}
controller.jumpToPage = jumpToPage;
controller.stepPage = (delta) => jumpToPage(currentPage + delta);
controller.zoomStep = (delta) => applyZoom(zoomScale + delta);
controller.rotate90 = () => { if (rotBtn) rotBtn.click(); };
controller.refit = () => relayoutPdfPages(currentPage);
if (!opts.compact) {
const findToggleBtn = document.getElementById(`${uid}-findToggle`);
const searchBarEl = document.getElementById(`${uid}-searchBar`);
const searchInputEl = document.getElementById(`${uid}-searchInput`);
const searchRunBtn = document.getElementById(`${uid}-searchRun`);
const searchStatusEl = document.getElementById(`${uid}-searchStatus`);
const searchPrevBtn = document.getElementById(`${uid}-searchPrev`);
const searchNextBtn = document.getElementById(`${uid}-searchNext`);
const pageTextCache = new Array(totalPages).fill(null);
let matchPages = [];
let matchIdx = -1;
let searchSeq = 0;
const clearHitHighlights = () => {
slots.forEach(s => s.classList.remove('search-hit'));
};
const focusMatchAt = (idx) => {
if (!matchPages.length) return;
matchIdx = ((idx % matchPages.length) + matchPages.length) % matchPages.length;
const targetP = matchPages[matchIdx];
clearHitHighlights();
if (slots[targetP - 1]) slots[targetP - 1].classList.add('search-hit');
if (searchStatusEl) searchStatusEl.textContent = `${matchIdx + 1}/${matchPages.length} (ص ${targetP})`;
jumpToPage(targetP);
};
const runPdfSearch = async () => {
const qRaw = (searchInputEl ? searchInputEl.value : '').trim();
const qNorm = normalizePdfSearchText(qRaw);
const mySeq = ++searchSeq;
clearHitHighlights();
matchPages = [];
matchIdx = -1;
if (searchPrevBtn) searchPrevBtn.classList.add('hidden');
if (searchNextBtn) searchNextBtn.classList.add('hidden');
if (!qNorm) {
if (searchStatusEl) searchStatusEl.textContent = '';
return;
}
if (searchStatusEl) searchStatusEl.textContent = `جاري الفحص 0/${totalPages}...`;
for (let p = 1; p <= totalPages; p++) {
if (destroyed || mySeq !== searchSeq || !pdfDoc) return;
if (pageTextCache[p - 1] === null) {
try {
const pg = await pdfDoc.getPage(p);
if (destroyed || mySeq !== searchSeq) return;
const tc = await pg.getTextContent();
const joined = (tc && Array.isArray(tc.items)) ? tc.items.map(it => it.str || '').join(' ') : '';
pageTextCache[p - 1] = normalizePdfSearchText(joined);
} catch (e) {
pageTextCache[p - 1] = '';
}
}
if (pageTextCache[p - 1] && pageTextCache[p - 1].includes(qNorm)) {
matchPages.push(p);
}
if (p % 6 === 0 || p === totalPages) {
if (searchStatusEl) searchStatusEl.textContent = `فحص ${p}/${totalPages}...`;
}
}
if (destroyed || mySeq !== searchSeq) return;
if (!matchPages.length) {
if (searchStatusEl) searchStatusEl.textContent = 'لا توجد نتائج';
return;
}
if (searchPrevBtn) searchPrevBtn.classList.toggle('hidden', matchPages.length < 2);
if (searchNextBtn) searchNextBtn.classList.toggle('hidden', matchPages.length < 2);
focusMatchAt(0);
};
if (findToggleBtn && searchBarEl) {
findToggleBtn.onclick = () => {
const nowHidden = searchBarEl.classList.toggle('hidden');
findToggleBtn.classList.toggle('btn-primary', !nowHidden);
if (!nowHidden && searchInputEl) searchInputEl.focus();
else clearHitHighlights();
};
}
if (searchRunBtn) searchRunBtn.onclick = runPdfSearch;
if (searchInputEl) {
searchInputEl.addEventListener('keydown', (e) => {
if (e.key === 'Enter') {
e.preventDefault();
if (matchPages.length && searchInputEl.dataset.lastQuery === searchInputEl.value.trim()) {
focusMatchAt(matchIdx + 1);
} else {
searchInputEl.dataset.lastQuery = searchInputEl.value.trim();
runPdfSearch();
}
}
});
}
if (searchPrevBtn) searchPrevBtn.onclick = () => focusMatchAt(matchIdx - 1);
if (searchNextBtn) searchNextBtn.onclick = () => focusMatchAt(matchIdx + 1);
}
const savedPage = !opts.compact ? getSavedPdfPage(item.id) : 1;
if (!opts.compact) {
savePdfPage(item.id, (savedPage >= 1 && savedPage <= totalPages) ? savedPage : 1, totalPages);
}
if (savedPage > 1 && savedPage <= totalPages) {
renderPage(savedPage);
if (savedPage < totalPages) renderPage(savedPage + 1);
setTimeout(() => {
if (!destroyed) {
jumpToPage(savedPage);
showToast(`تمت العودة لصفحة ${savedPage}`);
}
}, 80);
} else {
renderPage(1);
if (totalPages > 1) renderPage(2);
}
} catch (err) {
if (destroyed || (err && err.name === 'AbortError')) return controller;
mountFallbackPdfIframe(item, container);
}
return controller;
}
async function mountFallbackPdfIframe(item, container) {
const offlineEntry = await dbGetOfflineItem(item.id);
const localBlob = (offlineEntry && offlineEntry.blob) ? offlineEntry.blob : item.blob;
if (localBlob) {
const url = URL.createObjectURL(localBlob);
previewObjectUrls.push(url);
container.innerHTML = `<iframe src="${escapeAttr(url)}" class="preview-frame ${pdfDarkInvertActive ? 'pdf-dark-invert' : ''}"></iframe>`;
} else {
const pubUrl = getBestPublicUrl(item);
const gviewUrl = `https://docs.google.com/gview?embedded=true&url=${encodeURIComponent(pubUrl)}`;
container.innerHTML = `
          <iframe src="${gviewUrl}" class="preview-frame ${pdfDarkInvertActive ? 'pdf-dark-invert' : ''}"></iframe>
          <p style="font-size:11.5px;color:var(--text-muted);text-align:center;margin-top:6px;">
            تتم المعاينة عبر العارض البديل — يمكنك أيضاً الضغط على "فتح في نافذة جديدة" أو "تحميل الملف".
          </p>
        `;
}
}
async function mountFastImageViewer(item, container, opts = {}) {
const uid = 'img-' + Math.random().toString(36).slice(2, 8);
container.innerHTML = `<div class="preview-loader"><div style="font-size:13px;font-weight:700;">جاري تحميل الصورة...</div></div>`;
let imgSrc = '';
try {
const offlineEntry = await dbGetOfflineItem(item.id);
const localBlob = (offlineEntry && offlineEntry.blob) ? offlineEntry.blob : item.blob;
if (localBlob) {
imgSrc = URL.createObjectURL(localBlob);
previewObjectUrls.push(imgSrc);
} else {
imgSrc = getBestPublicUrl(item);
}
} catch (e) {
imgSrc = item.remoteUrl || '';
}
let zoom = 100;
container.innerHTML = `
        ${!opts.compact ? `
          <div class="pdf-toolbar">
            <span style="font-weight:700;color:var(--text-muted);">معاينة صورة</span>
            <div class="pdf-toolbar-group" style="direction:ltr;">
              <button class="btn btn-outline btn-sm" id="${uid}-out" style="padding:3px 8px;">−</button>
              <span id="${uid}-lbl" style="font-size:11.5px;font-weight:800;min-width:40px;text-align:center;">100%</span>
              <button class="btn btn-outline btn-sm" id="${uid}-in" style="padding:3px 8px;">+</button>
              <button class="btn btn-outline btn-sm" id="${uid}-fit" style="padding:3px 7px;">ملاءمة</button>
            </div>
          </div>
        ` : ''}
        <div class="preview-img-wrap">
          <img src="${escapeAttr(imgSrc)}" id="${uid}-el" class="preview-img" alt="${escapeAttr(item.title)}" />
        </div>
      `;
const safeImgEl = document.getElementById(`${uid}-el`);
if (safeImgEl && item.isGitHub) {
const imgCandidates = getCandidateUrlsForItem(item);
let imgCandIdx = Math.max(0, imgCandidates.indexOf(imgSrc));
safeImgEl.onerror = () => {
imgCandIdx++;
if (imgCandIdx < imgCandidates.length) {
safeImgEl.src = imgCandidates[imgCandIdx];
}
};
}
if (!opts.compact) {
const imgEl = safeImgEl;
const lblEl = document.getElementById(`${uid}-lbl`);
const setZoom = (z) => {
zoom = Math.max(50, Math.min(300, z));
if (lblEl) lblEl.textContent = zoom + '%';
if (imgEl) {
imgEl.style.maxWidth = zoom === 100 ? '100%' : 'none';
imgEl.style.width = zoom === 100 ? 'auto' : zoom + '%';
}
};
document.getElementById(`${uid}-in`).onclick = () => setZoom(zoom + 30);
document.getElementById(`${uid}-out`).onclick = () => setZoom(zoom - 30);
document.getElementById(`${uid}-fit`).onclick = () => setZoom(100);
}
}
function mountOfficeViewer(item, container, mode = 'office') {
const pubUrl = getBestPublicUrl(item);
const viewerUrl = mode === 'office'
? `https://view.officeapps.live.com/op/embed.aspx?src=${encodeURIComponent(pubUrl)}`
: `https://docs.google.com/gview?embedded=true&url=${encodeURIComponent(pubUrl)}`;
container.innerHTML = `
        <iframe src="${viewerUrl}" class="preview-frame ${pdfDarkInvertActive ? 'pdf-dark-invert' : ''}"></iframe>
        <p style="font-size:11.5px;color:var(--text-muted);text-align:center;margin-top:6px;">
          ${mode === 'office' ? 'عارض Microsoft Office السريع' : 'عارض Google البديل'} — إذا تأخر العرض جرّب زر "عارض بديل" أو "تحميل الملف".
        </p>
      `;
}
async function mountTextViewer(item, container) {
container.innerHTML = `<div class="preview-loader"><div style="font-size:13px;font-weight:700;">جاري قراءة النص...</div></div>`;
try {
const bytes = await loadItemBytesFast(item);
const text = new TextDecoder('utf-8').decode(bytes);
container.innerHTML = `<div class="preview-text-box">${escapeHtml(text)}</div>`;
} catch (e) {
container.innerHTML = `<div class="empty-state"><strong>تعذر عرض محتوى الملف النصي</strong></div>`;
}
}
async function mountFastVideoPlayer(item, container, opts = {}) {
const uid = 'vid-' + Math.random().toString(36).slice(2, 8);
let destroyed = false;
let ownedBlobUrl = '';
let videoEl = null;
let lastSavedTick = 0;
const saveCurrentVideoProgress = () => {
if (!videoEl || !item || !item.id) return;
const t = videoEl.currentTime || 0;
const d = isFinite(videoEl.duration) ? videoEl.duration : 0;
if (t > 2 && (!d || t < d - 2)) {
videoProgressMap[item.id] = { time: t, duration: d, updatedAt: Date.now() };
saveVideoProgressState();
}
};
const controller = {
saveProgress: saveCurrentVideoProgress,
destroy() {
if (destroyed) return;
destroyed = true;
saveCurrentVideoProgress();
if (videoEl) {
try {
if (document.pictureInPictureElement === videoEl && document.exitPictureInPicture) {
document.exitPictureInPicture().catch(() => {});
}
} catch (e) {}
try { videoEl.pause(); } catch (e) {}
try { videoEl.removeAttribute('src'); videoEl.load(); } catch (e) {}
videoEl = null;
}
if (ownedBlobUrl) {
try { URL.revokeObjectURL(ownedBlobUrl); } catch (e) {}
ownedBlobUrl = '';
}
},
setDark: null,
refit: null
};
container.innerHTML = `<div class="preview-loader"><div style="font-size:13px;font-weight:700;">جاري تجهيز مشغّل الفيديو...</div></div>`;
let candidates = [];
let isOfflineOrLocal = false;
try {
const offlineEntry = await dbGetOfflineItem(item.id);
if (destroyed) return controller;
const localBlob = (offlineEntry && offlineEntry.blob) ? offlineEntry.blob : item.blob;
if (localBlob) {
ownedBlobUrl = URL.createObjectURL(localBlob);
candidates = [ownedBlobUrl];
isOfflineOrLocal = true;
} else if (item.isGitHub) {
candidates = getCandidateUrlsForItem(item);
if (!candidates.length && item.remoteUrl) candidates = [item.remoteUrl];
} else if (item.url) {
const safeDirect = sanitizeHttpUrl(item.url);
if (safeDirect) candidates = [safeDirect];
}
} catch (e) {
if (item.remoteUrl) candidates = [item.remoteUrl];
}
if (destroyed) {
controller.destroy();
return controller;
}
if (!candidates.length) {
container.innerHTML = `<div class="empty-state"><strong>تعذر العثور على مصدر الفيديو</strong></div>`;
return controller;
}
const canPiP = !!(typeof document !== 'undefined' && document.pictureInPictureEnabled);
container.innerHTML = `
        <div class="pdf-toolbar">
          <div class="pdf-toolbar-group" style="direction:ltr;">
            <button type="button" class="btn btn-outline btn-sm" id="${uid}-back10" style="padding:3px 7px;" title="رجوع 10 ثوانٍ">-10s</button>
            <button type="button" class="btn btn-outline btn-sm" id="${uid}-fwd10" style="padding:3px 7px;" title="تقديم 10 ثوانٍ">+10s</button>
            <button type="button" class="btn btn-outline btn-sm" id="${uid}-hold2x" style="padding:3px 7px;" title="اضغط مطوّلاً لتسريع مؤقت 2x">2x ▸▸</button>
            ${canPiP && !opts.compact ? `<button type="button" class="btn btn-outline btn-sm" id="${uid}-pip" style="padding:3px 7px;" title="صورة داخل صورة">PiP</button>` : ''}
          </div>
          <div class="pdf-toolbar-group" id="${uid}-speeds" style="direction:ltr;">
            ${VIDEO_PLAYBACK_SPEEDS.map(sp => `<button type="button" class="speed-btn ${sp === 1 ? 'active' : ''}" data-vspeed="${sp}">${sp}x</button>`).join('')}
          </div>
        </div>
        <div class="video-stage">
          <video id="${uid}-vid" class="studio-video-el" controls playsinline webkit-playsinline preload="metadata" controlsList="nodownload"></video>
        </div>
        <div class="video-status-note" id="${uid}-status">${isOfflineOrLocal ? 'تشغيل فوري من الذاكرة المحلية' : 'بث مباشر متدرّج • يمكنك تقديم الفيديو أو تغيير السرعة من الأعلى'}</div>
      `;
videoEl = document.getElementById(`${uid}-vid`);
const statusEl = document.getElementById(`${uid}-status`);
if (!videoEl) return controller;
let candIdx = 0;
videoEl.src = candidates[0];
videoEl.onerror = () => {
if (destroyed || !videoEl) return;
candIdx++;
if (candIdx < candidates.length) {
if (statusEl) statusEl.textContent = 'جاري التبديل لخادم بديل أسرع...';
videoEl.src = candidates[candIdx];
videoEl.load();
} else {
if (statusEl) statusEl.textContent = 'تعذر تشغيل هذا التنسيق داخل المتصفح — جرّب زر "تحميل" أو "فتح خارجي".';
}
};
const savedPos = videoProgressMap[item.id];
videoEl.addEventListener('loadedmetadata', () => {
if (destroyed || !videoEl) return;
if (savedPos && savedPos.time > 3 && isFinite(videoEl.duration) && savedPos.time < videoEl.duration - 3) {
try {
videoEl.currentTime = savedPos.time;
if (!opts.compact) showToast(`تمت المتابعة من ${formatSeconds(savedPos.time)}`);
} catch (e) {}
}
}, { once: true });
videoEl.addEventListener('play', () => {
if (currentAudioObj && !currentAudioObj.paused) {
audioUserPaused = true;
cancelAudioFocusRetries();
try { currentAudioObj.pause(); } catch (e) {}
}
});
videoEl.addEventListener('pause', () => {
saveCurrentVideoProgress();
});
videoEl.addEventListener('timeupdate', () => {
if (destroyed || !videoEl) return;
if (Math.abs((videoEl.currentTime || 0) - lastSavedTick) >= 4) {
lastSavedTick = videoEl.currentTime || 0;
saveCurrentVideoProgress();
}
});
videoEl.addEventListener('ended', () => {
if (videoProgressMap[item.id]) {
delete videoProgressMap[item.id];
saveVideoProgressState();
}
});
const backBtn = document.getElementById(`${uid}-back10`);
const fwdBtn = document.getElementById(`${uid}-fwd10`);
const pipBtn = document.getElementById(`${uid}-pip`);
const hold2xBtn = document.getElementById(`${uid}-hold2x`);
if (hold2xBtn) {
let vidPrevRate = 1;
const startVid2x = (ev) => {
if (ev) ev.preventDefault();
if (!videoEl) return;
vidPrevRate = videoEl.playbackRate || 1;
videoEl.playbackRate = 2;
hold2xBtn.classList.add('btn-purple');
};
const endVid2x = () => {
if (!videoEl) return;
if (hold2xBtn.classList.contains('btn-purple')) {
videoEl.playbackRate = vidPrevRate || 1;
hold2xBtn.classList.remove('btn-purple');
}
};
hold2xBtn.addEventListener('mousedown', startVid2x);
hold2xBtn.addEventListener('mouseup', endVid2x);
hold2xBtn.addEventListener('mouseleave', endVid2x);
hold2xBtn.addEventListener('touchstart', startVid2x, { passive: false });
hold2xBtn.addEventListener('touchend', endVid2x);
hold2xBtn.addEventListener('touchcancel', endVid2x);
}
const speedsWrap = document.getElementById(`${uid}-speeds`);
if (backBtn) {
backBtn.onclick = () => {
if (!videoEl) return;
videoEl.currentTime = Math.max(0, (videoEl.currentTime || 0) - 10);
};
}
if (fwdBtn) {
fwdBtn.onclick = () => {
if (!videoEl) return;
const maxT = isFinite(videoEl.duration) ? videoEl.duration : 999999;
videoEl.currentTime = Math.min(maxT, (videoEl.currentTime || 0) + 10);
};
}
if (pipBtn) {
pipBtn.onclick = async () => {
if (!videoEl) return;
try {
if (document.pictureInPictureElement === videoEl) await document.exitPictureInPicture();
else if (videoEl.requestPictureInPicture) await videoEl.requestPictureInPicture();
} catch (e) {
showToast('ميزة PiP غير مدعومة لهذا الفيديو في متصفحك الحالي');
}
};
}
if (speedsWrap) {
speedsWrap.querySelectorAll('.speed-btn').forEach(btn => {
btn.onclick = () => {
if (!videoEl) return;
const sp = parseFloat(btn.dataset.vspeed) || 1;
videoEl.playbackRate = sp;
speedsWrap.querySelectorAll('.speed-btn').forEach(b => b.classList.remove('active'));
btn.classList.add('active');
showToast(`سرعة الفيديو: ${sp}x`);
};
});
}
return controller;
}
function mountEmbeddedVideoViewer(item, container, opts = {}) {
const info = extractEmbeddableVideoInfo(item && item.url);
if (!info) {
container.innerHTML = `<div class="empty-state"><strong>رابط الفيديو غير قابل للتشغيل المدمج</strong></div>`;
return { destroy() {}, setDark: null, refit: null };
}
if (info.provider === 'direct') {
const directItem = { ...item, isLink: false, isGitHub: false, url: info.embedUrl, mimeType: guessMimeFromName(info.embedUrl) };
let innerCtrl = null;
let cancelled = false;
mountFastVideoPlayer(directItem, container, opts).then(c => {
if (cancelled) { try { c.destroy(); } catch (e) {} }
else innerCtrl = c;
});
return {
saveProgress() { if (innerCtrl && innerCtrl.saveProgress) innerCtrl.saveProgress(); },
destroy() { cancelled = true; if (innerCtrl) { try { innerCtrl.destroy(); } catch (e) {} innerCtrl = null; } },
setDark: null,
refit: null
};
}
if (currentAudioObj && !currentAudioObj.paused) {
audioUserPaused = true;
cancelAudioFocusRetries();
try { currentAudioObj.pause(); } catch (e) {}
}
const providerLabel = info.provider === 'youtube' ? 'YouTube' : 'Google Drive';
container.innerHTML = `
        <div class="video-stage">
          <iframe
            class="studio-video-embed"
            src="${escapeAttr(info.embedUrl)}"
            title="${escapeAttr(item.title)}"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
            allowfullscreen
            referrerpolicy="strict-origin-when-cross-origin"
          ></iframe>
        </div>
        <div class="video-status-note">مشغّل ${providerLabel} المدمج — لو لم يبدأ التشغيل اضغط «فتح خارجي» بالأعلى.</div>
      `;
return {
destroy() {
const ifr = container.querySelector('iframe');
if (ifr) { try { ifr.src = 'about:blank'; } catch (e) {} }
},
setDark: null,
refit: null
};
}
function togglePdfDarkInvert() {
pdfDarkInvertActive = !pdfDarkInvertActive;
const frame = document.querySelector('#previewContent .preview-frame');
if (frame) frame.classList.toggle('pdf-dark-invert', pdfDarkInvertActive);
if (activePreviewController && activePreviewController.setDark) {
activePreviewController.setDark(pdfDarkInvertActive);
}
const btn = document.getElementById('btnPdfDarkInvert');
if (btn) btn.classList.toggle('btn-primary', pdfDarkInvertActive);
}
function toggleDistractionFreeReader() {
distractionFreeActive = !distractionFreeActive;
const modalWrap = document.getElementById('previewModal');
const box = document.getElementById('previewModalBox');
const btn = document.getElementById('btnDistractionFree');
if (modalWrap) modalWrap.classList.toggle('is-fullscreen', distractionFreeActive);
if (box) box.classList.toggle('modal-xl', distractionFreeActive);
if (btn) btn.classList.toggle('btn-primary', distractionFreeActive);
if (activePreviewController && activePreviewController.refit) {
setTimeout(() => activePreviewController && activePreviewController.refit(), 80);
}
}
async function switchPreviewEngine() {
if (!activePreviewItemId) return;
const item = allItemsById.get(activePreviewItemId);
if (!item) return;
const container = document.getElementById('previewContent');
const myReq = ++previewRequestSeq;
if (activePreviewController) {
activePreviewController.destroy();
activePreviewController = null;
}
previewObjectUrls.forEach(u => { try { URL.revokeObjectURL(u); } catch (e) {} });
previewObjectUrls = [];
activePreviewEngine = activePreviewEngine === 'fast' ? 'alt' : 'fast';
const swBtn = document.getElementById('btnSwitchPreviewEngine');
if (isPdfItem(item)) {
if (activePreviewEngine === 'fast') {
if (swBtn) swBtn.textContent = 'عارض بديل';
const ctrl = await mountFastPdfReader(item, container);
if (myReq !== previewRequestSeq) {
try { ctrl.destroy(); } catch (e) {}
return;
}
activePreviewController = ctrl;
} else {
if (swBtn) swBtn.textContent = 'القارئ السريع';
await mountFallbackPdfIframe(item, container);
}
} else if (isOfficeItem(item)) {
if (activePreviewEngine === 'fast') {
if (swBtn) swBtn.textContent = 'عارض Google';
mountOfficeViewer(item, container, 'office');
} else {
if (swBtn) swBtn.textContent = 'عارض Office';
mountOfficeViewer(item, container, 'google');
}
}
}
async function previewItem(id) {
const item = allItemsById.get(id);
if (!item) return;
if (activePreviewController) {
activePreviewController.destroy();
activePreviewController = null;
}
previewObjectUrls.forEach(u => { try { URL.revokeObjectURL(u); } catch (e) {} });
previewObjectUrls = [];
activePreviewItemId = id;
syncStudyWakeLock();
activePreviewEngine = 'fast';
pdfDarkInvertActive = false;
distractionFreeActive = false;
document.getElementById('previewModal').classList.remove('is-fullscreen');
document.getElementById('previewModalBox').classList.remove('modal-xl');
document.getElementById('btnPdfDarkInvert').classList.remove('btn-primary');
document.getElementById('btnDistractionFree').classList.remove('btn-primary');
const pNotesBox = document.getElementById('previewInlineNotes');
const pNotesBtn = document.getElementById('btnPreviewNotes');
if (pNotesBox) pNotesBox.classList.add('hidden');
if (pNotesBtn) pNotesBtn.classList.toggle('btn-warning', !!notesMap[id]);
const isVid = isVideoItem(item);
const isEmbedVid = isEmbeddableVideoLink(item);
const swBtn = document.getElementById('btnSwitchPreviewEngine');
const darkBtn = document.getElementById('btnPdfDarkInvert');
const directBtn = document.getElementById('previewDirectLink');
const dlBtn = document.getElementById('previewDownloadBtn');
const typeBadge = document.getElementById('previewTypeBadge');
swBtn.classList.add('hidden');
directBtn.classList.add('hidden');
darkBtn.classList.toggle('hidden', !(isPdfItem(item) || isOfficeItem(item)));
if (dlBtn) {
dlBtn.classList.toggle('hidden', !!item.isLink);
const dlSpan = dlBtn.querySelector('span');
if (dlSpan) dlSpan.textContent = isIOSDevice() ? 'حفظ في الملفات' : 'تحميل';
dlBtn.onclick = () => downloadItem(id);
}
if (typeBadge) {
typeBadge.textContent = (isVid || isEmbedVid) ? 'VIDEO' : (isPdfItem(item) ? 'PDF' : (isImageItem(item) ? 'IMG' : (isOfficeItem(item) ? 'DOC' : 'TXT')));
}
document.getElementById('previewTitle').textContent = item.title;
document.getElementById('previewTitle').title = item.title;
const container = document.getElementById('previewContent');
if (item.isGitHub) {
directBtn.href = getSafeDirectExternalUrl(item);
directBtn.classList.remove('hidden');
} else if (item.isLink) {
const safeExt = sanitizeHttpUrl(item.url || '');
if (safeExt) {
directBtn.href = safeExt;
directBtn.classList.remove('hidden');
}
}
const myReq = ++previewRequestSeq;
openModal('previewModal');
const syncBtnEl = document.getElementById('btnPreviewAudioSync');
const syncBarEl = document.getElementById('previewAudioSyncBar');
if (syncBarEl) syncBarEl.classList.add('hidden');
if (syncBtnEl) {
syncBtnEl.classList.remove('btn-primary');
syncBtnEl.classList.toggle('hidden', !isPdfItem(item));
}
if (isPdfItem(item)) {
swBtn.textContent = 'عارض بديل';
swBtn.classList.remove('hidden');
const ctrl = await mountFastPdfReader(item, container);
if (myReq !== previewRequestSeq) {
try { ctrl.destroy(); } catch (e) {}
return;
}
activePreviewController = ctrl;
} else if (isVid) {
const ctrl = await mountFastVideoPlayer(item, container);
if (myReq !== previewRequestSeq) {
try { ctrl.destroy(); } catch (e) {}
return;
}
activePreviewController = ctrl;
} else if (isEmbedVid) {
const ctrl = mountEmbeddedVideoViewer(item, container);
if (myReq !== previewRequestSeq) {
try { ctrl.destroy(); } catch (e) {}
return;
}
activePreviewController = ctrl;
} else if (isImageItem(item)) {
await mountFastImageViewer(item, container);
if (myReq !== previewRequestSeq) return;
} else if (item.isGitHub && isOfficeItem(item)) {
swBtn.textContent = 'عارض Google';
swBtn.classList.remove('hidden');
mountOfficeViewer(item, container, 'office');
} else if (isTextItem(item)) {
await mountTextViewer(item, container);
if (myReq !== previewRequestSeq) return;
} else {
container.innerHTML = `<div class="empty-state"><strong>هذا النوع من الملفات يُفتح عبر التحميل</strong></div>`;
}
}
function closePreview() {
previewRequestSeq++;
if (activePreviewController) {
activePreviewController.destroy();
activePreviewController = null;
}
previewObjectUrls.forEach(u => { try { URL.revokeObjectURL(u); } catch (e) {} });
previewObjectUrls = [];
activePreviewItemId = null;
syncStudyWakeLock();
document.getElementById('previewModal').classList.remove('is-fullscreen');
document.getElementById('previewModalBox').classList.remove('modal-xl');
document.getElementById('previewContent').innerHTML = '';
const pNotesBox = document.getElementById('previewInlineNotes');
if (pNotesBox) pNotesBox.classList.add('hidden');
const pSyncBar = document.getElementById('previewAudioSyncBar');
if (pSyncBar) pSyncBar.classList.add('hidden');
const pProgBar = document.getElementById('previewReadProgressBar');
if (pProgBar) pProgBar.classList.add('hidden');
previewAutoSyncActive = false;
closeModal('previewModal');
if (currentSubject && (currentTab === 'files' || currentTab === 'recordings')) renderSubjectLists();
else if (!currentSubject) renderDashboard();
refreshSearchIfActive();
}
let previewResizeTimer = null;
window.addEventListener('resize', () => {
if (!activePreviewController || !activePreviewController.refit) return;
clearTimeout(previewResizeTimer);
previewResizeTimer = setTimeout(() => {
if (activePreviewController && activePreviewController.refit) activePreviewController.refit();
}, 160);
});
function isIOSDevice() {
const ua = (typeof navigator !== 'undefined' && navigator.userAgent) ? navigator.userAgent : '';
const plat = (typeof navigator !== 'undefined' && navigator.platform) ? navigator.platform : '';
const touchPts = (typeof navigator !== 'undefined' && navigator.maxTouchPoints) ? navigator.maxTouchPoints : 0;
return /iPad|iPhone|iPod/i.test(ua) || (plat === 'MacIntel' && touchPts > 1);
}
function isIOSStandalonePWA() {
if (!isIOSDevice()) return false;
return !!(window.navigator.standalone || (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches));
}
function isIOSInAppBrowser() {
if (!isIOSDevice()) return false;
const ua = navigator.userAgent || '';
if (/FBAN|FBAV|Instagram|WhatsApp|Snapchat|Line|MicroMessenger|Twitter|TikTok/i.test(ua)) return true;
if (isIOSStandalonePWA()) return false;
const isKnownBrowser = /Safari\//i.test(ua) || /CriOS\//i.test(ua) || /FxiOS\//i.test(ua) || /EdgiOS\//i.test(ua) || /OPiOS\//i.test(ua);
return !isKnownBrowser;
}
let activeSwVersion = '';
function hasOldSwController() {
if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) return false;
if (!navigator.serviceWorker.controller) return false;
const swNum = parseInt(String(activeSwVersion || '').replace(/\D+/g, ''), 10) || 0;
return swNum < 27;
}
function isSafeDirectSameOriginDownload(sameOriginUrl) {
if (!sameOriginUrl) return false;
const isOnline = typeof navigator === 'undefined' || navigator.onLine !== false;
if (!isOnline) return false;
if (isIOSInAppBrowser() || isIOSStandalonePWA()) return false;
if (isIOSDevice() && hasOldSwController()) return false;
return true;
}
function getSafeDirectExternalUrl(item) {
if (!item) return '';
if (isIOSDevice() && hasOldSwController() && item.isGitHub) {
if (item.jsdelivrUrl && (!item.size || item.size < 19 * 1024 * 1024)) return item.jsdelivrUrl;
if (item.remoteUrl) return item.remoteUrl;
}
return getBestPublicUrl(item);
}
function getSameOriginDownloadUrl(item) {
if (!item || !item.isGitHub || !item.pagesUrl) return '';
if (typeof window === 'undefined' || !window.location) return '';
if (!window.location.hostname.endsWith('github.io')) return '';
try {
const resolved = new URL(item.pagesUrl, getPagesBaseUrl());
if (resolved.origin === window.location.origin) return resolved.href;
} catch (e) {}
return '';
}
function getRealMimeForItem(item, dlName) {
const m = ((item && item.mimeType) || '').trim().toLowerCase();
if (m && m !== 'application/octet-stream') return m;
const guessed = guessMimeFromName(dlName || (item && item.fileName) || '');
return guessed || 'application/octet-stream';
}
function trySyncNativeFileShare(bytes, dlName, realMime, title) {
try {
if (typeof File !== 'undefined' && navigator.share && navigator.canShare) {
const fileObj = new File([bytes], dlName, { type: realMime });
if (navigator.canShare({ files: [fileObj] })) {
navigator.share({ files: [fileObj], title: title || dlName }).catch(err => {
if (err && err.name !== 'AbortError') showToast('يمكنك أيضاً استخدام زر «فتح خارجي» ثم الحفظ في الملفات');
});
return true;
}
}
} catch (e) {}
return false;
}
function getSafeDownloadFilename(item) {
const rawName = String((item && (item.fileName || item.title)) || 'lumina-file').trim();
const cleaned = rawName.replace(/[\\/:*?"<>|]+/g, ' ').replace(/\s+/g, ' ').trim() || 'lumina-file';
if (/\.(pdf|pptx?|docx?|xlsx?|txt|md|json|png|jpe?g|webp|gif|mp3|m4a|wav|ogg|opus|aac|webm|flac|mp4|m4v|mov|mkv|avi|ogv)$/i.test(cleaned)) return cleaned;
const mime = ((item && item.mimeType) || '').toLowerCase();
const extMap = {
'application/pdf': '.pdf',
'application/vnd.ms-powerpoint': '.ppt',
'application/vnd.openxmlformats-officedocument.presentationml.presentation': '.pptx',
'application/msword': '.doc',
'application/vnd.openxmlformats-officedocument.wordprocessingml.document': '.docx',
'application/vnd.ms-excel': '.xls',
'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': '.xlsx',
'audio/mpeg': '.mp3',
'audio/mp4': '.m4a',
'audio/wav': '.wav',
'audio/ogg': '.ogg',
'audio/aac': '.aac',
'audio/webm': '.webm',
'audio/flac': '.flac',
'video/mp4': '.mp4',
'video/quicktime': '.mov',
'video/x-matroska': '.mkv',
'video/ogg': '.ogv',
'image/png': '.png',
'image/jpeg': '.jpg',
'image/webp': '.webp',
'image/gif': '.gif',
'text/plain': '.txt',
'application/json': '.json'
};
return cleaned + (extMap[mime] || '');
}
function renderDirectDownloadBtnHtml(item, label = 'تحميل', cls = 'btn btn-outline btn-sm', ariaTitle = '') {
const dlIcon = '<svg class="svg-ic sm" viewBox="0 0 24 24"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>';
const content = label ? `${dlIcon}<span>${escapeHtml(label)}</span>` : dlIcon;
const titleAttrs = ariaTitle ? ` title="${escapeAttr(ariaTitle)}" aria-label="${escapeAttr(ariaTitle)}"` : '';
const sameOrigin = getSameOriginDownloadUrl(item);
if (sameOrigin && !item.isLink) {
const dlName = getSafeDownloadFilename(item);
const inlineStyle = label ? '' : ' style="text-decoration:none;display:inline-flex;align-items:center;justify-content:center;"';
return `<a class="${cls}" href="${escapeAttr(sameOrigin)}" download="${escapeAttr(dlName)}" rel="noopener noreferrer" onclick="handleDirectDownloadClick(event, '${item.id}')"${titleAttrs}${inlineStyle}>${content}</a>`;
}
return `<button type="button" class="${cls}" onclick="downloadItem('${item.id}')"${titleAttrs}>${content}</button>`;
}
function handleDirectDownloadClick(event, id) {
const item = allItemsById.get(id);
if (!item) {
if (event) event.preventDefault();
return;
}
const sameOrigin = getSameOriginDownloadUrl(item);
if (!isSafeDirectSameOriginDownload(sameOrigin)) {
if (event) event.preventDefault();
downloadItem(id);
return;
}
showToast(isIOSDevice() ? 'اضغط «تنزيل» ليُحفظ الملف في تطبيق الملفات ← التنزيلات' : 'بدأ تنزيل الملف على جهازك ✓');
}
function closeIosSaveModal() {
if (pendingIosDownload && pendingIosDownload.blobUrl) {
const oldUrl = pendingIosDownload.blobUrl;
setTimeout(() => { try { URL.revokeObjectURL(oldUrl); } catch (e) {} }, 30000);
}
pendingIosDownload = null;
closeModal('iosSaveModal');
}
function openIosSaveModal(payload) {
pendingIosDownload = payload;
const titleEl = document.getElementById('iosSaveModalTitle');
const hintEl = document.getElementById('iosSaveModalHint');
const shareBtn = document.getElementById('iosSaveShareBtn');
const directEl = document.getElementById('iosSaveDirectLink');
const copyBtn = document.getElementById('iosSaveCopySiteBtn');
if (titleEl) titleEl.textContent = payload.fileName || payload.title || 'حفظ الملف';
if (hintEl) {
hintEl.textContent = payload.isInApp
? 'أنت فاتح الموقع من داخل تطبيق (مثل واتساب أو إنستغرام) على الآيفون. للتحميل المباشر افتح الموقع في Safari، أو اضغط الزر بالأسفل لحفظ/مشاركة الملف.'
: 'الملف جاهز الآن للحفظ على الآيفون — اضغط الزر بالأسفل واختر «حفظ في الملفات» أو «تنزيل».';
}
if (shareBtn) {
shareBtn.textContent = payload.bytes ? 'حفظ في الملفات / مشاركة الآن' : 'تجهيز ومشاركة الملف';
}
if (directEl) {
if (payload.pubUrl) {
directEl.href = payload.pubUrl;
directEl.classList.remove('hidden');
} else {
directEl.classList.add('hidden');
}
}
if (copyBtn) copyBtn.classList.toggle('hidden', !payload.isInApp);
openModal('iosSaveModal');
}
async function triggerPendingIosSave() {
if (!pendingIosDownload) return;
const p = pendingIosDownload;
if (!p.bytes && p.item) {
const btn = document.getElementById('iosSaveShareBtn');
if (btn) { btn.disabled = true; btn.textContent = 'جاري تجهيز الملف...'; }
try {
p.bytes = await loadItemBytesFast(p.item);
if (btn) { btn.disabled = false; btn.textContent = 'اضغط الآن لحفظ الملف ✓'; }
showToast('الملف جاهز — اضغط الزر مرة أخرى للحفظ');
} catch (e) {
if (btn) { btn.disabled = false; btn.textContent = 'تجهيز ومشاركة الملف'; }
showToast('تعذر سحب الملف — جرّب «فتح الملف مباشرة»');
}
return;
}
if (!p.bytes) return;
const fileMime = p.mimeType || 'application/octet-stream';
try {
if (typeof File !== 'undefined' && navigator.share && navigator.canShare) {
const fileObj = new File([p.bytes], p.fileName, { type: fileMime });
if (navigator.canShare({ files: [fileObj] })) {
await navigator.share({ files: [fileObj], title: p.title || p.fileName });
closeIosSaveModal();
return;
}
}
} catch (e) {
if (e && e.name === 'AbortError') return;
}
const realMime = getRealMimeForItem({ mimeType: fileMime, fileName: p.fileName }, p.fileName);
const dlBlob = new Blob([p.bytes], { type: realMime });
if (p.blobUrl) { try { URL.revokeObjectURL(p.blobUrl); } catch (e) {} }
p.blobUrl = URL.createObjectURL(dlBlob);
const a = document.createElement('a');
a.href = p.blobUrl;
a.download = p.fileName;
document.body.appendChild(a);
a.click();
document.body.removeChild(a);
showToast('اضغط «تنزيل» ليُحفظ الملف في تطبيق الملفات ← التنزيلات');
const keepUrl = p.blobUrl;
pendingIosDownload = null;
closeModal('iosSaveModal');
setTimeout(() => { try { URL.revokeObjectURL(keepUrl); } catch (e) {} }, 300000);
}
async function downloadItem(id) {
const item = allItemsById.get(id);
if (!item) return;
const dlName = getSafeDownloadFilename(item);
const realMime = getRealMimeForItem(item, dlName);
const sameOriginUrl = getSameOriginDownloadUrl(item);
const isOnline = typeof navigator === 'undefined' || navigator.onLine !== false;
const inAppIOS = isIOSInAppBrowser();
if (isIOSDevice() && ramFileCache.has(id)) {
const cachedBytes = ramFileCache.get(id).bytes;
if (cachedBytes && trySyncNativeFileShare(cachedBytes, dlName, realMime, item.title)) {
return;
}
}
if (isSafeDirectSameOriginDownload(sameOriginUrl)) {
const a = document.createElement('a');
a.href = sameOriginUrl;
a.download = dlName;
a.rel = 'noopener noreferrer';
document.body.appendChild(a);
a.click();
document.body.removeChild(a);
showToast(isIOSDevice() ? 'اضغط «تنزيل» ليُحفظ الملف في تطبيق الملفات ← التنزيلات' : 'بدأ تنزيل الملف على جهازك ✓');
return;
}
if (inAppIOS && item.isGitHub) {
openIosSaveModal({
item,
bytes: ramFileCache.has(id) ? ramFileCache.get(id).bytes : null,
fileName: dlName,
mimeType: realMime,
title: item.title,
pubUrl: getSafeDirectExternalUrl(item),
isInApp: true
});
return;
}
if (activeDownloadIds.has(id)) {
showToast('جاري تحميل هذا الملف بالفعل...');
return;
}
activeDownloadIds.add(id);
try {
let lastToastPct = -1;
showToast('جاري تجهيز التحميل...');
const bytes = await loadItemBytesFast(item, (pct) => {
if (pct >= 15 && pct < 100 && pct - lastToastPct >= 25) {
lastToastPct = pct;
showToast(`جاري التحميل... ${pct}%`);
}
});
if (isIOSDevice()) {
openIosSaveModal({
item,
bytes,
fileName: dlName,
mimeType: realMime,
title: item.title,
pubUrl: item.isGitHub ? getSafeDirectExternalUrl(item) : '',
isInApp: inAppIOS
});
return;
}
const blob = new Blob([bytes], { type: realMime });
const url = URL.createObjectURL(blob);
const a = document.createElement('a');
a.href = url;
a.download = dlName;
document.body.appendChild(a);
a.click();
document.body.removeChild(a);
showToast('تم بدء تنزيل الملف ✓');
setTimeout(() => { try { URL.revokeObjectURL(url); } catch (e) {} }, 60000);
} catch (e) {
const pubUrl = getSafeDirectExternalUrl(item);
if (pubUrl) {
if (isIOSDevice()) {
openIosSaveModal({
item,
bytes: null,
fileName: dlName,
mimeType: realMime,
title: item.title,
pubUrl,
isInApp: inAppIOS
});
} else {
window.open(pubUrl, '_blank', 'noopener,noreferrer');
showToast('تم فتح رابط التحميل المباشر');
}
} else {
showToast('تعذر تحميل الملف حالياً، تحقق من الاتصال');
}
} finally {
activeDownloadIds.delete(id);
}
}
async function deleteItem(id) {
if (guardTouchLock()) return;
const item = allItemsById.get(id);
if (!item || item.isGitHub) return;
if (!luminaConfirm('هل أنت متأكد من حذف هذا العنصر من جهازك؟')) return;
if (currentPlayingId === id) stopAnyAudio();
await dbDeleteItem(id);
await dbDeleteOfflineItem(id);
ramFileCache.delete(id);
delete offlineSavedIds[id];
if (completedMap[id]) { delete completedMap[id]; saveCompletedState(); }
if (highYieldMap[id]) { delete highYieldMap[id]; saveHighYieldState(); }
if (audioProgressMap[id]) { delete audioProgressMap[id]; saveAudioProgressState(); }
if (videoProgressMap[id]) { delete videoProgressMap[id]; saveVideoProgressState(); }
if (pdfPagesMemoryMap[id]) { delete pdfPagesMemoryMap[id]; safeStorageSet('lumina_pdf_pages_v1', JSON.stringify(pdfPagesMemoryMap)); }
if (notesMap[id]) { delete notesMap[id]; saveNotesState(); }
if (sketchesMap[id]) { delete sketchesMap[id]; saveSketchesState(id); }
if (bookmarksMap[id]) { delete bookmarksMap[id]; saveBookmarksState(); }
if (pdfBookmarksMap[id]) { delete pdfBookmarksMap[id]; savePdfBookmarksState(); }
if (audioPlayQueue.includes(id)) {
audioPlayQueue = audioPlayQueue.filter(qid => qid !== id);
updateMiniQueueUI();
}
if (quizHistoryMap[id]) { delete quizHistoryMap[id]; saveQuizHistoryState(); }
let coChanged = false;
Object.keys(customOrderMap || {}).forEach(k => {
const e = customOrderMap[k];
if (e && Array.isArray(e.ids) && e.ids.includes(id)) {
e.ids = e.ids.filter(x => x !== id);
if (!e.ids.length) delete customOrderMap[k];
coChanged = true;
}
});
if (coChanged) saveCustomOrderState();
let clipsChanged = false;
Object.keys(audioClipsMap || {}).forEach(s => {
if (Array.isArray(audioClipsMap[s])) {
const before = audioClipsMap[s].length;
audioClipsMap[s] = audioClipsMap[s].filter(c => c && c.itemId !== id);
if (audioClipsMap[s].length !== before) clipsChanged = true;
}
});
if (clipsChanged) saveAudioClipsState();
if (slideAudioLinksMap[id]) { delete slideAudioLinksMap[id]; saveSlideAudioLinksState(); }
if (pinnedItemIds.includes(id)) { pinnedItemIds = pinnedItemIds.filter(x => x !== id); savePinnedItemsState(); renderPinnedItemsBar(); }
await refreshLocalData();
refreshSearchIfActive();
showToast('تم الحذف');
}

let previewAutoSyncActive = false;
let previewSyncLastJumpedPage = 0;
function findBestMatchingRecordingForPdf(pdfItem) {
if (!pdfItem) return '';
const saved = slideAudioLinksMap[pdfItem.id];
if (saved && saved.recId && allItemsById.has(saved.recId)) return saved.recId;
const recs = allItems.filter(i => i.subject === pdfItem.subject && i.kind === 'recordings' && !i.isLink && !isVideoItem(i));
if (!recs.length) return '';
const pdfNum = extractItemNumber(pdfItem);
if (pdfNum) {
const numMatch = recs.find(r => {
const rn = extractItemNumber(r);
return rn && rn.primary === pdfNum.primary && (pdfNum.secondary === 0 || rn.secondary === pdfNum.secondary);
});
if (numMatch) return numMatch.id;
}
return recs[0].id;
}
function togglePreviewAudioSync() {
if (!activePreviewItemId) return;
const bar = document.getElementById('previewAudioSyncBar');
const btn = document.getElementById('btnPreviewAudioSync');
if (!bar) return;
const nowHidden = bar.classList.toggle('hidden');
if (btn) btn.classList.toggle('btn-primary', !nowHidden);
if (!nowHidden) {
populatePreviewSyncBar();
}
if (activePreviewController && activePreviewController.refit) {
setTimeout(() => activePreviewController && activePreviewController.refit(), 60);
}
}
function populatePreviewSyncBar() {
if (!activePreviewItemId) return;
const pdfItem = allItemsById.get(activePreviewItemId);
const sel = document.getElementById('previewSyncRecSelect');
if (!pdfItem || !sel) return;
const recs = sortItemsSmartly(allItems.filter(i => i.subject === pdfItem.subject && i.kind === 'recordings' && !i.isLink && !isVideoItem(i)), 'asc');
if (!recs.length) {
sel.innerHTML = `<option value="">لا توجد ريكوردات في هذه المادة</option>`;
renderPreviewSyncLinksStrip();
return;
}
const bestId = findBestMatchingRecordingForPdf(pdfItem);
sel.innerHTML = recs.map(r => `<option value="${r.id}">${escapeHtml(r.title)}</option>`).join('');
if (bestId) sel.value = bestId;
if (!slideAudioLinksMap[pdfItem.id]) {
slideAudioLinksMap[pdfItem.id] = { recId: sel.value, links: [] };
} else if (!slideAudioLinksMap[pdfItem.id].recId) {
slideAudioLinksMap[pdfItem.id].recId = sel.value;
}
updatePreviewSyncButtonsUI();
renderPreviewSyncLinksStrip();
}
function onPreviewSyncRecChange(recId) {
if (!activePreviewItemId) return;
if (!slideAudioLinksMap[activePreviewItemId]) slideAudioLinksMap[activePreviewItemId] = { recId: '', links: [] };
slideAudioLinksMap[activePreviewItemId].recId = String(recId || '');
saveSlideAudioLinksState();
updatePreviewSyncButtonsUI();
renderPreviewSyncLinksStrip();
}
function togglePreviewSyncPlayPause() {
const sel = document.getElementById('previewSyncRecSelect');
const recId = sel ? sel.value : '';
if (!recId) { showToast('لا يوجد ريكورد محدد للربط'); return; }
togglePlayAudio(recId);
setTimeout(updatePreviewSyncButtonsUI, 120);
}
function pinCurrentPdfPageToAudio() {
if (guardTouchLock()) return;
if (!activePreviewItemId) return;
const sel = document.getElementById('previewSyncRecSelect');
const recId = sel ? sel.value : '';
if (!recId) { showToast('اختر ريكورد أولاً لربط الصفحة به'); return; }
const page = (activePreviewController && typeof activePreviewController.getPage === 'function') ? activePreviewController.getPage() : 1;
let time = 0;
if (currentPlayingId === recId && currentAudioObj) time = currentAudioObj.currentTime || 0;
else if (audioProgressMap[recId]) time = Number(audioProgressMap[recId].time) || 0;
if (!slideAudioLinksMap[activePreviewItemId]) slideAudioLinksMap[activePreviewItemId] = { recId, links: [] };
const entry = slideAudioLinksMap[activePreviewItemId];
entry.recId = recId;
entry.links = (entry.links || []).filter(l => l.page !== page);
entry.links.push({ page, time: Math.round(time) });
entry.links.sort((a, b) => a.time - b.time);
saveSlideAudioLinksState();
renderPreviewSyncLinksStrip();
showToast(`تم ربط صفحة ${page} بالدقيقة ${formatSeconds(time)} ✓`);
}
function jumpToSlideAudioLink(page, time) {
if (activePreviewController && typeof activePreviewController.jumpToPage === 'function') {
activePreviewController.jumpToPage(page);
}
const sel = document.getElementById('previewSyncRecSelect');
const recId = sel ? sel.value : '';
if (recId) {
jumpToBookmark(recId, time);
setTimeout(updatePreviewSyncButtonsUI, 150);
}
}
function deleteSlideAudioLink(page, event) {
if (event) event.stopPropagation();
if (guardTouchLock()) return;
if (!activePreviewItemId || !slideAudioLinksMap[activePreviewItemId]) return;
slideAudioLinksMap[activePreviewItemId].links = (slideAudioLinksMap[activePreviewItemId].links || []).filter(l => l.page !== page);
saveSlideAudioLinksState();
renderPreviewSyncLinksStrip();
}
function togglePreviewAutoSync() {
previewAutoSyncActive = !previewAutoSyncActive;
previewSyncLastJumpedPage = 0;
updatePreviewSyncButtonsUI();
showToast(previewAutoSyncActive ? 'التزامن التلقائي مفعّل — ستتقلّب الصفحات تلقائياً مع الريكورد ✓' : 'تم إيقاف التزامن التلقائي');
}
function updatePreviewSyncButtonsUI() {
const sel = document.getElementById('previewSyncRecSelect');
const recId = sel ? sel.value : '';
const playBtn = document.getElementById('btnPreviewSyncPlay');
const timeLbl = document.getElementById('previewSyncTimeLbl');
const autoBtn = document.getElementById('btnPreviewAutoSync');
const isPlayingThis = !!(recId && currentPlayingId === recId && currentAudioObj && !currentAudioObj.paused);
if (playBtn) playBtn.textContent = isPlayingThis ? '⏸ إيقاف' : '▶ تشغيل';
if (timeLbl) {
const curT = (recId && currentPlayingId === recId && currentAudioObj)
? (currentAudioObj.currentTime || 0)
: ((recId && audioProgressMap[recId]) ? (Number(audioProgressMap[recId].time) || 0) : 0);
timeLbl.textContent = formatSeconds(curT);
}
if (autoBtn) {
autoBtn.classList.toggle('btn-primary', previewAutoSyncActive);
autoBtn.classList.toggle('btn-outline', !previewAutoSyncActive);
autoBtn.textContent = previewAutoSyncActive ? 'تزامن تلقائي ✓' : 'تزامن تلقائي';
}
}
function renderPreviewSyncLinksStrip() {
const strip = document.getElementById('previewSyncLinksStrip');
if (!strip || !activePreviewItemId) return;
const entry = slideAudioLinksMap[activePreviewItemId];
const links = (entry && Array.isArray(entry.links)) ? entry.links : [];
if (!links.length) {
strip.innerHTML = `<span style="font-size:11px;color:var(--text-muted);font-weight:600;">شغّل الريكورد واضغط «+ ربط الصفحة» لتثبيت دقيقة بداية كل سلايد.</span>`;
return;
}
strip.innerHTML = links.map(l => `
        <span class="bm-chip" onclick="jumpToSlideAudioLink(${l.page}, ${l.time})" title="الانتقال إلى صفحة ${l.page} والدقيقة ${formatSeconds(l.time)}">
          <span>ص ${l.page}</span>
          <span class="time">⇄ ${formatSeconds(l.time)}</span>
          <button type="button" class="del" onclick="deleteSlideAudioLink(${l.page}, event)" title="حذف">✕</button>
        </span>
      `).join('');
}
function updatePreviewAudioSyncTick(recId, curTime) {
if (!activePreviewItemId) return;
const bar = document.getElementById('previewAudioSyncBar');
if (!bar || bar.classList.contains('hidden')) return;
const sel = document.getElementById('previewSyncRecSelect');
if (!sel || sel.value !== recId) return;
const timeLbl = document.getElementById('previewSyncTimeLbl');
if (timeLbl) timeLbl.textContent = formatSeconds(curTime);
const playBtn = document.getElementById('btnPreviewSyncPlay');
if (playBtn && currentAudioObj) playBtn.textContent = currentAudioObj.paused ? '▶ تشغيل' : '⏸ إيقاف';
if (!previewAutoSyncActive) return;
const entry = slideAudioLinksMap[activePreviewItemId];
const links = (entry && Array.isArray(entry.links)) ? entry.links : [];
if (!links.length) return;
let targetPage = 0;
for (let i = 0; i < links.length; i++) {
if (curTime + 0.35 >= links[i].time) targetPage = links[i].page;
else break;
}
if (targetPage > 0 && targetPage !== previewSyncLastJumpedPage && activePreviewController && typeof activePreviewController.jumpToPage === 'function') {
previewSyncLastJumpedPage = targetPage;
if (typeof activePreviewController.getPage !== 'function' || activePreviewController.getPage() !== targetPage) {
activePreviewController.jumpToPage(targetPage);
}
}
}
let pendingClipItemId = null;
let activeAudioClipPlay = null;
let audioClipSequenceQueue = [];
function parseTimeToSeconds(raw) {
const s = String(raw || '').trim()
.replace(/[\u0660-\u0669]/g, d => String(d.charCodeAt(0) - 0x0660))
.replace(/[\u06F0-\u06F9]/g, d => String(d.charCodeAt(0) - 0x06F0));
if (!s) return NaN;
const parts = s.split(':').map(p => parseInt(p.trim(), 10));
if (parts.some(isNaN)) return NaN;
if (parts.length === 1) return Math.max(0, parts[0]);
if (parts.length === 2) return Math.max(0, parts[0] * 60 + parts[1]);
if (parts.length === 3) return Math.max(0, parts[0] * 3600 + parts[1] * 60 + parts[2]);
return NaN;
}
function openAudioClipModal(itemId) {
if (guardTouchLock()) return;
const item = allItemsById.get(itemId);
if (!item) return;
pendingClipItemId = itemId;
let cur = 0;
if (currentPlayingId === itemId && currentAudioObj) cur = Math.floor(currentAudioObj.currentTime || 0);
else if (audioProgressMap[itemId]) cur = Math.floor(Number(audioProgressMap[itemId].time) || 0);
const nameEl = document.getElementById('audioClipRecName');
const sInp = document.getElementById('clipStartInput');
const eInp = document.getElementById('clipEndInput');
const nInp = document.getElementById('clipNoteInput');
if (nameEl) nameEl.textContent = item.title;
if (sInp) sInp.value = formatSeconds(cur);
if (eInp) eInp.value = formatSeconds(cur + 25);
if (nInp) nInp.value = '';
openModal('audioClipModal');
}
function captureClipTime(which) {
if (!pendingClipItemId) return;
let cur = 0;
if (currentPlayingId === pendingClipItemId && currentAudioObj) cur = Math.floor(currentAudioObj.currentTime || 0);
else if (audioProgressMap[pendingClipItemId]) cur = Math.floor(Number(audioProgressMap[pendingClipItemId].time) || 0);
const inp = document.getElementById(which === 'end' ? 'clipEndInput' : 'clipStartInput');
if (inp) inp.value = formatSeconds(cur);
}
function saveAudioClip() {
if (guardTouchLock()) return;
if (!pendingClipItemId) return;
const item = allItemsById.get(pendingClipItemId);
if (!item) return;
const startSec = parseTimeToSeconds(document.getElementById('clipStartInput').value);
const endSec = parseTimeToSeconds(document.getElementById('clipEndInput').value);
const note = (document.getElementById('clipNoteInput').value || '').trim() || 'مقطع مهم';
if (!isFinite(startSec) || !isFinite(endSec) || endSec <= startSec) {
showToast('تأكّد من أن وقت النهاية أكبر من وقت البداية (مثال: 05:10 إلى 05:35)');
return;
}
const subId = item.subject || currentSubject;
if (!Array.isArray(audioClipsMap[subId])) audioClipsMap[subId] = [];
audioClipsMap[subId].push({
id: 'clip-' + Date.now() + '-' + Math.random().toString(36).slice(2, 5),
itemId: item.id,
start: startSec,
end: endSec,
note: note.slice(0, 80)
});
saveAudioClipsState();
pendingClipItemId = null;
closeModal('audioClipModal');
renderSubjectAudioClips();
showToast('تم حفظ المقطع الصوتي للمراجعة ✓');
}
function deleteAudioClip(clipId) {
if (guardTouchLock()) return;
if (!currentSubject || !Array.isArray(audioClipsMap[currentSubject])) return;
audioClipsMap[currentSubject] = audioClipsMap[currentSubject].filter(c => c.id !== clipId);
if (activeAudioClipPlay && activeAudioClipPlay.id === clipId) stopActiveClipSequence();
saveAudioClipsState();
renderSubjectAudioClips();
showToast('تم حذف المقطع الصوتي');
}
function playAudioClip(clipId, keepQueue = false) {
if (!currentSubject) return;
const clips = Array.isArray(audioClipsMap[currentSubject]) ? audioClipsMap[currentSubject] : [];
const clip = clips.find(c => c.id === clipId);
if (!clip) return;
if (!keepQueue) audioClipSequenceQueue = [];
activeAudioClipPlay = clip;
renderSubjectAudioClips();
jumpToBookmark(clip.itemId, clip.start);
}
function playAllSubjectClips() {
if (!currentSubject) return;
const clips = (Array.isArray(audioClipsMap[currentSubject]) ? audioClipsMap[currentSubject] : []).filter(c => allItemsById.has(c.itemId));
if (!clips.length) return;
audioClipSequenceQueue = clips.slice(1).map(c => c.id);
playAudioClip(clips[0].id, true);
showToast(`جاري تشغيل ${clips.length} مقاطع صوتية متتالية`);
}
function stopActiveClipSequence() {
activeAudioClipPlay = null;
audioClipSequenceQueue = [];
stopAnyAudio();
renderSubjectAudioClips();
}
function handleActiveClipEnded() {
const nextClipId = audioClipSequenceQueue.shift();
if (nextClipId) {
playAudioClip(nextClipId, true);
return;
}
activeAudioClipPlay = null;
if (currentAudioObj && !currentAudioObj.paused) {
audioUserPaused = true;
currentAudioObj.pause();
}
renderSubjectAudioClips();
showToast('انتهى تشغيل المقطع الصوتي ✓');
}
function renderSubjectAudioClips() {
const box = document.getElementById('subjectAudioClipsBox');
if (!box || !currentSubject) return;
const clips = (Array.isArray(audioClipsMap[currentSubject]) ? audioClipsMap[currentSubject] : []).filter(c => allItemsById.has(c.itemId));
if (!clips.length) {
box.classList.add('hidden');
box.innerHTML = '';
return;
}
const totalSec = clips.reduce((acc, c) => acc + Math.max(0, c.end - c.start), 0);
box.classList.remove('hidden');
box.innerHTML = `
        <div class="audio-clips-head">
          <div>
            <div style="font-size:13.5px;font-weight:800;">مقاطع المادة الصوتية (${clips.length})</div>
            <div style="font-size:11px;color:var(--text-muted);">المدة الإجمالية للمراجعة السريعة: ${formatSeconds(totalSec)}</div>
          </div>
          <div style="display:flex;gap:5px;flex-wrap:wrap;">
            ${activeAudioClipPlay
              ? `<button type="button" class="btn btn-danger btn-sm" onclick="stopActiveClipSequence()">■ إيقاف</button>`
              : `<button type="button" class="btn btn-primary btn-sm" onclick="playAllSubjectClips()">▶ تشغيل الكل متتالياً</button>`}
          </div>
        </div>
        <div class="audio-clips-list">
          ${clips.map(c => {
            const rec = allItemsById.get(c.itemId);
            const isPlaying = !!(activeAudioClipPlay && activeAudioClipPlay.id === c.id);
            return `
              <div class="audio-clip-row ${isPlaying ? 'is-playing' : ''}">
                <div class="audio-clip-meta">
                  <div class="audio-clip-title">${escapeHtml(c.note)}</div>
                  <div class="audio-clip-sub">
                    <span class="audio-clip-range-pill">${formatSeconds(c.start)} → ${formatSeconds(c.end)}</span>
                    <span>${rec ? escapeHtml(rec.title) : ''}</span>
                  </div>
                </div>
                <div style="display:inline-flex;gap:4px;flex-shrink:0;">
                  <button type="button" class="btn ${isPlaying ? 'btn-primary' : 'btn-outline'} btn-sm" onclick="playAudioClip('${c.id}')">${isPlaying ? '▶ يعمل' : '▶ تشغيل'}</button>
                  <button type="button" class="btn btn-danger btn-sm" onclick="deleteAudioClip('${c.id}')" title="حذف">✕</button>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      `;
}

function updatePreviewReadingProgress(page, total) {
const bar = document.getElementById('previewReadProgressBar');
const fill = document.getElementById('previewReadProgressFill');
if (!bar || !fill) return;
if (!total || total <= 1) {
bar.classList.add('hidden');
return;
}
bar.classList.remove('hidden');
const pct = Math.max(2, Math.min(100, Math.round((page / total) * 100)));
fill.style.width = pct + '%';
}
