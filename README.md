# 📺 Free Live TV

A lightweight, web-based live TV player for publicly available channels from the Philippines and around the world. Built with vanilla HTML, CSS, and JavaScript.

## ✨ Features

- **Live Streaming:** Plays public `.m3u8` streams using HLS.js.
- **Multi-Source Playlists:** Switch between Philippines, United States, United Kingdom, Canada, Australia, and Global categories (News, Sports, Movies).
- **Auto-Play on Open:** Automatically loads the PH playlist and starts the first channel muted (tap the video to unmute).
- **Premium Dark UI:** Netflix-inspired dark theme with cinematic ambient glow, glassmorphism control panel, and responsive layout.
- **Search & Favorites:** Instant channel search plus a favorites system saved in `localStorage`.
- **Dynamic Playlist Fetching:** Loads channels live from the public iptv-org M3U repository.
- **HLS Fallback & Error Recovery:** Uses HLS.js with automatic network/media error recovery, plus native HLS fallback for Safari/iOS.
- **CORS Handling:** Automatically routes HTTP streams through a CORS proxy when served over HTTPS.
- **No Build Step:** Pure vanilla JS, HTML, and CSS — HLS.js loaded via CDN.

## 🚀 Live Demo

Live deployment: **https://tv.sevengigs.online**

GitHub Pages mirror: **https://seven25-ui.github.io/My-livetv/**

## 🛠️ How to Run Locally

1. Clone this repository or download the files.
2. Make sure `index.html`, `style.css`, and `script.js` are in the same folder.
3. Serve the folder with a local server (recommended):
   - VS Code Live Server, or
   - `python -m http.server`, or
   - `npx serve`
4. Open the local URL (e.g. `http://localhost:8000`) in your browser.

Note: Opening `index.html` directly via `file://` may block playlist fetches and HLS playback due to CORS and mixed-content restrictions. Always test over `http://localhost` or `https://`.

## 📂 Project Structure

- `index.html` — Markup and layout
- `style.css` — Netflix-inspired dark/premium theme
- `script.js` — Playlist fetching, HLS playback, search & favorites
- `README.md` — Documentation

## 🎮 Usage

- **On load:** The Philippine playlist loads and the first channel auto-plays muted. Tap the video to unmute.
- **Change region/category:** Use the source dropdown (top-left).
- **Search:** Type in the search box to filter channels instantly.
- **Favorites:** Tap ☆ to save a channel, and ⭐ Favorites to filter to favorites only. Saved in `localStorage`.
- **Playback:** Select a channel from the dropdown (auto-plays), or use ▶ Play / ⏹ Stop.

## ⚠️ Disclaimer

- This project does not host any video streams. All streams are fetched from publicly available sources (specifically the iptv-org repository).
- Channel availability is not guaranteed 24/7. Some streams may be geo-restricted, offline, or removed by the provider.
- Public CORS proxies are third-party services and may be rate-limited or unavailable at times.
- This project is for educational and personal use only.

## 📄 License

This project is open-source and available under the MIT License.
