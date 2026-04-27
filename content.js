// Speed Up – content.js
// Reverse playback uses requestAnimationFrame to step currentTime backwards
// since browsers don't support negative playbackRate natively.

(function () {
  let currentSpeed = 1.0;
  let isReverse = false;
  let rafId = null;
  let lastTime = null;
  let observer = null;

  // ── Forward playback ─────────────────────────────────────
  function applyForward(speed) {
    stopReverse();
    document.querySelectorAll('video').forEach(v => {
      v.playbackRate = speed;
      if (v.paused) v.play().catch(() => {});
    });
  }

  // ── Reverse playback loop ────────────────────────────────
  function startReverse(speed) {
    stopReverse(); // clear any existing loop

    // Pause native playback
    document.querySelectorAll('video').forEach(v => {
      v.playbackRate = 1; // reset so we control manually
      if (!v.paused) v.pause();
    });

    lastTime = performance.now();

    function tick(now) {
      const delta = (now - lastTime) / 1000; // seconds elapsed
      lastTime = now;

      document.querySelectorAll('video').forEach(v => {
        const newTime = v.currentTime - delta * speed;
        if (newTime <= 0) {
          v.currentTime = 0;
        } else {
          v.currentTime = newTime;
        }
      });

      rafId = requestAnimationFrame(tick);
    }

    rafId = requestAnimationFrame(tick);
  }

  function stopReverse() {
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
      lastTime = null;
    }
  }

  // ── Apply speed ──────────────────────────────────────────
  function applySpeed(speed, reverse) {
    currentSpeed = speed;
    isReverse = reverse;

    if (reverse) {
      startReverse(speed);
    } else {
      applyForward(speed);
    }

    return document.querySelectorAll('video').length;
  }

  // ── Watch for dynamically added videos ───────────────────
  function observeVideos() {
    if (observer) observer.disconnect();
    observer = new MutationObserver(() => {
      if (!isReverse) {
        document.querySelectorAll('video').forEach(v => {
          if (v.playbackRate !== currentSpeed) v.playbackRate = currentSpeed;
        });
      }
    });
    observer.observe(document.body, { childList: true, subtree: true });
  }

  // ── Message listener ─────────────────────────────────────
  chrome.runtime.onMessage.addListener((msg, _sender, reply) => {
    if (msg.action === 'setSpeed') {
      const count = applySpeed(msg.speed, msg.reverse || false);
      reply({ success: true, videoCount: count });
    }
    if (msg.action === 'getSpeed') {
      const videos = document.querySelectorAll('video');
      const spd = videos.length > 0 ? (isReverse ? currentSpeed : videos[0].playbackRate) : currentSpeed;
      reply({ speed: spd, reverse: isReverse, videoCount: videos.length });
    }
    return true;
  });

  // ── Restore saved speed ──────────────────────────────────
  chrome.storage.local.get(['savedSpeed', 'savedReverse', 'saveEnabled'], result => {
    if (result.saveEnabled && result.savedSpeed) {
      applySpeed(result.savedSpeed, result.savedReverse || false);
    }
  });

  observeVideos();
})();
