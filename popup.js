// Speed Up – popup.js
const CIRC = 2 * Math.PI * 38; // ~238.76

let currentSpeed = 1.0;
let isReverse = false;
let saveEnabled = false;

const ringProgress = document.getElementById('ringProgress');
const speedNum     = document.getElementById('speedNum');
const sliderVal    = document.getElementById('sliderVal');
const speedSlider  = document.getElementById('speedSlider');
const videoCount   = document.getElementById('videoCount');
const saveToggle   = document.getElementById('saveToggle');
const btnReverse   = document.getElementById('btnReverse');
const revBadge     = document.getElementById('revBadge');

// ── Visuals ──────────────────────────────────────────────
function updateUI(speed, reverse) {
  const s = Math.abs(speed);
  const pct = Math.min((s - 0.1) / (10 - 0.1), 1);
  const offset = CIRC - pct * CIRC;
  ringProgress.style.strokeDashoffset = offset;
  ringProgress.setAttribute('stroke', reverse ? 'url(#ringGradRev)' : 'url(#ringGrad)');

  const label = s % 1 === 0 ? `${s}×` : `${s.toFixed(2).replace(/0+$/, '')}×`;
  speedNum.textContent = reverse ? `◀ ${label}` : label;
  speedNum.className = 'speed-num ' + (reverse ? 'is-rev' : 'is-fwd');

  sliderVal.textContent = label;
  speedSlider.value = s;

  revBadge.classList.toggle('show', reverse);
  btnReverse.classList.toggle('active', reverse);

  document.querySelectorAll('.preset-btn').forEach(b => {
    b.classList.toggle('active', !reverse && parseFloat(b.dataset.speed) === s);
  });
}

// ── Send to tab ──────────────────────────────────────────
function applyToTab(speed, reverse) {
  chrome.tabs.query({ active: true, currentWindow: true }, tabs => {
    if (!tabs[0]) return;
    const msg = { action: 'setSpeed', speed, reverse };
    chrome.tabs.sendMessage(tabs[0].id, msg, res => {
      if (chrome.runtime.lastError) {
        chrome.scripting.executeScript({ target: { tabId: tabs[0].id }, files: ['content.js'] }, () => {
          chrome.tabs.sendMessage(tabs[0].id, msg, r => setCount(r?.videoCount));
        });
      } else {
        setCount(res?.videoCount);
      }
    });
  });
  if (saveEnabled) chrome.storage.local.set({ savedSpeed: speed, savedReverse: reverse });
}

function setCount(n) {
  if (n == null) return;
  videoCount.textContent = n ? `${n} วิดีโอ` : 'ไม่พบวิดีโอ';
  videoCount.classList.toggle('has-video', n > 0);
}

// ── Main setter ──────────────────────────────────────────
function setSpeed(speed, rev = isReverse) {
  speed = Math.max(0.1, Math.min(10, parseFloat(speed.toFixed(2))));
  currentSpeed = speed;
  isReverse = rev;
  updateUI(speed, rev);
  applyToTab(speed, rev);
}

// ── Events ───────────────────────────────────────────────
document.querySelectorAll('.preset-btn').forEach(b => {
  b.addEventListener('click', () => setSpeed(parseFloat(b.dataset.speed), false));
});

speedSlider.addEventListener('input', () => setSpeed(parseFloat(speedSlider.value)));

document.getElementById('btnPlus').addEventListener('click',  () => setSpeed(Math.min(10, currentSpeed + 0.25)));
document.getElementById('btnMinus').addEventListener('click', () => setSpeed(Math.max(0.1, currentSpeed - 0.25)));
document.getElementById('btnReset').addEventListener('click', () => setSpeed(1.0, false));

btnReverse.addEventListener('click', () => setSpeed(currentSpeed, !isReverse));

saveToggle.addEventListener('click', () => {
  saveEnabled = !saveEnabled;
  saveToggle.classList.toggle('on', saveEnabled);
  chrome.storage.local.set({ saveEnabled });
  if (saveEnabled) chrome.storage.local.set({ savedSpeed: currentSpeed, savedReverse: isReverse });
  else chrome.storage.local.remove(['savedSpeed', 'savedReverse']);
});

document.addEventListener('keydown', e => {
  if (e.key === '+' || e.key === '=') setSpeed(Math.min(10, currentSpeed + 0.25));
  if (e.key === '-') setSpeed(Math.max(0.1, currentSpeed - 0.25));
  if (e.key === 'r' || e.key === 'R') setSpeed(1, false);
});

// ── Init ─────────────────────────────────────────────────
function init() {
  chrome.storage.local.get(['savedSpeed', 'savedReverse', 'saveEnabled'], result => {
    saveEnabled = !!result.saveEnabled;
    saveToggle.classList.toggle('on', saveEnabled);

    const spd = (saveEnabled && result.savedSpeed) ? result.savedSpeed : 1.0;
    const rev = (saveEnabled && result.savedReverse) ? result.savedReverse : false;
    currentSpeed = spd;
    isReverse = rev;
    updateUI(spd, rev);

    chrome.tabs.query({ active: true, currentWindow: true }, tabs => {
      if (!tabs[0]) return;
      chrome.tabs.sendMessage(tabs[0].id, { action: 'getSpeed' }, res => {
        if (res) {
          currentSpeed = Math.abs(res.speed);
          isReverse = res.reverse || false;
          updateUI(currentSpeed, isReverse);
          setCount(res.videoCount);
        } else {
          videoCount.textContent = 'ไม่พบวิดีโอ';
        }
      });
    });
  });
}

init();
