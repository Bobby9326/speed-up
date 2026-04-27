# SpeedShift – Video Speed Controller

> Control video playback speed on **any website** — YouTube, Facebook, X (Twitter), TikTok, Netflix, and more.

---

## Features

| Feature | Details |
|---|---|
| **Speed Range** | 0.1× – 10× (step 0.1) |
| **Preset Buttons** | 0.5×, 0.75×, 1×, 1.5×, 2× |
| **Fine Slider** | Drag to any value between 0.1× and 10× |
| **Step Buttons** | ±0.25× per click |
| **Reverse Playback** | Frame-accurate reverse via `requestAnimationFrame` |
| **Remember Speed** | Persists your last speed across page loads |
| **Dynamic Videos** | Catches videos injected after page load (SPA-friendly) |
| **Keyboard Shortcuts** | `+` / `-` to step, `R` to reset |

---

## Screenshots

> *(Add your screenshots here)*

---

## Installation

### From Source (Developer Mode)

1. Clone or download this repository.
2. Open **Chrome** → `chrome://extensions`
3. Enable **Developer mode** (top-right toggle).
4. Click **Load unpacked** and select this folder.
5. The SpeedShift icon will appear in your toolbar.

---

## Usage

1. Open any page that contains a `<video>` element.
2. Click the **SpeedShift** extension icon.
3. Choose a preset, drag the slider, or use the step buttons.
4. To play in reverse, click **◀ เล่นถอยหลัง (Reverse)**.
5. Toggle **จำค่า** to save your speed across sessions.

### Keyboard Shortcuts (while popup is focused)

| Key | Action |
|---|---|
| `+` or `=` | +0.25× |
| `-` | −0.25× |
| `R` | Reset to 1× |

---

## How It Works

### Forward Playback
Sets `HTMLVideoElement.playbackRate` directly on every `<video>` on the page.  
A `MutationObserver` watches for dynamically added videos and applies the current rate automatically.

### Reverse Playback
Browsers don't support negative `playbackRate`, so reverse mode uses a `requestAnimationFrame` loop that manually decrements `currentTime` each frame based on elapsed wall-clock time:

```
newTime = currentTime − (Δt × speed)
```

The native playback is paused during reverse mode; the RAF loop drives the timeline.

### Persistence
Speed and reverse state are stored via `chrome.storage.local`.  
On page load, `content.js` reads the saved values and applies them immediately (if the "Remember" toggle is on).

---

## Project Structure

```
speed-up/
├── manifest.json   # Extension manifest (MV3)
├── content.js      # Injected into every page — applies speed, runs RAF loop
├── popup.html      # Extension popup UI
├── popup.js        # Popup logic — controls, slider, UI updates
└── icons/
    ├── icon16.png
    ├── icon48.png
    └── icon128.png
```

---

## Permissions

| Permission | Reason |
|---|---|
| `activeTab` | Read/control the currently active tab |
| `scripting` | Inject `content.js` into pages that open after install |
| `storage` | Persist speed settings locally |
| `<all_urls>` | Work on any video site, not just a hard-coded list |

---

## Browser Support

- **Google Chrome** 88+ (Manifest V3)
- **Microsoft Edge** 88+ (Chromium-based)
- Other Chromium-based browsers that support MV3

---

## Contributing

1. Fork the repository.
2. Create a feature branch: `git checkout -b feat/my-feature`
3. Commit your changes: `git commit -m "feat: description"`
4. Push and open a Pull Request.

---

## License

[MIT](LICENSE)
