const tracks = [
  { title: "Amber Hour",         artist: "Nomi Skye",    src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3" },
  { title: "Static & Stars",     artist: "Callum Reyes", src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3" },
  { title: "Low Tide Radio",     artist: "Marlowe Fen",  src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3" },
  { title: "Neon Coastline",     artist: "The Aviary",   src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3" },
  { title: "Dial Tone Blue",     artist: "Ines Wren",    src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3" },
  { title: "After Hours Static", artist: "Juno Vale",    src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-6.mp3" }
];

const audio = document.getElementById('audio');
const disc = document.getElementById('disc');
const discLabel = document.getElementById('discLabel');
const tonearm = document.getElementById('tonearm');
const songTitle = document.getElementById('songTitle');
const songArtist = document.getElementById('songArtist');
const progressBar = document.getElementById('progressBar');
const currentTimeEl = document.getElementById('currentTime');
const durationTimeEl = document.getElementById('durationTime');
const playBtn = document.getElementById('playBtn');
const playIcon = document.getElementById('playIcon');
const pauseIcon = document.getElementById('pauseIcon');
const prevBtn = document.getElementById('prevBtn');
const nextBtn = document.getElementById('nextBtn');
const volumeBar = document.getElementById('volumeBar');
const volIcon = document.getElementById('volIcon');
const playlistEl = document.getElementById('playlist');
const autoplayToggle = document.getElementById('autoplayToggle');

let currentIndex = 0;
let isPlaying = false;

function formatTime(sec) {
  if (!isFinite(sec) || isNaN(sec)) return "0:00";
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60).toString().padStart(2, '0');
  return `${m}:${s}`;
}

function renderPlaylist() {
  playlistEl.innerHTML = '';
  tracks.forEach((track, i) => {
    const li = document.createElement('li');
    li.tabIndex = 0;
    li.dataset.index = i;
    li.innerHTML = `
      <span class="track-num">${(i + 1).toString().padStart(2, '0')}</span>
      <span class="track-meta">
        <div class="t-title">${track.title}</div>
        <div class="t-artist">${track.artist}</div>
      </span>
      <span class="track-dur" id="dur-${i}">–:–</span>
    `;
    li.addEventListener('click', () => loadTrack(i, true));
    li.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); loadTrack(i, true); }
    });
    playlistEl.appendChild(li);
  });
  updateActiveRow();
}

function updateActiveRow() {
  [...playlistEl.children].forEach((li, i) => {
    li.classList.toggle('active', i === currentIndex);
  });
}

function preloadDurations() {
  tracks.forEach((track, i) => {
    const probe = new Audio();
    probe.preload = 'metadata';
    probe.src = track.src;
    probe.addEventListener('loadedmetadata', () => {
      const el = document.getElementById(`dur-${i}`);
      if (el) el.textContent = formatTime(probe.duration);
    });
  });
}

function loadTrack(index, autoplay) {
  currentIndex = (index + tracks.length) % tracks.length;
  const track = tracks[currentIndex];
  audio.src = track.src;
  songTitle.textContent = track.title;
  songArtist.textContent = track.artist;
  discLabel.textContent = (currentIndex + 1).toString().padStart(2, '0');
  progressBar.value = 0;
  updateProgressFill(0);
  currentTimeEl.textContent = "0:00";
  durationTimeEl.textContent = "0:00";
  updateActiveRow();
  if (autoplay) {
    audio.play().catch(() => {});
  }
}

function updatePlayState(playing) {
  isPlaying = playing;
  playIcon.style.display = playing ? 'none' : 'block';
  pauseIcon.style.display = playing ? 'block' : 'none';
  playBtn.setAttribute('aria-label', playing ? 'Pause' : 'Play');
  disc.classList.toggle('spinning', playing);
  tonearm.classList.toggle('playing', playing);
}

function togglePlay() {
  if (audio.paused) {
    audio.play().catch(() => {});
  } else {
    audio.pause();
  }
}

function updateProgressFill(pct) {
  progressBar.style.background =
    `linear-gradient(to right, var(--amber) ${pct}%, var(--groove) ${pct}%)`;
}

playBtn.addEventListener('click', togglePlay);
prevBtn.addEventListener('click', () => loadTrack(currentIndex - 1, true));
nextBtn.addEventListener('click', () => loadTrack(currentIndex + 1, true));

audio.addEventListener('play', () => updatePlayState(true));
audio.addEventListener('pause', () => updatePlayState(false));

audio.addEventListener('timeupdate', () => {
  if (audio.duration) {
    const pct = (audio.currentTime / audio.duration) * 100;
    progressBar.value = pct;
    updateProgressFill(pct);
    currentTimeEl.textContent = formatTime(audio.currentTime);
  }
});

audio.addEventListener('loadedmetadata', () => {
  durationTimeEl.textContent = formatTime(audio.duration);
});

audio.addEventListener('ended', () => {
  if (autoplayToggle.checked) {
    loadTrack(currentIndex + 1, true);
  } else {
    updatePlayState(false);
    progressBar.value = 0;
    updateProgressFill(0);
  }
});

progressBar.addEventListener('input', () => {
  if (audio.duration) {
    audio.currentTime = (progressBar.value / 100) * audio.duration;
    updateProgressFill(progressBar.value);
  }
});

volumeBar.addEventListener('input', () => {
  audio.volume = volumeBar.value / 100;
  volIcon.style.opacity = volumeBar.value == 0 ? 0.4 : 1;
});

// init
audio.volume = volumeBar.value / 100;
renderPlaylist();
preloadDurations();
loadTrack(0, false);