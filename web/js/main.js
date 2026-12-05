/* Main App Router, 2-Level Back Navigation, Clock & Apple StandBy Lock Screen */
window.AW = window.AW || {};

(function (AW) {
  AW.curApp = 'home';
  AW.isDimmed = false;
  var idleTimer = null;
  var dimTimer = null;
  var CFG = window.AW_CONFIG || {};
  var IDLE_MS = CFG.standbyIdleMs || 60000;
  var DIM_AFTER_SS_MS = CFG.dimAfterStandbyMs || 120000;
  var DIM_BRI = CFG.dimBrightness || 12;

  var WDAYS = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
  var WDAYS_FULL = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'];

  function pad2(n) { return n < 10 ? '0' + n : '' + n; }

  AW.updateBackLabel = function () {
    var backBtn = document.getElementById('floatBack');
    var backTxt = document.getElementById('floatBackTxt');
    if (!backBtn || !backTxt) return;

    if (AW.curApp === 'home') {
      backBtn.className = 'float-back';
      return;
    }
    backBtn.className = (AW.curApp === 'calendar') ? 'float-back show light' : 'float-back show';
    if (AW.curApp === 'home3d' && AW.activeRoom) {
      backTxt.textContent = '全屋';
    } else {
      backTxt.textContent = '主页';
    }
  };

  AW.handleBack = function () {
    if (AW.curApp === 'home3d' && AW.activeRoom) {
      AW.closeRoom();
      return;
    }
    AW.goHome();
  };

  AW.goHome = function () {
    AW.activeRoom = null;
    AW.openApp('home');
  };

  AW.openApp = function (name) {
    AW.curApp = name;
    var root = document.getElementById('appRoot');
    var hdr = document.getElementById('hvHdr');

    if (name === 'home') {
      root.className = 'app';
      hdr.style.display = 'flex';
      if (AW.applyPhoto) AW.applyPhoto(photoIdx);
    } else {
      root.className = 'app fullbleed';
      root.style.backgroundImage = '';
      hdr.style.display = 'none';
    }

    var pages = ['home', 'home3d', 'covers', 'climate', 'calendar', 'config', 'weather', 'music'];
    for (var i = 0; i < pages.length; i++) {
      var p = document.getElementById('page-' + pages[i]);
      if (p) p.className = (pages[i] === name) ? 'page active' : 'page';
    }

    AW.updateBackLabel();
    renderCurrent();
  };

  AW.allLightsOff = function () {
    AW.callSvc('script', 'turn_on', { entity_id: CFG.allLightsOffScript || 'script.all_lights_off' });
  };

  AW.showStandby = function () {
    var ss = document.getElementById('standby');
    if (ss) ss.className = 'ss show';
    updateStandbyInfo();
    if (dimTimer) clearTimeout(dimTimer);
    dimTimer = setTimeout(function () {
      AW.enterDim();
    }, DIM_AFTER_SS_MS);
  };

  AW.hideStandby = function () {
    if (dimTimer) { clearTimeout(dimTimer); dimTimer = null; }
    var ss = document.getElementById('standby');
    if (ss) ss.className = 'ss';
    resetIdle();
  };

  AW.enterDim = function () {
    if (idleTimer) { clearTimeout(idleTimer); idleTimer = null; }
    if (dimTimer) { clearTimeout(dimTimer); dimTimer = null; }
    AW.isDimmed = true;
    var ds = document.getElementById('dimScreen');
    if (ds) ds.className = 'dim-screen show';
    if (AW.setPanelBrightness) AW.setPanelBrightness(DIM_BRI, true);
  };

  AW.exitDim = function () {
    if (!AW.isDimmed) return;
    AW.isDimmed = false;
    var ds = document.getElementById('dimScreen');
    if (ds) ds.className = 'dim-screen';
    var ss = document.getElementById('standby');
    if (ss) ss.className = 'ss';
    var restore = AW.getSavedBrightness ? AW.getSavedBrightness() : 200;
    if (AW.setPanelBrightness) AW.setPanelBrightness(restore, false);
    resetIdle();
  };

  AW.openWeatherFromStandby = function (ev) {
    if (ev && ev.stopPropagation) ev.stopPropagation();
    AW.hideStandby();
    AW.openApp('weather');
  };

  function resetIdle() {
    if (AW.isDimmed) return;
    if (idleTimer) clearTimeout(idleTimer);
    if (dimTimer) { clearTimeout(dimTimer); dimTimer = null; }
    idleTimer = setTimeout(function () {
      AW.showStandby();
    }, IDLE_MS);
  }

  function updateClock() {
    var d = new Date();
    var hh = pad2(d.getHours());
    var mm = pad2(d.getMinutes());
    var hm = hh + ':' + mm;

    var greet = '晚上好';
    var hr = d.getHours();
    if (hr >= 5 && hr < 11) greet = '早上好';
    else if (hr >= 11 && hr < 14) greet = '中午好';
    else if (hr >= 14 && hr < 18) greet = '下午好';

    var elGreet = document.getElementById('hvGreetSub');
    if (elGreet) elGreet.textContent = greet;

    var elCalWk = document.getElementById('calWk');
    var elCalDay = document.getElementById('calDay');
    if (elCalWk) elCalWk.textContent = WDAYS[d.getDay()];
    if (elCalDay) elCalDay.textContent = d.getDate();

    var elPhotoTime = document.getElementById('photoTime');
    if (elPhotoTime) elPhotoTime.textContent = hm;

    var dateStr = (d.getMonth() + 1) + '月' + d.getDate() + '日 ' + WDAYS_FULL[d.getDay()];
    var elSsDate = document.getElementById('ssDate');
    var elSsTime = document.getElementById('ssTime');
    if (elSsDate) elSsDate.textContent = dateStr;
    if (elSsTime) elSsTime.textContent = hm;

    var elDimDate = document.getElementById('dimDate');
    var elDimTime = document.getElementById('dimTime');
    if (elDimDate) elDimDate.textContent = dateStr;
    if (elDimTime) elDimTime.textContent = hm;
  }

  function updateHeaderAndBadges() {
    var dot = document.getElementById('connDot');
    if (dot) dot.className = AW.connected ? 'dot ok' : 'dot';

    var ob = document.getElementById('offlineBar');
    if (ob) ob.className = AW.connected ? 'offline-bar' : 'offline-bar show';
    if (document.body) document.body.className = AW.connected ? '' : 'offline';

    var lit = AW.countLitLights ? AW.countLitLights() : 0;
    var isl = document.getElementById('islandTxt');
    if (isl) isl.textContent = lit > 0 ? (lit + ' 盏灯') : '全屋已关';

    var badge = document.getElementById('homeBadge');
    if (badge) {
      badge.textContent = lit;
      badge.className = lit > 0 ? 'app-badge show' : 'app-badge';
    }

    var inTemp = AW.getAttr(CFG.indoorTempEntity || 'climate.living_room_ac', 'current_temperature', '--');
    var pTemp = document.getElementById('photoTemp');
    if (pTemp) pTemp.textContent = inTemp + '°';
  }

  function updateStandbyInfo() {
    var w = AW.S[CFG.weatherEntity || 'weather.home'] || AW.S[CFG.weatherFallback || 'weather.forecast_home'];
    var outT = (w && w.attributes && w.attributes.temperature !== undefined) ? (w.attributes.temperature + '°') : '--°';
    var inT = AW.getAttr(CFG.indoorTempEntity || 'climate.living_room_ac', 'current_temperature', '--') + '°';
    var lit = AW.countLitLights ? AW.countLitLights() : 0;

    var e1 = document.getElementById('ssOutTemp');
    var e2 = document.getElementById('ssInTemp');
    var e3 = document.getElementById('ssLit');
    if (e1) e1.textContent = outT;
    if (e2) e2.textContent = inT;
    if (e3) e3.textContent = lit + ' 盏灯';
  }

  function renderCurrent() {
    updateHeaderAndBadges();
    updateStandbyInfo();
    if (AW.curApp === 'home3d' && AW.renderHome3D) AW.renderHome3D();
    else if (AW.curApp === 'covers' && AW.renderCovers) AW.renderCovers();
    else if (AW.curApp === 'climate' && AW.renderClimate) AW.renderClimate();
    else if (AW.curApp === 'calendar' && AW.renderCalendar) AW.renderCalendar();
    else if (AW.curApp === 'config' && AW.renderConfig) AW.renderConfig();
    else if (AW.curApp === 'weather' && AW.renderWeather) AW.renderWeather();
    else if (AW.curApp === 'music' && AW.renderMusic) AW.renderMusic();
  }

  /* Offline toast: flash on tap while disconnected */
  var toastTimer = null;
  AW.flashOffline = function () {
    var t = document.getElementById('awToast');
    if (!t) return;
    t.className = 'aw-toast show';
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.className = 'aw-toast'; }, 2200);
  };

  /* Auto-update: poll version.json every 5 min, reload into the new version */
  function checkVersion() {
    var x = new XMLHttpRequest();
    x.open('GET', '/local/wall/version.json?t=' + Date.now(), true);
    x.onreadystatechange = function () {
      if (x.readyState !== 4 || x.status !== 200) return;
      try {
        var v = String(JSON.parse(x.responseText).v);
        if (window.AW_VER && v && v !== window.AW_VER) {
          location.replace('/local/wall/index.html?v=' + encodeURIComponent(v));
        }
      } catch (e) {}
    };
    x.send(null);
  }

  AW.watch([CFG.weatherEntity || 'weather.home', CFG.weatherFallback || 'weather.forecast_home', CFG.indoorTempEntity || 'climate.living_room_ac']);

  function ensureOfflineBar() {
    if (document.getElementById('offlineBar')) return;
    var d = document.createElement('div');
    d.id = 'offlineBar';
    d.className = 'offline-bar';
    d.textContent = '未连接 Home Assistant · 正在重连…';
    document.body.appendChild(d);
  }

  function bindSwipes() {
    var stage = document.querySelector('.main');
    if (!stage) return;
    var sx = 0, sy = 0, active = false;
    stage.addEventListener('touchstart', function (e) {
      if (!e.touches || e.touches.length !== 1) return;
      sx = e.touches[0].clientX;
      sy = e.touches[0].clientY;
      active = true;
    }, false);
    stage.addEventListener('touchend', function (e) {
      if (!active || !e.changedTouches || !e.changedTouches.length) return;
      active = false;
      var dx = e.changedTouches[0].clientX - sx;
      var dy = e.changedTouches[0].clientY - sy;
      if (Math.abs(dx) < 52 || Math.abs(dx) < Math.abs(dy) * 1.4) return;
      var dir = dx < 0 ? 1 : -1; /* swipe left => next (+1), swipe right => prev (-1) */
      if (AW.curApp === 'calendar' && AW.calShiftMonth) {
        AW.calShiftMonth(dir);
      } else if (AW.curApp === 'covers' && AW.setCwTab) {
        AW.setCwTab(dir > 0 ? 'windows' : 'curtains');
      } else if (AW.curApp === 'climate' && AW.stepClimateRoom) {
        AW.stepClimateRoom(dir);
      } else if (AW.curApp === 'music' && AW.stepMusicPlayer) {
        AW.stepMusicPlayer(dir);
      }
    }, false);
  }

  /* ---- Photo Rotation (photos/photos.json, 30 min auto + swipe on StandBy) ---- */
  var photoList = ['/local/wall/photos/01_sample.jpg'];
  var photoIdx = 0;
  var ssSwiped = false;

  AW.applyPhoto = function (idx) {
    if (!photoList.length) return;
    photoIdx = ((idx % photoList.length) + photoList.length) % photoList.length;
    var url = photoList[photoIdx];
    var img = document.getElementById('photoImg');
    if (img) img.src = url;
    var root = document.getElementById('appRoot');
    if (root && AW.curApp === 'home') {
      root.style.backgroundImage = "linear-gradient(160deg, rgba(16,22,38,0.68) 0%, rgba(10,14,24,0.78) 100%), url('" + url + "')";
    }
    var ss = document.getElementById('standby');
    if (ss) {
      ss.style.backgroundImage = "linear-gradient(180deg, rgba(6,12,24,0.22) 0%, rgba(6,12,24,0.10) 48%, rgba(6,12,24,0.52) 100%), url('" + url + "')";
    }
    var ccBg = document.querySelector('.cc-bg');
    if (ccBg) ccBg.style.backgroundImage = "url('" + url + "')";
  };

  AW.stepPhoto = function (delta) {
    AW.applyPhoto(photoIdx + delta);
  };

  function loadPhotos() {
    var x = new XMLHttpRequest();
    x.open('GET', '/local/wall/photos/photos.json?t=' + Date.now(), true);
    x.onreadystatechange = function () {
      if (x.readyState !== 4 || x.status !== 200) return;
      try {
        var arr = JSON.parse(x.responseText);
        if (arr && arr.length) {
          photoList = arr;
          AW.applyPhoto(photoIdx);
        }
      } catch (e) {}
    };
    x.send(null);
  }

  function bindStandbySwipe() {
    var ss = document.getElementById('standby');
    if (!ss) return;
    var sx = 0, sy = 0;
    ss.addEventListener('touchstart', function (e) {
      if (!e.touches || e.touches.length !== 1) return;
      sx = e.touches[0].clientX;
      sy = e.touches[0].clientY;
      ssSwiped = false;
    }, false);
    ss.addEventListener('touchend', function (e) {
      if (!e.changedTouches || !e.changedTouches.length) return;
      var dx = e.changedTouches[0].clientX - sx;
      var dy = e.changedTouches[0].clientY - sy;
      if (Math.abs(dx) >= 52 && Math.abs(dx) > Math.abs(dy) * 1.4) {
        ssSwiped = true;
        AW.stepPhoto(dx < 0 ? 1 : -1);
      }
    }, false);
    ss.onclick = function () {
      if (ssSwiped) { ssSwiped = false; return; }
      AW.hideStandby();
    };
  }

  function init() {
    ensureOfflineBar();
    bindSwipes();
    bindStandbySwipe();
    loadPhotos();
    setInterval(function () { AW.stepPhoto(1); }, CFG.photoRotateMs || 1800000);
    var hn = document.getElementById('hvHomeName'); if (hn && CFG.homeName) hn.textContent = CFG.homeName;
    updateClock();
    setInterval(updateClock, 10000);
    setInterval(checkVersion, 300000);

    AW.onStateChange(renderCurrent);
    AW.connect();

    document.addEventListener('touchstart', resetIdle, true);
    document.addEventListener('mousedown', resetIdle, true);
    resetIdle();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})(window.AW);
