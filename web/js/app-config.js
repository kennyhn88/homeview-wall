/* 面板设置 Module: iOS Control Center style (brightness / volume sliders + tiles), via HA adb_command (ES5) */
window.AW = window.AW || {};

(function (AW) {
  var CFG = window.AW_CONFIG || {};
  var MP = CFG.panelAdbEntity || 'media_player.wall_panel_adb';
  var BRI_MIN = 10, BRI_MAX = 255;
  var VOL_MAX = 15;

  function load(key, def) {
    var v = Number(localStorage.getItem(key));
    return (localStorage.getItem(key) === null || isNaN(v)) ? def : v;
  }
  function save(key, v) { try { localStorage.setItem(key, String(v)); } catch (e) {} }

  var bri = load('aw_bri', 255);       /* 10..255 */
  var vol = load('aw_vol', 9);         /* 0..15 */
  var lastBri = load('aw_bri_day', 180);
  var lastVol = load('aw_vol_last', 9);
  var dragging = false;
  var msgTimer = null;
  var volSetAt = 0;
  var tempMsg = '';

  function adb(cmd) {
    if (!AW.connected) { if (AW.flashOffline) AW.flashOffline(); return false; }
    return AW.callSvc('androidtv', 'adb_command', { entity_id: MP, command: cmd });
  }

  function setBrightness(v, isTempDim) {
    var bv = Math.round(v);
    if (!isTempDim) {
      bri = bv;
      save('aw_bri', bri);
      if (bri > 60) { lastBri = bri; save('aw_bri_day', bri); }
    }
    adb('settings put system screen_brightness_mode 0; settings put system screen_brightness ' + bv);
  }

  AW.setPanelBrightness = setBrightness;
  AW.getSavedBrightness = function () { return bri > 20 ? bri : (lastBri || 180); };

  function setVolume(v) {
    vol = Math.round(v);
    save('aw_vol', vol);
    if (vol > 0) { lastVol = vol; save('aw_vol_last', vol); }
    volSetAt = Date.now();
    adb('media volume --stream 3 --set ' + vol);
  }

  function showMsg(msg) {
    tempMsg = msg;
    updateDynamic();
    if (msgTimer) clearTimeout(msgTimer);
    msgTimer = setTimeout(function () { tempMsg = ''; updateDynamic(); }, 3000);
  }

  function flashTile(id) {
    var el = document.getElementById(id);
    if (!el) return;
    el.className += ' flash';
    setTimeout(function () { el.className = el.className.replace(' flash', ''); }, 450);
  }

  /* ---- Tile actions ---- */
  AW.cfgNight = function () {
    if (AW.enterDim) AW.enterDim();
  };

  AW.cfgMute = function () {
    setVolume(vol === 0 ? (lastVol || 6) : 0);
    updateDynamic();
  };

  AW.cfgSystem = function () {
    if (!AW.connected) { if (AW.flashOffline) AW.flashOffline(); return; }
    AW.callSvc('script', 'turn_on', { entity_id: CFG.panelSystemSettingsScript || 'script.panel_system_settings' });
    flashTile('ccSys');
    showMsg('5 分钟后自动返回面板');
  };

  AW.cfgReloadApp = function () {
    var pkg = CFG.launcherPackage || 'com.homeview.wall';
    flashTile('ccReload');
    if (adb('am force-stop ' + pkg + '; am start -n ' + pkg + '/.MainActivity')) {
      showMsg('正在重载…');
    }
  };

  /* ---- Icons ---- */
  var IC_SUN = '<svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="12" r="4.5"/><g stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/></g></svg>';
  var IC_VOL = '<svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor"><path d="M4 9h3.5L12 5v14l-4.5-4H4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
  var IC_MOON = '<svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><path d="M20.5 14.6A8.5 8.5 0 0 1 9.4 3.5a8.5 8.5 0 1 0 11.1 11.1z"/></svg>';
  var IC_MUTE = '<svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><path d="M4 9h3.5L12 5v14l-4.5-4H4z"/><path d="M16 9.5l5 5M21 9.5l-5 5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
  var IC_GEAR = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.6h.09A1.65 1.65 0 0 0 10 3.09V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9v.09a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>';
  var IC_RELOAD = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 12a8 8 0 1 1-2.34-5.66"/><path d="M20 4v5h-5"/></svg>';
  var IC_HA = '<svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor"><path d="M12 3L3 11h2.5v9h13v-9H21z" opacity="0.95"/><circle cx="12" cy="14" r="2.2" fill="#1a8fd8"/></svg>';

  /* ---- Slider wiring (touch + mouse, Chrome 74 safe) ---- */
  function bindSlider(el, getPct, onMove, onCommit) {
    function pctFromY(clientY) {
      var r = el.getBoundingClientRect();
      var p = (r.bottom - clientY) / r.height;
      return p < 0 ? 0 : (p > 1 ? 1 : p);
    }
    var startY = 0, startPct = 0;
    function begin(y) {
      dragging = true;
      startY = y;
      startPct = getPct();
      el.className = el.className.replace(' dragging', '') + ' dragging';
    }
    function move(y) {
      var r = el.getBoundingClientRect();
      /* relative drag like iOS: finger delta moves the level, no jump on touch-down */
      var p = startPct + (startY - y) / r.height;
      p = p < 0 ? 0 : (p > 1 ? 1 : p);
      onMove(p);
    }
    function end() {
      if (!dragging) return;
      dragging = false;
      el.className = el.className.replace(' dragging', '');
      onCommit();
    }
    el.addEventListener('touchstart', function (e) { begin(e.touches[0].clientY); e.preventDefault(); }, false);
    el.addEventListener('touchmove', function (e) { move(e.touches[0].clientY); e.preventDefault(); }, false);
    el.addEventListener('touchend', end, false);
    el.addEventListener('touchcancel', end, false);
    el.addEventListener('mousedown', function (e) {
      begin(e.clientY);
      function mm(ev) { move(ev.clientY); }
      function mu() { document.removeEventListener('mousemove', mm); document.removeEventListener('mouseup', mu); end(); }
      document.addEventListener('mousemove', mm);
      document.addEventListener('mouseup', mu);
    }, false);
    return pctFromY;
  }

  function paintSlider(id, pct, valTxt) {
    var s = document.getElementById(id);
    if (!s) return;
    var fill = s.querySelector('.cc-fill');
    var ico = s.querySelector('.cc-slider-ico');
    var val = s.querySelector('.cc-slider-val');
    fill.style.height = Math.round(pct * 100) + '%';
    ico.className = 'cc-slider-ico' + (pct > 0.15 ? ' dark' : '');
    val.textContent = valTxt;
    if (pct > 0.9) { if (s.className.indexOf(' hi') < 0) s.className += ' hi'; }
    else s.className = s.className.replace(' hi', '');
  }

  function briPct() { return (bri - BRI_MIN) / (BRI_MAX - BRI_MIN); }
  function volPct() { return vol / VOL_MAX; }

  function updateDynamic() {
    if (!document.getElementById('ccBri')) return;
    paintSlider('ccBri', briPct(), Math.round(briPct() * 100) + '%');
    paintSlider('ccVol', volPct(), String(vol));

    var night = document.getElementById('ccNight');
    var mute = document.getElementById('ccMute');
    if (night) night.className = 'cc-tile night' + (bri <= 60 ? ' on' : '');
    if (mute) mute.className = 'cc-tile mute' + (vol === 0 ? ' on' : '');

    var dot = document.getElementById('ccDot');
    var sub = document.getElementById('ccSub');
    if (dot) dot.className = 'cc-dot' + (AW.connected ? ' ok' : '');
    if (sub) sub.textContent = tempMsg || (AW.connected ? '已连接' : '未连接');
  }

  function build(box) {
    box.innerHTML =
      '<div class="cc-bg"></div>' +
      '<div class="cc-body">' +
        '<div class="cc-sliders">' +
          '<div class="cc-slider" id="ccBri"><div class="cc-fill"></div><div class="cc-slider-val"></div><div class="cc-slider-ico">' + IC_SUN + '</div></div>' +
          '<div class="cc-slider" id="ccVol"><div class="cc-fill"></div><div class="cc-slider-val"></div><div class="cc-slider-ico">' + IC_VOL + '</div></div>' +
        '</div>' +
        '<div class="cc-tiles">' +
          '<div class="cc-tile night" id="ccNight" onclick="AW.cfgNight()"><div class="cc-circle">' + IC_MOON + '</div><div class="cc-lbl">息屏</div></div>' +
          '<div class="cc-tile mute" id="ccMute" onclick="AW.cfgMute()"><div class="cc-circle">' + IC_MUTE + '</div><div class="cc-lbl">静音</div></div>' +
          '<div class="cc-tile" id="ccSys" onclick="AW.cfgSystem()"><div class="cc-circle">' + IC_GEAR + '</div><div class="cc-lbl">系统设置</div></div>' +
          '<div class="cc-tile" id="ccReload" onclick="AW.cfgReloadApp()"><div class="cc-circle">' + IC_RELOAD + '</div><div class="cc-lbl">重载</div></div>' +
          '<div class="cc-wide">' +
            '<div class="cc-ha">' + IC_HA + '</div>' +
            '<div class="cc-wide-txt">' +
              '<div class="cc-wide-title">Home Assistant</div>' +
              '<div class="cc-wide-sub"><span class="cc-dot" id="ccDot"></span><span id="ccSub"></span></div>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</div>';

    var briEl = document.getElementById('ccBri');
    var volEl = document.getElementById('ccVol');
    var lastSend = 0;

    bindSlider(briEl, briPct, function (p) {
      bri = Math.round(BRI_MIN + p * (BRI_MAX - BRI_MIN));
      updateDynamic();
      /* brightness: live preview at most every 350ms while dragging */
      var now = Date.now();
      if (now - lastSend > 350) { lastSend = now; setBrightness(bri); }
    }, function () { setBrightness(bri); updateDynamic(); });

    bindSlider(volEl, volPct, function (p) {
      vol = Math.round(p * VOL_MAX);
      updateDynamic();
    }, function () { setVolume(vol); updateDynamic(); });

    box.setAttribute('data-built', '1');
  }

  AW.renderConfig = function () {
    var box = document.getElementById('cfgContainer');
    if (!box) return;
    if (box.getAttribute('data-built') !== '1') build(box);
    if (dragging) return;
    /* sync volume from HA when the androidtv integration reports it */
    var vl = AW.getAttr(MP, 'volume_level', null);
    if (vl !== null && !isNaN(Number(vl)) && Date.now() - volSetAt > 15000) vol = Math.round(Number(vl) * VOL_MAX);
    updateDynamic();
  };

  AW.watch([MP]);
})(window.AW);
