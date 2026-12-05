/* 家庭 3D Module: Aspect-Locked Whole-Home Map & Single-Room 3D View */
window.AW = window.AW || {};

(function (AW) {
  AW.activeRoom = null;

  var SVG_AC = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 2v20M2 12h20M4.93 4.93l14.14 14.14M19.07 4.93L4.93 19.07"/></svg>';
  var SVG_FH = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 16c0-2 2-3 2-5s-2-3-2-5M12 16c0-2 2-3 2-5s-2-3-2-5M18 16c0-2 2-3 2-5s-2-3-2-5M3 20h18"/></svg>';
  var SVG_CURTAIN = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M3 4h18M5 4v16c2 0 4-2 4-6V4M19 4v16c-2 0-4-2-4-6V4"/></svg>';
  var SVG_WIN = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="4" y="4" width="16" height="16" rx="2"/><path d="M12 4v16M4 12h16"/></svg>';
  var SVG_FRESH = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M3 8h11.5a2.5 2.5 0 1 0-2.5-2.5M3 12h15.5a2.5 2.5 0 1 1-2.5 2.5M3 16h8.5a2 2 0 1 1-2 2"/></svg>';

  var CFG = window.AW_CONFIG || {};
  AW.ROOM_DEFS = CFG.rooms || [];

  (function () {
    var ids = [];
    for (var i = 0; i < AW.ROOM_DEFS.length; i++) {
      var r = AW.ROOM_DEFS[i];
      ids.push(r.ac, r.fh, r.fresh, r.cover, r.win);
      for (var j = 0; j < r.lights.length; j++) ids.push(r.lights[j].id);
    }
    AW.watch(ids);
  })();

  function findRoom(key) {
    for (var i = 0; i < AW.ROOM_DEFS.length; i++) {
      if (AW.ROOM_DEFS[i].key === key) return AW.ROOM_DEFS[i];
    }
    return null;
  }

  AW.countLitLights = function () {
    var c = 0;
    for (var i = 0; i < AW.ROOM_DEFS.length; i++) {
      var ls = AW.ROOM_DEFS[i].lights;
      for (var j = 0; j < ls.length; j++) {
        if (AW.isOn(ls[j].id)) c++;
      }
    }
    return c;
  };


  function roomTemp(r) {
    var eid = r.ac || r.fh;
    if (!eid) return null;
    var t = AW.getAttr(eid, 'current_temperature', null);
    if (t === null || t === undefined || isNaN(Number(t))) return null;
    return Math.round(Number(t));
  }

  function roomFlags(r) {
    var f = '';
    if (r.ac && AW.isClimateOn(r.ac)) f += '<span class="rm-pin-flag ac"></span>';
    if (r.fh && AW.isClimateOn(r.fh)) f += '<span class="rm-pin-flag fh"></span>';
    if (r.fresh && AW.isOn(r.fresh)) f += '<span class="rm-pin-flag fr"></span>';
    return f;
  }

  AW.openRoom = function (key) {
    AW.activeRoom = key;
    if (AW.updateBackLabel) AW.updateBackLabel();
    AW.renderHome3D();
  };

  AW.closeRoom = function () {
    AW.activeRoom = null;
    if (AW.updateBackLabel) AW.updateBackLabel();
    AW.renderHome3D();
  };

  AW.renderHome3D = function () {
    var fpImg = document.getElementById('fpMainImg');
    if (fpImg && CFG.floorplanImage && fpImg.getAttribute('data-set') !== '1') { fpImg.src = CFG.floorplanImage; fpImg.setAttribute('data-set', '1'); }
    var overview = document.getElementById('fpOverview');
    var detail = document.getElementById('rmDetail');
    if (!overview || !detail) return;

    if (!AW.activeRoom) {
      overview.style.display = 'flex';
      detail.className = 'rm-detail';
      var pinsEl = document.getElementById('fpPins');
      if (!pinsEl) return;

      var html = '';
      for (var i = 0; i < AW.ROOM_DEFS.length; i++) {
        var r = AW.ROOM_DEFS[i];
        var anyOn = false;
        for (var j = 0; j < r.lights.length; j++) {
          if (AW.isOn(r.lights[j].id)) { anyOn = true; break; }
        }
        var tmp = roomTemp(r);
        html += '<div class="rm-pin' + (anyOn ? ' on' : '') + '" style="left:' + r.x + '%;top:' + r.y + '%" onclick="AW.openRoom(\'' + r.key + '\')">' +
                  '<span class="rm-pin-name">' + r.name + '</span>' +
                  (tmp !== null ? '<span class="rm-pin-temp">' + tmp + '\u00b0</span>' : '') +
                  roomFlags(r) +
                '</div>';
      }
      pinsEl.innerHTML = html;
      return;
    }

    var rm = findRoom(AW.activeRoom);
    if (!rm) { AW.activeRoom = null; AW.renderHome3D(); return; }

    overview.style.display = 'none';
    detail.className = 'rm-detail active';

    var imgEl = document.getElementById('rmDetailImg');
    if (imgEl && imgEl.getAttribute('data-key') !== rm.key) {
      imgEl.setAttribute('data-key', rm.key);
      imgEl.src = rm.img;
    }

    var badge = document.getElementById('rmBadge');
    if (badge) {
      var temp = rm.ac ? AW.getAttr(rm.ac, 'current_temperature', null) : null;
      badge.textContent = temp !== null ? (rm.name + ' · ' + temp + '°') : rm.name;
    }

    var pinBox = document.getElementById('rmDetailPins');
    if (pinBox) {
      var pHtml = '';
      for (var k = 0; k < rm.lights.length; k++) {
        var l = rm.lights[k];
        var on = AW.isOn(l.id);
        pHtml += '<div class="rm-3d-pin' + (on ? ' on' : '') + '" style="left:' + l.x + '%;top:' + l.y + '%" onclick="AW.toggleEntity(\'' + l.id + '\')">' + l.lbl + '</div>';
      }
      pinBox.innerHTML = pHtml;
    }

    var dock = document.getElementById('rmFloatDock');
    if (dock) {
      var dHtml = '';
      if (rm.ac) {
        var acOn = AW.isClimateOn(rm.ac);
        dHtml += '<div class="rm-ico-btn ac' + (acOn ? ' on' : '') + '" onclick="AW.jumpClimate(\'ac\',\'' + rm.ac + '\')">' + SVG_AC + '</div>';
      }
      if (rm.fh) {
        var fhOn = AW.isClimateOn(rm.fh);
        dHtml += '<div class="rm-ico-btn fh' + (fhOn ? ' on' : '') + '" onclick="AW.jumpClimate(\'fh\',\'' + rm.fh + '\')">' + SVG_FH + '</div>';
      }
      if (rm.fresh) {
        var frOn = AW.isOn(rm.fresh);
        dHtml += '<div class="rm-ico-btn fr' + (frOn ? ' on' : '') + '" onclick="AW.toggleEntity(\'' + rm.fresh + '\')">' + SVG_FRESH + '</div>';
      }
      if (rm.cover) {
        var cvPos = Number(AW.getAttr(rm.cover, 'current_position', 0));
        var cvOpen = cvPos > 10;
        dHtml += '<div class="rm-ico-btn cv' + (cvOpen ? ' on' : '') + '" onclick="AW.openApp(\'covers\')">' + SVG_CURTAIN + '</div>';
      }
      if (rm.win) {
        var wnPos = Number(AW.getAttr(rm.win, 'current_position', 0));
        var wnOpen = wnPos > 5;
        dHtml += '<div class="rm-ico-btn wn' + (wnOpen ? ' on' : '') + '" onclick="AW.openApp(\'covers\')">' + SVG_WIN + '</div>';
      }
      if (dHtml) {
        dock.innerHTML = dHtml;
        dock.style.display = 'flex';
      } else {
        dock.style.display = 'none';
      }
    }
  };
})(window.AW);
