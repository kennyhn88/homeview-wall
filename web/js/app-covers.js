/* 门窗 Module: Split Drapes (客厅), Roller Blinds (书房), & Outward Casement Windows */
window.AW = window.AW || {};

(function (AW) {
  AW.cwTab = 'curtains';

  var CFG = window.AW_CONFIG || {};
  var CURTAINS = CFG.curtains || [];
  var WINDOWS = CFG.windows || [];

  /* Circular Button Icons */
  var SVG_PAUSE = '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><rect x="7" y="5" width="3" height="14" rx="1.2"/><rect x="14" y="5" width="3" height="14" rx="1.2"/></svg>';

  /* Split Drape: < > and > < */
  var SVG_DRAPE_OPEN = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 7l-5 5 5 5M15 7l5 5-5 5"/></svg>';
  var SVG_DRAPE_CLOSE = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7l5 5-5 5M20 7l-5 5 5 5"/></svg>';

  /* Roller Blind: ^ and v */
  var SVG_ROLL_UP = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 15l6-6 6 6"/></svg>';
  var SVG_ROLL_DN = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg>';

  /* Outward Casement Window: push out / pull close */
  var SVG_WIN_OPEN = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 19V5h6"/><path d="M12 12l7-7M14 5h5v5"/></svg>';
  var SVG_WIN_CLOSE = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 19V5h6"/><path d="M19 5l-7 7M12 7v5h5"/></svg>';

  (function () {
    var ids = [];
    for (var i = 0; i < CURTAINS.length; i++) ids.push(CURTAINS[i].id);
    for (var j = 0; j < WINDOWS.length; j++) ids.push(WINDOWS[j].id);
    AW.watch(ids);
  })();

  AW.setCwTab = function (tab) {
    AW.cwTab = tab;
    AW.renderCovers();
  };

  /* Live 3D Outward-Pushed Casement Window SVG */
  function buildOutwardWindowSvg(pos) {
    var pct = pos / 100;
    if (pct < 0) pct = 0;
    if (pct > 1) pct = 1;

    /* Left half is fixed glass; right sash hinges at right edge (x=82) and swings OUTWARD */
    var hingeX = 82;
    var topY = 12, botY = 72;
    var closedLeftX = 48;
    /* As window pushes outward, sash edge shifts right & expands in perspective (3D projection) */
    var pushX = (closedLeftX + pct * 22).toFixed(1);
    var topOutY = (topY - pct * 7).toFixed(1);
    var botOutY = (botY + pct * 7).toFixed(1);
    var handleY = ((Number(topOutY) + Number(botOutY)) / 2).toFixed(1);
    var openGlow = pct > 0.05 ? 'rgba(90, 200, 250, 0.24)' : 'rgba(255, 255, 255, 0.06)';
    var sashFill = pct > 0.05 ? 'rgba(130, 210, 255, 0.22)' : 'rgba(215, 224, 236, 0.14)';

    return '<svg width="96" height="84" viewBox="0 0 96 84">' +
      /* Outer frame */
      '<rect x="12" y="10" width="72" height="64" rx="2" fill="#121722" stroke="#625e59" stroke-width="2.5"/>' +
      /* Subtle night glow inside opening */
      '<rect x="14" y="12" width="68" height="60" fill="url(#winNight)"/>' +
      '<defs><linearGradient id="winNight" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#1e2b42"/><stop offset="100%" stop-color="#0d1118"/></linearGradient></defs>' +
      /* Left fixed pane */
      '<rect x="14" y="12" width="33" height="60" fill="rgba(255,255,255,0.05)" stroke="#4c4a47" stroke-width="1.2"/>' +
      '<line x1="20" y1="22" x2="36" y2="38" stroke="rgba(255,255,255,0.12)" stroke-width="1.5" stroke-linecap="round"/>' +
      /* Air gap highlight when pushed out */
      '<polygon points="' + closedLeftX + ',' + topY + ' ' + pushX + ',' + topOutY + ' ' + pushX + ',' + botOutY + ' ' + closedLeftX + ',' + botY + '" fill="' + openGlow + '"/>' +
      /* Outward-pushed right casement sash (3D trapezoid) */
      '<polygon points="' + pushX + ',' + topOutY + ' ' + hingeX + ',' + topY + ' ' + hingeX + ',' + botY + ' ' + pushX + ',' + botOutY + '" fill="' + sashFill + '" stroke="#e6e2dc" stroke-width="2" stroke-linejoin="round"/>' +
      /* Sash glass reflection */
      '<line x1="' + (Number(pushX) + 5).toFixed(1) + '" y1="' + (Number(topOutY) + 12).toFixed(1) + '" x2="' + (hingeX - 6) + '" y2="' + (topY + 26) + '" stroke="rgba(255,255,255,0.32)" stroke-width="1.4" stroke-linecap="round"/>' +
      /* Window handle */
      '<line x1="' + (Number(pushX) + 3).toFixed(1) + '" y1="' + (Number(handleY) - 4).toFixed(1) + '" x2="' + (Number(pushX) + 3).toFixed(1) + '" y2="' + (Number(handleY) + 4).toFixed(1) + '" stroke="#f3c68a" stroke-width="2.2" stroke-linecap="round"/>' +
    '</svg>';
  }

  AW.renderCovers = function () {
    var box = document.getElementById('cwContainer');
    if (!box) return;

    var isWin = AW.cwTab === 'windows';
    var html =
      '<div class="cw-top-row">' +
        '<div class="cw-seg">' +
          '<div class="cw-seg-btn' + (!isWin ? ' active' : '') + '" onclick="AW.setCwTab(\'curtains\')">窗帘</div>' +
          '<div class="cw-seg-btn' + (isWin ? ' active' : '') + '" onclick="AW.setCwTab(\'windows\')">窗户</div>' +
        '</div>' +
      '</div>' +
      '<div class="cw-list">';

    if (!isWin) {
      for (var i = 0; i < CURTAINS.length; i++) {
        var c = CURTAINS[i];
        var pos = Number(AW.getAttr(c.id, 'current_position', 0));
        if (isNaN(pos)) pos = 0;
        var visHtml = '';
        var btnOpen = '', btnClose = '';

        if (c.kind === 'drape') {
          var wingPct = Math.round((100 - pos) * 0.49);
          if (wingPct < 10) wingPct = 10;
          visHtml =
            '<div class="drape-wrap">' +
              '<div class="cw-rod"></div>' +
              '<div class="win-scene"><div class="win-scene-moon"></div><div class="win-scene-city"></div></div>' +
              '<div class="drape-wings">' +
                '<div class="drape-wing" style="width:' + wingPct + '%"></div>' +
                '<div class="drape-wing r" style="width:' + wingPct + '%"></div>' +
              '</div>' +
            '</div>';
          btnOpen = SVG_DRAPE_OPEN;
          btnClose = SVG_DRAPE_CLOSE;
        } else {
          var shadePct = Math.round(100 - pos);
          if (shadePct < 14) shadePct = 14;
          visHtml =
            '<div class="roller-wrap">' +
              '<div class="cw-rod"></div>' +
              '<div class="win-scene"><div class="win-scene-moon"></div><div class="win-scene-city"></div></div>' +
              '<div class="roller-shade" style="height:' + shadePct + '%"></div>' +
              '<div class="roller-cord"></div>' +
            '</div>';
          btnOpen = SVG_ROLL_UP;
          btnClose = SVG_ROLL_DN;
        }

        html +=
          '<div class="cw-card curtain-sz">' +
            '<div class="cw-vis">' + visHtml + '</div>' +
            '<div class="cw-info">' +
              '<div class="cw-title">' + c.name + '</div>' +
              '<div class="cw-status">打开状态: ' + pos + '%</div>' +
              '<div class="cw-btns">' +
                '<div class="cw-cbtn" onclick="AW.coverAct(\'' + c.id + '\',\'open_cover\')">' + btnOpen + '</div>' +
                '<div class="cw-cbtn" onclick="AW.coverAct(\'' + c.id + '\',\'stop_cover\')">' + SVG_PAUSE + '</div>' +
                '<div class="cw-cbtn" onclick="AW.coverAct(\'' + c.id + '\',\'close_cover\')">' + btnClose + '</div>' +
              '</div>' +
            '</div>' +
          '</div>';
      }
    } else {
      for (var j = 0; j < WINDOWS.length; j++) {
        var w = WINDOWS[j];
        var wpos = Number(AW.getAttr(w.id, 'current_position', 0));
        if (isNaN(wpos)) wpos = 0;

        html +=
          '<div class="cw-card win-sz">' +
            '<div class="cw-vis">' + buildOutwardWindowSvg(wpos) + '</div>' +
            '<div class="cw-info">' +
              '<div class="cw-title">' + w.name + '</div>' +
              '<div class="cw-status">外推角度: ' + wpos + '%</div>' +
              '<div class="cw-btns">' +
                '<div class="cw-cbtn" onclick="AW.coverAct(\'' + w.id + '\',\'open_cover\')">' + SVG_WIN_OPEN + '</div>' +
                '<div class="cw-cbtn" onclick="AW.coverAct(\'' + w.id + '\',\'stop_cover\')">' + SVG_PAUSE + '</div>' +
                '<div class="cw-cbtn" onclick="AW.coverAct(\'' + w.id + '\',\'close_cover\')">' + SVG_WIN_CLOSE + '</div>' +
              '</div>' +
            '</div>' +
          '</div>';
      }
    }

    html +=
      '</div>' +
      '<div class="cw-dots">' +
        '<div class="cw-dot' + (!isWin ? ' active' : '') + '" onclick="AW.setCwTab(\'curtains\')"></div>' +
        '<div class="cw-dot' + (isWin ? ' active' : '') + '" onclick="AW.setCwTab(\'windows\')"></div>' +
      '</div>';

    box.innerHTML = html;
  };
})(window.AW);
