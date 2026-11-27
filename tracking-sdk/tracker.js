/*!
 * Pulse Analytics Tracking SDK
 * Embed with:
 * <script src="https://YOUR-DOMAIN/tracker.js" data-api-url="https://YOUR-DOMAIN/api/events"></script>
 *
 * Optional attributes:
 *   data-session-timeout  minutes of inactivity before a new session starts (default 30)
 *   data-debug            "true" to log tracked events to the console
 */
(function () {
  'use strict';

  if (window.__pulseTrackerLoaded) return;
  window.__pulseTrackerLoaded = true;

  var SESSION_KEY = 'pulse_session_id';
  var SESSION_TS_KEY = 'pulse_session_last_active';

  function getScriptTag() {
    if (document.currentScript) return document.currentScript;
    var scripts = document.getElementsByTagName('script');
    for (var i = scripts.length - 1; i >= 0; i--) {
      if (scripts[i].src && scripts[i].src.indexOf('tracker.js') !== -1) return scripts[i];
    }
    return null;
  }

  var scriptTag = getScriptTag();
  var config = {
    apiUrl: (scriptTag && scriptTag.getAttribute('data-api-url')) || '/api/events',
    sessionTimeoutMs: (parseFloat(scriptTag && scriptTag.getAttribute('data-session-timeout')) || 30) * 60 * 1000,
    debug: !!(scriptTag && scriptTag.getAttribute('data-debug') === 'true'),
  };

  function log() {
    if (config.debug && window.console) {
      console.log.apply(console, ['[Pulse]'].concat(Array.prototype.slice.call(arguments)));
    }
  }

  function uuid() {
    if (window.crypto && window.crypto.randomUUID) return window.crypto.randomUUID();
    // Fallback for older browsers.
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
      var r = (Math.random() * 16) | 0;
      var v = c === 'x' ? r : (r & 0x3) | 0x8;
      return v.toString(16);
    });
  }

  function safeStorage() {
    try {
      var testKey = '__pulse_test__';
      window.localStorage.setItem(testKey, '1');
      window.localStorage.removeItem(testKey);
      return window.localStorage;
    } catch (e) {
      return null;
    }
  }

  var storage = safeStorage();
  var memoryFallback = {};

  function storageGet(key) {
    if (storage) return storage.getItem(key);
    return memoryFallback[key] || null;
  }

  function storageSet(key, value) {
    if (storage) storage.setItem(key, value);
    else memoryFallback[key] = value;
  }

  function getSessionId() {
    var now = Date.now();
    var lastActive = parseInt(storageGet(SESSION_TS_KEY), 10);
    var existing = storageGet(SESSION_KEY);

    var expired = !existing || !lastActive || now - lastActive > config.sessionTimeoutMs;
    if (expired) {
      existing = uuid();
      storageSet(SESSION_KEY, existing);
      log('New session started', existing);
    }
    storageSet(SESSION_TS_KEY, String(now));
    return existing;
  }

  function send(event) {
    var payload = JSON.stringify(event);

    try {
      if (navigator.sendBeacon) {
        var blob = new Blob([payload], { type: 'application/json' });
        var ok = navigator.sendBeacon(config.apiUrl, blob);
        if (ok) {
          log('sent (beacon)', event.event_type, event.page_url);
          return;
        }
      }
    } catch (e) {
      // fall through to fetch
    }

    fetch(config.apiUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: payload,
      keepalive: true,
    })
      .then(function () {
        log('sent (fetch)', event.event_type, event.page_url);
      })
      .catch(function (err) {
        log('send failed, dropping event', err && err.message);
      });
  }

  function track(eventType, metadata) {
    send({
      session_id: getSessionId(),
      event_type: eventType,
      page_url: window.location.href,
      timestamp: new Date().toISOString(),
      metadata: metadata || {},
    });
  }

  var lastTrackedUrl = null;
  function trackPageView() {
    if (lastTrackedUrl === window.location.href) return;
    lastTrackedUrl = window.location.href;
    track('page_view', {});
  }

  function trackClick(e) {
    var target = e.target;
    if (!target || target.nodeType !== 1) return;

    var text = (target.innerText || target.textContent || '').trim().slice(0, 100);

    track('click', {
      x: e.clientX,
      y: e.clientY,
      viewport_width: window.innerWidth,
      viewport_height: window.innerHeight,
      element_tag: target.tagName,
      element_text: text,
    });
  }

  // --- SPA navigation support -------------------------------------------
  function patchHistory(method) {
    var original = history[method];
    history[method] = function () {
      var result = original.apply(this, arguments);
      window.dispatchEvent(new Event('pulse:locationchange'));
      return result;
    };
  }
  patchHistory('pushState');
  patchHistory('replaceState');
  window.addEventListener('popstate', function () {
    window.dispatchEvent(new Event('pulse:locationchange'));
  });
  window.addEventListener('pulse:locationchange', trackPageView);

  // --- Wire up listeners ---------------------------------------------------
  document.addEventListener('click', trackClick, true);

  if (document.readyState === 'complete' || document.readyState === 'interactive') {
    trackPageView();
  } else {
    document.addEventListener('DOMContentLoaded', trackPageView);
  }

  window.pulse = {
    track: track,
    getSessionId: getSessionId,
  };
})();
