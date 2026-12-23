/* ================= 5-TAB SWITCHING ================= */
const tabButtons = document.querySelectorAll('.tab-btn');
const tabPanels = document.querySelectorAll('.tab-panel');

tabButtons.forEach((button) => {
  button.addEventListener('click', () => {
    const targetPanel = document.getElementById(button.dataset.tab);
    if (!targetPanel) return;

    tabButtons.forEach((btn) => {
      btn.classList.remove('active');
      btn.setAttribute('aria-selected', 'false');
    });
    tabPanels.forEach((panel) => panel.classList.remove('active'));

    button.classList.add('active');
    button.setAttribute('aria-selected', 'true');
    targetPanel.classList.add('active');
  });
});

/* ================= SINGLE-TRACK MUSIC PLAYER ================= */
// Sesuaikan ekstensi file di `src` kalau ternyata bukan .mp3 (misal .m4a / .mp4)
const track = {
  title: 'Ceritaku-Ceritamu',
  artist: 'Nadhif Basalamah',
  src: 'assets/music/ceritaku-ceritamu.mp3'
};

const audio = document.getElementById('audio-player');
const titleEl = document.getElementById('track-title');
const artistEl = document.getElementById('track-artist');
const playBtn = document.getElementById('play-btn');
const playIcon = document.getElementById('play-icon');
const pauseIcon = document.getElementById('pause-icon');
const progressBar = document.getElementById('progress-bar');
const currentTimeEl = document.getElementById('current-time');
const durationEl = document.getElementById('duration');
const errorEl = document.getElementById('audio-error');

function formatTime(seconds) {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

function setPlayingUI(isPlaying) {
  playIcon.hidden = isPlaying;
  pauseIcon.hidden = !isPlaying;
  playBtn.setAttribute('aria-label', isPlaying ? 'Pause track' : 'Play track');
  playBtn.title = isPlaying ? 'Pause' : 'Play';
}

function updateProgressUI(percent) {
  const safePercent = Math.min(100, Math.max(0, percent));
  progressBar.value = safePercent;
  progressBar.style.setProperty('--progress', `${safePercent}%`);
}

function loadTrack() {
  titleEl.textContent = track.title;
  artistEl.textContent = track.artist;
  audio.src = track.src;
  errorEl.hidden = true;
  updateProgressUI(0);
  setPlayingUI(false);
}

async function togglePlay() {
  if (!audio.src) return;

  if (audio.paused) {
    try {
      await audio.play();
      errorEl.hidden = true;
      setPlayingUI(true);
    } catch (err) {
      setPlayingUI(false);
      errorEl.hidden = false;
      console.error(`Gagal memutar "${track.src}":`, err);
    }
  } else {
    audio.pause();
    setPlayingUI(false);
  }
}

playBtn.addEventListener('click', togglePlay);

audio.addEventListener('loadedmetadata', () => {
  durationEl.textContent = formatTime(audio.duration);
  errorEl.hidden = true;
});

audio.addEventListener('timeupdate', () => {
  if (!Number.isFinite(audio.duration) || audio.duration <= 0) return;
  const percent = (audio.currentTime / audio.duration) * 100;
  currentTimeEl.textContent = formatTime(audio.currentTime);
  updateProgressUI(percent);
});

audio.addEventListener('ended', () => {
  audio.currentTime = 0;
  currentTimeEl.textContent = '0:00';
  updateProgressUI(0);
  setPlayingUI(false);
});

audio.addEventListener('error', () => {
  setPlayingUI(false);
  errorEl.hidden = false;
  console.error(`File audio gagal dimuat dari "${track.src}". Cek nama file & ekstensinya.`);
});

progressBar.addEventListener('input', () => {
  if (!Number.isFinite(audio.duration) || audio.duration <= 0) return;
  const percent = Number(progressBar.value);
  audio.currentTime = (percent / 100) * audio.duration;
  currentTimeEl.textContent = formatTime(audio.currentTime);
  updateProgressUI(percent);
});

loadTrack();