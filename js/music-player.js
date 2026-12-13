document.addEventListener('DOMContentLoaded', () => {
    const musicFolder = 'music/';
    const tracks = [
        'distorted-love.mp3',
        'distance.mp3',
        'i remember you.mp3',
        'looking for - sped up.mp3',
        'recalling memories that never existed.mp3'
    ];

    let currentTrackIndex = -1;
    let audio = null;

    const playerContainer = document.createElement('div');
    playerContainer.className = 'music-player';
    playerContainer.innerHTML = `
        <div class="player-controls">
            <button id="play-pause" class="player-btn" type="button" aria-pressed="false">play</button>
            <div class="track-info">
                <span id="track-name" class="track-name">initializing...</span>
                <span id="player-status" class="player-status" aria-live="polite">trying autoplay...</span>
                <div class="progress-bar">
                    <div id="progress" class="progress-fill"></div>
                </div>
            </div>
            <input type="range" id="volume" class="volume-slider" min="0" max="1" step="0.01" value="0.2">
        </div>
    `;

    document.body.appendChild(playerContainer);

    const playPauseBtn = document.getElementById('play-pause');
    const volumeSlider = document.getElementById('volume');
    const progressFill = document.getElementById('progress');
    const trackNameDisplay = document.getElementById('track-name');
    const playerStatus = document.getElementById('player-status');
    let playbackError = '';

    function updatePlaybackState(isPlaying) {
        playPauseBtn.textContent = isPlaying ? 'pause' : 'play';
        playPauseBtn.setAttribute('aria-pressed', String(isPlaying));
        playPauseBtn.classList.toggle('playing', isPlaying);
        playerStatus.textContent = isPlaying ? 'now playing' : playbackError || 'paused';
    }

    function playAudio() {
        if (!audio) return;

        playbackError = '';
        playerStatus.textContent = 'starting playback...';
        audio.play().then(() => {
            updatePlaybackState(true);
        }).catch((error) => {
            if (error && error.name === 'NotAllowedError') {
                playbackError = 'autoplay blocked — press play';
            } else {
                playbackError = 'unable to play — press play to retry';
            }
            updatePlaybackState(false);
        });
    }

    function loadRandomTrack() {
        let newIndex;
        do {
            newIndex = Math.floor(Math.random() * tracks.length);
        } while (newIndex === currentTrackIndex && tracks.length > 1);

        currentTrackIndex = newIndex;
        const trackFile = tracks[currentTrackIndex];

        if (audio) {
            audio.pause();
        }

        audio = new Audio(musicFolder + trackFile);
        audio.volume = volumeSlider.value;
        progressFill.style.width = '0%';
        playbackError = '';
        playerStatus.textContent = 'trying autoplay...';

        // Clean up display name (remove .mp3 and replace - with space)
        const displayName = trackFile.replace('.mp3', '').replace(/-/g, ' ');
        trackNameDisplay.textContent = displayName;

        audio.addEventListener('timeupdate', () => {
            const progress = Number.isFinite(audio.duration) && audio.duration > 0
                ? (audio.currentTime / audio.duration) * 100
                : 0;
            progressFill.style.width = `${progress}%`;
        });

        audio.addEventListener('play', () => updatePlaybackState(true));
        audio.addEventListener('pause', () => updatePlaybackState(false));
        audio.addEventListener('error', () => {
            playbackError = 'track unavailable';
            updatePlaybackState(false);
        });

        audio.addEventListener('ended', () => {
            loadRandomTrack();
            playAudio();
        });
    }

    playPauseBtn.addEventListener('click', () => {
        if (!audio) return;
        if (audio.paused) {
            playAudio();
        } else {
            audio.pause();
        }
    });

    volumeSlider.addEventListener('input', (e) => {
        if (audio) audio.volume = e.target.value;
    });

    // Handle initial load
    loadRandomTrack();

    // Try audible autoplay; browsers may require the visitor to press play.
    playAudio();
});
