// === Configuration: Multiple Sources ===
const PLAYLISTS = {
    ph: { name: "Philippines", url: "https://iptv-org.github.io/iptv/countries/ph.m3u" },
    us: { name: "United States", url: "https://iptv-org.github.io/iptv/countries/us.m3u" },
    uk: { name: "United Kingdom", url: "https://iptv-org.github.io/iptv/countries/uk.m3u" },
    ca: { name: "Canada", url: "https://iptv-org.github.io/iptv/countries/ca.m3u" },
    au: { name: "Australia", url: "https://iptv-org.github.io/iptv/countries/au.m3u" },
    global_news: { name: "Global News", url: "https://iptv-org.github.io/iptv/categories/news.m3u" },
    global_sports: { name: "Global Sports", url: "https://iptv-org.github.io/iptv/categories/sports.m3u" },
    global_movies: { name: "Global Movies", url: "https://iptv-org.github.io/iptv/categories/movies.m3u" }
};

const channelSelect = document.getElementById('channel-select');
const sourceSelect = document.getElementById('source-select');
const playBtn = document.getElementById('play-btn');
const stopBtn = document.getElementById('stop-btn');
const video = document.getElementById('video');
const statusEl = document.getElementById('status');
const searchInput = document.getElementById('search-input');
const favToggleBtn = document.getElementById('fav-toggle-btn');
const addFavBtn = document.getElementById('add-fav-btn');

let channels = [];
let filteredChannels = [];
let hls = null;
let showFavoritesOnly = false;
let favorites = JSON.parse(localStorage.getItem('tvFavorites')) || [];
let currentChannelName = null; // Tracking sa kasalukuyang channel para sa favorites

const AUTOPLAY_ON_OPEN = true;
const CORS_PROXY = 'https://corsproxy.io/?';

function setStatus(msg, isError = false) {
    statusEl.textContent = msg;
    statusEl.style.color = isError ? '#ef4444' : '#8b949e';
}

// === Stop Stream ===
function stopStream() {
    if (hls) { hls.destroy(); hls = null; }
    video.pause();
    video.removeAttribute('src');
    video.load();
}

// === Save Favorites ===
function saveFavorites() {
    localStorage.setItem('tvFavorites', JSON.stringify(favorites));
}

// === Load Playlist ===
async function loadPlaylist(sourceKey) {
    channelSelect.innerHTML = '<option value="">-- Loading channels... --</option>';
    channels = [];
    
    const playlistInfo = PLAYLISTS[sourceKey];
    if (!playlistInfo) return;

    setStatus(`Loading ${playlistInfo.name}...`);

    try {
        const response = await fetch(playlistInfo.url);
        if (!response.ok) throw new Error(`HTTP ${response.status}`);

        const text = await response.text();
        const lines = text.split('\n');
        let currentName = null;

        lines.forEach(line => {
            line = line.trim();
            if (line.startsWith('#EXTINF:')) {
                const parts = line.split(',');
                if (parts.length > 1) {
                    currentName = parts[parts.length - 1].trim();
                }
            } else if (line.startsWith('http') && currentName) {
                channels.push({ name: currentName, url: line });
                currentName = null;
            }
        });

        applyFilters();
        setStatus(`Loaded ${channels.length} channels from ${playlistInfo.name}.`);

        // AUTO-PLAY FIRST CHANNEL ON OPEN (PH only)
        if (AUTOPLAY_ON_OPEN && sourceKey === 'ph' && filteredChannels.length > 0) {
            channelSelect.value = '0';
            const first = filteredChannels[0];
            updateFavIcon(first.name);
            playStream(first.url, first.name, true);
        }
    } catch (error) {
        setStatus('❌ Error loading playlist: ' + error.message, true);
        console.error(error);
    }
}

// === Filter & Populate ===
function applyFilters() {
    const searchTerm = searchInput.value.toLowerCase();
    filteredChannels = channels.filter(ch => {
        const matchesSearch = ch.name.toLowerCase().includes(searchTerm);
        const matchesFav = showFavoritesOnly ? favorites.includes(ch.name) : true;
        return matchesSearch && matchesFav;
    });
    populateDropdown();
}

function populateDropdown() {
    channelSelect.innerHTML = '<option value="">-- Select a Channel --</option>';
    const sortedFiltered = [...filteredChannels].sort((a, b) => a.name.localeCompare(b.name));
    filteredChannels = sortedFiltered;

    filteredChannels.forEach((ch, index) => {
        const option = document.createElement('option');
        option.value = index;
        option.textContent = ch.name;
        channelSelect.appendChild(option);
    });

    // Kung naa tay currently playing, i-set ang dropdown sa iyang index
    if (currentChannelName) {
        const idx = filteredChannels.findIndex(ch => ch.name === currentChannelName);
        if (idx !== -1) channelSelect.value = idx;
    }
}

// === Play Stream ===
function playStream(originalUrl, name, autoMuted = false) {
    stopStream();
    currentChannelName = name;
    setStatus(`⏳ Loading ${name}...`);

    let finalUrl = originalUrl;
    if (window.location.protocol === 'https:' && originalUrl.startsWith('http:')) {
        finalUrl = CORS_PROXY + encodeURIComponent(originalUrl);
    }

    if (autoMuted) {
        video.muted = true;
    }

    if (Hls.isSupported()) {
        hls = new Hls({ maxBufferLength: 30, enableWorker: true });
        hls.loadSource(finalUrl);
        hls.attachMedia(video);

        hls.on(Hls.Events.MANIFEST_PARSED, () => {
            video.play().then(() => {
                setStatus(`▶ Now Playing: ${name}${autoMuted ? ' (muted — tap 🔊 to unmute)' : ''}`);
                updateFavIcon(name);
            }).catch(() => {
                setStatus(`▶ Ready: ${name}. Click play on the video.`);
            });
        });

        hls.on(Hls.Events.ERROR, (event, data) => {
            if (data.fatal) {
                if (data.type === Hls.ErrorTypes.NETWORK_ERROR) {
                    setStatus(`⚠️ Network error. Try another channel.`, true);
                    hls.startLoad();
                } else if (data.type === Hls.ErrorTypes.MEDIA_ERROR) {
                    setStatus(`⚠️ Media error. Recovering...`, true);
                    hls.recoverMediaError();
                } else {
                    setStatus(`❌ Failed to play. Dead link.`, true);
                    hls.destroy(); hls = null;
                }
            }
        });
    } else if (video.canPlayType('application/vnd.apple.mpegurl')) {
        video.src = finalUrl;
        video.addEventListener('loadedmetadata', () => {
            video.play();
            setStatus(`▶ Now Playing: ${name}${autoMuted ? ' (muted — tap 🔊 to unmute)' : ''}`);
            updateFavIcon(name);
        }, { once: true });
    }
}

// === Unmute helper ===
video.addEventListener('click', () => {
    if (video.muted) {
        video.muted = false;
        setStatus('🔊 Unmuted.');
    }
});

// === Favorites UI ===
function updateFavIcon(channelName) {
    if (!channelName) return;
    if (favorites.includes(channelName)) {
        addFavBtn.textContent = '★';
        addFavBtn.classList.add('active');
    } else {
        addFavBtn.textContent = '☆';
        addFavBtn.classList.remove('active');
    }
}

addFavBtn.addEventListener('click', () => {
    const index = channelSelect.value;
    let chName = null;

    if (index !== '' && filteredChannels[index]) {
        chName = filteredChannels[index].name;
    } else if (currentChannelName) {
        chName = currentChannelName;
    }

    if (!chName) {
        setStatus('⚠️ Select a channel first before saving to favorites.', true);
        return;
    }

    if (favorites.includes(chName)) {
        favorites = favorites.filter(f => f !== chName);
        setStatus(`☆ Removed from favorites: ${chName}`);
    } else {
        favorites.push(chName);
        setStatus(`★ Added to favorites: ${chName}`);
    }

    saveFavorites();
    updateFavIcon(chName);

    // Kung naka-Favorites Only mode, i-refresh ang listahan dayon
    if (showFavoritesOnly) applyFilters();
});

// === EVENTS ===
searchInput.addEventListener('input', applyFilters);

favToggleBtn.addEventListener('click', () => {
    showFavoritesOnly = !showFavoritesOnly;
    favToggleBtn.classList.toggle('active');
    applyFilters();
    if (showFavoritesOnly) {
        setStatus(`⭐ Showing ${filteredChannels.length} favorite channel(s).`);
    } else {
        setStatus(`Showing all ${filteredChannels.length} channels.`);
    }
});

playBtn.addEventListener('click', () => {
    const index = channelSelect.value;
    if (index === '') {
        setStatus('Please select a channel first.', true);
        return;
    }
    playStream(filteredChannels[index].url, filteredChannels[index].name);
});

stopBtn.addEventListener('click', () => {
    stopStream();
    currentChannelName = null;
    setStatus('⏹ Stopped.');
});

channelSelect.addEventListener('change', () => {
    if (channelSelect.value !== '') {
        const ch = filteredChannels[channelSelect.value];
        updateFavIcon(ch.name);
        playStream(ch.url, ch.name);
    }
});

sourceSelect.addEventListener('change', (e) => {
    console.log("Source changed to:", e.target.value);
    stopStream();
    currentChannelName = null;
    showFavoritesOnly = false;
    favToggleBtn.classList.remove('active');
    loadPlaylist(e.target.value);
});

// === Init ===
loadPlaylist('ph');
