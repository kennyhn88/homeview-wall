/* 温控 Module: Hardware-Grade Glowing Arc Dial + AC Fan Speeds & Floor Heating */
window.AW = window.AW || {};

(function (AW) {
  AW.climKind = 'ac';
  AW.acIdx = 0;

  var CFG = window.AW_CONFIG || {};
  var AC_LIST = CFG.acList || [];
  var FH_LIST = CFG.floorHeatingList || [];
  var FRESH_LIST = CFG.freshAirList || [];

  /* Top toggle icons */
  var SVG_AC_SM = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 2v20M2 12h20M4.93 4.93l14.14 14.14M19.07 4.93L4.93 19.07"/></svg>';
  var SVG_FH_SM = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 16c0-2 2-3 2-5s-2-3-2-5M12 16c0-2 2-3 2-5s-2-3-2-5M18 16c0-2 2-3 2-5s-2-3-2-5M3 20h18"/></svg>';
  var SVG_FR_SM = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M3 8h11.5a2.5 2.5 0 1 0-2.5-2.5M3 12h15.5a2.5 2.5 0 1 1-2.5 2.5M3 16h8.5a2 2 0 1 1-2 2"/></svg>';

  /* Power icon */
  var SVG_PWR = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M12 3v8.5M17.66 6.34a8 8 0 1 1-11.32 0"/></svg>';

  /* Bottom pure-icon bar SVGs (matching minimalist hardware style) */
  var SVG_COOL = '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2v20M2 12h20M4.93 4.93l14.14 14.14M19.07 4.93L4.93 19.07M9.5 4.5L12 7l2.5-2.5M9.5 19.5L12 17l2.5 2.5M4.5 9.5L7 12l-2.5 2.5M19.5 9.5L17 12l2.5 2.5"/></svg>';
  var SVG_HEAT = '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><circle cx="12" cy="12" r="4.5"/><path d="M12 2.5v2.5M12 19v2.5M4.93 4.93l1.77 1.77M17.3 17.3l1.77 1.77M2.5 12H5M19 12h2.5M4.93 19.07l1.77-1.77M17.3 6.7l1.77-1.77"/></svg>';
  var SVG_WIND = '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M3 8h11.5a2.5 2.5 0 1 0-2.5-2.5M3 12h15.5a2.5 2.5 0 1 1-2.5 2.5M3 16h8.5a2 2 0 1 1-2 2"/></svg>';
  var SVG_FLOOR = '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M6 16c0-2.2 2-3.2 2-5.4S6 7.4 6 5.2M12 16c0-2.2 2-3.2 2-5.4S12 7.4 12 5.2M18 16c0-2.2 2-3.2 2-5.4S18 7.4 18 5.2M3 20h18"/></svg>';

  /* 3 Progressive Fan Speed Icons (Low / Medium / High) */
  var SVG_FAN_LOW = '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="1.8" fill="currentColor"/><path d="M12 10.2C10.5 7 11.2 4 13.5 4c2 0 2.5 2.4 0.4 5.8" fill="currentColor"/><path d="M13.6 13c2.8 1.5 5.4 0.8 5.4 3 0 1.8-2.2 2.4-5.4 0.4"/><path d="M10.4 13c-2.8 1.5-5.4 0.8-5.4 3 0 1.8 2.2 2.4 5.4 0.4"/></svg>';
  var SVG_FAN_MID = '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="1.8" fill="currentColor"/><path d="M12 10.2C10.4 6.5 11.2 3.5 13.5 3.5c2 0 2.4 2.6 0.2 6.2"/><path d="M13.8 12c3.7-1.6 6.7-0.8 6.7 1.5 0 2-2.6 2.4-6.2 0.2"/><path d="M12 13.8c1.6 3.7 0.8 6.7-1.5 6.7-2 0-2.4-2.6-0.2-6.2"/><path d="M10.2 12c-3.7 1.6-6.7 0.8-6.7-1.5 0-2 2.6-2.4 6.2-0.2"/></svg>';
  var SVG_FAN_HIGH = '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="1.8" fill="currentColor"/><path d="M12 10.2C10.8 6.6 11.8 3.6 13.8 4c1.8 0.4 1.8 2.8-0.2 6"/><path d="M13.7 11.3c3.4-2.1 6.4-1.2 6.2 0.9-0.2 1.8-2.6 2.1-6 0.5"/><path d="M13.2 13.5c2.4 3.2 1.8 6.2-0.3 6.4-1.8 0.2-2.4-2.1-1.1-5.6"/><path d="M10.8 13.5c-2.4 3.2-5.4 2.8-6.2 0.9-0.7-1.7 1.4-2.9 5.1-2"/><path d="M10.3 11.3c-3.4-2.1-3.2-5.2-1.3-6 1.7-0.8 3 1.2 2.4 4.9"/></svg>';

  AW.setClimKind = function (k) {
    AW.climKind = k;
    AW.renderClimate();
  };

  AW.setAcIdx = function (idx) {
    AW.acIdx = idx;
    AW.renderClimate();
  };

  AW.stepClimateRoom = function (delta) {
    var list = (AW.climKind === 'fh') ? FH_LIST : ((AW.climKind === 'fresh') ? FRESH_LIST : AC_LIST);
    var next = AW.acIdx + delta;
    if (next < 0) next = 0;
    if (next >= list.length) next = list.length - 1;
    if (next !== AW.acIdx) {
      AW.acIdx = next;
      AW.renderClimate();
    }
  };

  AW.jumpClimate = function (kind, eid) {
    AW.climKind = kind;
    var list = (kind === 'fh') ? FH_LIST : ((kind === 'fresh') ? FRESH_LIST : AC_LIST);
    for (var i = 0; i < list.length; i++) {
      if (list[i].id === eid) { AW.acIdx = i; break; }
    }
    if (AW.openApp) AW.openApp('climate');
  };

  AW.setFreshAuto = function (eid) {
    if (!AW.isOn(eid)) AW.callSvc('fan', 'turn_on', { entity_id: eid });
    AW.callSvc('fan', 'set_preset_mode', { entity_id: eid, preset_mode: 'auto' });
    AW.patch(eid, 'on', { preset_mode: 'auto' });
  };

  AW.toggleAllFresh = function () {
    var anyOn = false;
    for (var i = 0; i < FRESH_LIST.length; i++) {
      if (AW.isOn(FRESH_LIST[i].id)) { anyOn = true; break; }
    }
    var svc = anyOn ? 'turn_off' : 'turn_on';
    var nextSt = anyOn ? 'off' : 'on';
    for (var j = 0; j < FRESH_LIST.length; j++) {
      AW.callSvc('fan', svc, { entity_id: FRESH_LIST[j].id });
      AW.patch(FRESH_LIST[j].id, nextSt);
    }
  };

  function resolveFanSlots(eid) {
    var modes = AW.getAttr(eid, 'fan_modes', null);
    var res = { low: 'low', mid: 'medium', high: 'high' };
    if (!modes || !modes.length) return res;

    var foundLow = null, foundMid = null, foundHigh = null;
    var nonAuto = [];
    for (var i = 0; i < modes.length; i++) {
      var m = String(modes[i]);
      var ml = m.toLowerCase();
      if (ml !== 'auto' && ml !== '自动') nonAuto.push(m);
      if (!foundLow && (ml.indexOf('low') >= 0 || ml.indexOf('低') >= 0 || ml.indexOf('weak') >= 0 || ml === '1' || ml === 'quiet')) foundLow = m;
      else if (!foundMid && (ml.indexOf('med') >= 0 || ml.indexOf('mid') >= 0 || ml.indexOf('中') >= 0 || ml === '2')) foundMid = m;
      else if (!foundHigh && (ml.indexOf('high') >= 0 || ml.indexOf('高') >= 0 || ml.indexOf('strong') >= 0 || ml === '3')) foundHigh = m;
    }
    res.low = foundLow || (nonAuto.length > 0 ? nonAuto[0] : modes[0]);
    res.mid = foundMid || (nonAuto.length > 1 ? nonAuto[Math.floor(nonAuto.length / 2)] : res.low);
    res.high = foundHigh || (nonAuto.length > 0 ? nonAuto[nonAuto.length - 1] : modes[modes.length - 1]);
    return res;
  }

  function fanLabel(fm) {
    if (!fm) return 'AUTO';
    var l = String(fm).toLowerCase();
    if (l.indexOf('auto') >= 0 || l.indexOf('自动') >= 0) return 'AUTO';
    if (l.indexOf('low') >= 0 || l.indexOf('低') >= 0 || l === '1' || l === 'quiet') return '低风';
    if (l.indexOf('med') >= 0 || l.indexOf('mid') >= 0 || l.indexOf('中') >= 0 || l === '2') return '中风';
    if (l.indexOf('high') >= 0 || l.indexOf('高') >= 0 || l === '3') return '高风';
    return String(fm).toUpperCase();
  }

  AW.renderClimate = function () {
    var box = document.getElementById('acContainer');
    if (!box) return;

    var isFH = AW.climKind === 'fh';
    var isFR = AW.climKind === 'fresh';
    var list = isFH ? FH_LIST : (isFR ? FRESH_LIST : AC_LIST);
    if (AW.acIdx >= list.length) AW.acIdx = 0;
    if (!list.length) { box.innerHTML = ''; return; }
    var cur = list[AW.acIdx];

    var pillsHtml = '';
    for (var i = 0; i < list.length; i++) {
      var activeCls = (i === AW.acIdx) ? (' active' + (isFH ? ' heat' : (isFR ? ' fresh' : ''))) : '';
      pillsHtml += '<div class="ac-pill' + activeCls + '" onclick="AW.setAcIdx(' + i + ')">' + list[i].name + '</div>';
    }

    var topRowHtml =
      '<div class="ac-top-row">' +
        '<div class="clim-kind">' +
          '<div class="ck-btn' + (!isFH && !isFR ? ' active' : '') + '" onclick="AW.setClimKind(\'ac\')">' + SVG_AC_SM + '</div>' +
          '<div class="ck-btn' + (isFH ? ' active' : '') + '" onclick="AW.setClimKind(\'fh\')">' + SVG_FH_SM + '</div>' +
          '<div class="ck-btn' + (isFR ? ' active' : '') + '" onclick="AW.setClimKind(\'fresh\')">' + SVG_FR_SM + '</div>' +
        '</div>' +
        '<div class="ac-pills">' + pillsHtml + '</div>' +
      '</div>';

    if (isFR) {
      var frOn = AW.isOn(cur.id);
      var frPctAttr = AW.getAttr(cur.id, 'percentage', null);
      var frPreset = AW.getAttr(cur.id, 'preset_mode', '');
      var frRoomT = AW.getAttr(cur.tempId, 'current_temperature', '--');
      var allFrOn = false;
      for (var fi = 0; fi < FRESH_LIST.length; fi++) {
        if (AW.isOn(FRESH_LIST[fi].id)) { allFrOn = true; break; }
      }

      box.className = 'ac-wrap' + (frOn ? ' fresh-on' : '');
      var frArcLen = 528;
      var frPct = frOn ? ((frPctAttr !== null && !isNaN(Number(frPctAttr)) && Number(frPctAttr) > 0) ? (Number(frPctAttr) / 100) : 1) : 0;
      var frDashOff = Math.round(frArcLen * (1 - frPct));
      var frGlow = frOn
        ? '<path d="M 63.8 213.2 A 112 112 0 1 1 222.2 213.2" fill="none" stroke="url(#gradFresh)" stroke-width="18" stroke-linecap="round" opacity="0.24" stroke-dasharray="' + frArcLen + '" stroke-dashoffset="' + frDashOff + '"/>'
        : '';
      var frValTxt = frOn ? ((frPctAttr !== null && Number(frPctAttr) > 0) ? (Math.round(Number(frPctAttr)) + '<span class="dial-temp-unit">%</span>') : '运行中') : '已关闭';
      var frValStyle = (frValTxt === '运行中' || frValTxt === '已关闭') ? ' style="font-size:32px;font-weight:500;letter-spacing:1px;margin:8px 0"' : '';
      var frSubTxt = frOn ? (frPreset === 'auto' ? 'AUTO · 自动换气' : '新风换气中') : '轻触下方开启';

      box.innerHTML =
        topRowHtml +
        '<div class="ac-stage">' +
          '<div class="dial-box">' +
            '<svg class="dial-svg" viewBox="0 0 286 266">' +
              '<defs>' +
                '<linearGradient id="gradFresh" x1="0%" y1="100%" x2="100%" y2="0%">' +
                  '<stop offset="0%" stop-color="#b8f8ff"/>' +
                  '<stop offset="50%" stop-color="#38d9ff"/>' +
                  '<stop offset="100%" stop-color="#00a8cc"/>' +
                '</linearGradient>' +
              '</defs>' +
              '<path d="M 63.8 213.2 A 112 112 0 1 1 222.2 213.2" fill="none" stroke="rgba(255,255,255,0.08)" stroke-width="9" stroke-linecap="round"/>' +
              frGlow +
              '<path d="M 63.8 213.2 A 112 112 0 1 1 222.2 213.2" fill="none" stroke="' + (frOn ? 'url(#gradFresh)' : 'rgba(255,255,255,0.14)') + '" stroke-width="9" stroke-linecap="round" stroke-dasharray="' + frArcLen + '" stroke-dashoffset="' + frDashOff + '"/>' +
            '</svg>' +
            '<div class="dial-inner">' +
              '<div class="dial-room">室温 ' + frRoomT + '°C</div>' +
              '<div class="dial-temp-row"><div class="dial-temp-val"' + frValStyle + '>' + frValTxt + '</div></div>' +
              '<div class="dial-sub">' + frSubTxt + '</div>' +
            '</div>' +
            '<div class="pwr-recess' + (frOn ? ' on fresh' : '') + '" onclick="AW.toggleEntity(\'' + cur.id + '\')">' + SVG_PWR + '</div>' +
          '</div>' +
        '</div>' +
        '<div class="ac-divider"></div>' +
        '<div class="ac-icon-bar">' +
          '<div class="ac-ico fresh' + (frOn ? ' on' : '') + '" onclick="AW.setFreshAuto(\'' + cur.id + '\')">' + SVG_WIND + '<span class="ac-ico-lbl">自动</span></div>' +
          '<div class="ac-ico-sep"></div>' +
          '<div class="ac-ico fresh' + (allFrOn ? ' on' : '') + '" style="width:112px" onclick="AW.toggleAllFresh()"><span class="ac-ico-lbl" style="margin-left:0">' + (allFrOn ? '全屋新风 · 关' : '全屋新风 · 开') + '</span></div>' +
        '</div>';
      return;
    }

    var st = AW.S[cur.id];
    var state = st ? st.state : 'off';
    var isOn = AW.isClimateOn(cur.id);
    var isWarm = isFH || state === 'heat';

    box.className = 'ac-wrap' + (isOn ? (isWarm ? ' heat-on' : ' cool-on') : '');

    /* Real HomeKit ranges: floor heating 20-30, AC practical 16-30 */
    var minT = isFH ? 20 : 16;
    var maxT = 30;
    var targetT = Number(AW.getAttr(cur.id, 'temperature', isFH ? 22 : 25));
    if (isNaN(targetT)) targetT = isFH ? 22 : 25;
    var roomT = AW.getAttr(cur.id, 'current_temperature', '--');

    var pct = (targetT - minT) / (maxT - minT);
    if (pct < 0) pct = 0;
    if (pct > 1) pct = 1;

    /* 270-deg arc centered at (143, 134), radius 112 */
    var cx = 143, cy = 134, r = 112;
    var arcLen = 528;
    var dashOff = Math.round(arcLen * (1 - pct));

    /* Knob position along 135deg -> 405deg */
    var deg = 135 + pct * 270;
    var rad = deg * Math.PI / 180;
    var kx = (cx + r * Math.cos(rad)).toFixed(1);
    var ky = (cy + r * Math.sin(rad)).toFixed(1);

    var gradId = isWarm ? 'gradHeat' : 'gradCool';
    var activeStroke = isOn ? ('url(#' + gradId + ')') : 'rgba(255,255,255,0.16)';

    var subTxt = !isOn ? '已关闭' : (isFH ? '供暖中' : (state === 'heat' ? '制热中' : '制冷中'));

    /* Bottom Pure Icon Bar */
    var bottomHtml = '';
    if (isFH) {
      var presets = [22, 24, 26];
      bottomHtml += '<div class="ac-ico' + (isOn ? ' on' : '') + '" onclick="AW.toggleAC(\'' + cur.id + '\',\'heat\')">' + SVG_FLOOR + '</div>';
      for (var p = 0; p < presets.length; p++) {
        var pv = presets[p];
        var pAct = isOn && Math.round(targetT) === pv;
        bottomHtml += '<div class="ac-ico preset' + (pAct ? ' on' : '') + '" onclick="AW.setTemp(\'' + cur.id + '\',' + pv + ')">' + pv + '°</div>';
      }
    } else {
      /* HomeKit AC only exposes off / cool / heat (no fan speed); pair it with the room fresh-air unit */
      var freshOn = AW.isOn(cur.fresh);
      bottomHtml =
        '<div class="ac-ico' + (state === 'cool' ? ' on' : '') + '" onclick="AW.setACMode(\'' + cur.id + '\',\'cool\')">' + SVG_COOL + '</div>' +
        '<div class="ac-ico' + (state === 'heat' ? ' on' : '') + '" onclick="AW.setACMode(\'' + cur.id + '\',\'heat\')">' + SVG_HEAT + '</div>' +
        '<div class="ac-ico-sep"></div>' +
        '<div class="ac-ico fresh' + (freshOn ? ' on' : '') + '" onclick="AW.toggleEntity(\'' + cur.fresh + '\')">' + SVG_WIND + '<span class="ac-ico-lbl">新风</span></div>';
    }

    var defMode = isFH ? 'heat' : 'cool';
    var glowArc = isOn
      ? '<path d="M 63.8 213.2 A 112 112 0 1 1 222.2 213.2" fill="none" stroke="url(#' + gradId + ')" stroke-width="18" stroke-linecap="round" opacity="0.22" stroke-dasharray="' + arcLen + '" stroke-dashoffset="' + dashOff + '"/>'
      : '';
    var knobSvg = isOn
      ? '<circle cx="' + kx + '" cy="' + ky + '" r="12" fill="rgba(255,255,255,0.24)"/><circle cx="' + kx + '" cy="' + ky + '" r="6.5" fill="#ffffff"/>'
      : '<circle cx="' + kx + '" cy="' + ky + '" r="5" fill="rgba(255,255,255,0.35)"/>';

    box.innerHTML =
      topRowHtml +

      '<div class="ac-stage">' +
        '<div class="dial-box">' +
          '<svg class="dial-svg" viewBox="0 0 286 266">' +
            '<defs>' +
              '<linearGradient id="gradCool" x1="0%" y1="100%" x2="100%" y2="0%">' +
                '<stop offset="0%" stop-color="#e8fbff"/>' +
                '<stop offset="45%" stop-color="#38c6ff"/>' +
                '<stop offset="100%" stop-color="#0a84ff"/>' +
              '</linearGradient>' +
              '<linearGradient id="gradHeat" x1="0%" y1="100%" x2="100%" y2="0%">' +
                '<stop offset="0%" stop-color="#ffd452"/>' +
                '<stop offset="50%" stop-color="#ff7b1c"/>' +
                '<stop offset="100%" stop-color="#ff3b30"/>' +
              '</linearGradient>' +
            '</defs>' +
            '<path d="M 63.8 213.2 A 112 112 0 1 1 222.2 213.2" fill="none" stroke="rgba(255,255,255,0.08)" stroke-width="9" stroke-linecap="round"/>' +
            glowArc +
            '<path d="M 63.8 213.2 A 112 112 0 1 1 222.2 213.2" fill="none" stroke="' + activeStroke + '" stroke-width="9" stroke-linecap="round" stroke-dasharray="' + arcLen + '" stroke-dashoffset="' + dashOff + '"/>' +
            knobSvg +
            '<text x="64" y="240" text-anchor="middle" fill="rgba(255,255,255,0.38)" font-size="11">' + minT + '°C</text>' +
            '<text x="222" y="240" text-anchor="middle" fill="rgba(255,255,255,0.38)" font-size="11">' + maxT + '°C</text>' +
          '</svg>' +

          '<div class="dial-inner">' +
            '<div class="dial-room">室温 ' + roomT + '°C</div>' +
            '<div class="dial-temp-row">' +
              '<div class="step-circle" onclick="AW.stepTemp(\'' + cur.id + '\',-1,' + minT + ',' + maxT + ')">−</div>' +
              '<div class="dial-temp-val">' + Math.round(targetT) + '<span class="dial-temp-unit">°C</span></div>' +
              '<div class="step-circle" onclick="AW.stepTemp(\'' + cur.id + '\',1,' + minT + ',' + maxT + ')">+</div>' +
            '</div>' +
            '<div class="dial-sub">' + subTxt + '</div>' +
          '</div>' +

          '<div class="pwr-recess' + (isOn ? (' on' + (isWarm ? ' heat' : '')) : '') + '" onclick="AW.toggleAC(\'' + cur.id + '\',\'' + defMode + '\')">' + SVG_PWR + '</div>' +
        '</div>' +
      '</div>' +

      '<div class="ac-divider"></div>' +
      '<div class="ac-icon-bar">' + bottomHtml + '</div>';
  };
  var ids = [];
  for (var w = 0; w < AC_LIST.length; w++) { ids.push(AC_LIST[w].id); ids.push(AC_LIST[w].fresh); }
  for (var f = 0; f < FH_LIST.length; f++) ids.push(FH_LIST[f].id);
  AW.watch(ids);
})(window.AW);
