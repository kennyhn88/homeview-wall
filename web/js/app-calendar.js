/* 日历 Module: Full-Screen Minimal Chinese Lunar, Festivals, Statutory Holidays & 24 Solar Terms (ES5) */
window.AW = window.AW || {};

(function (AW) {
  var now0 = new Date();
  AW.calYear = now0.getFullYear();
  AW.calMonth = now0.getMonth() + 1; /* 1..12 */

  /* Lunar data 2020..2035 (standard 20-bit encoding: bits 16-19 leap month days, bits 4-15 month days, bits 0-3 leap month) */
  var LUNAR_BASE_YEAR = 2020;
  var LUNAR_INFO = [
    0x07954, /* 2020 */
    0x06aa0, /* 2021 */
    0x0ad50, /* 2022 */
    0x05b52, /* 2023 */
    0x04b60, /* 2024 */
    0x0a6e6, /* 2025 */
    0x0a4e0, /* 2026 */
    0x0d260, /* 2027 */
    0x0ea65, /* 2028 */
    0x0d530, /* 2029 */
    0x05aa0, /* 2030 */
    0x076a3, /* 2031 */
    0x096d0, /* 2032 */
    0x04afb, /* 2033 */
    0x04ad0, /* 2034 */
    0x0a4d0  /* 2035 */
  ];
  /* 2020-01-25 is Lunar 2020-01-01 */
  var BASE_UTC = Date.UTC(2020, 0, 25);

  var LUNAR_MONTHS = ['正月', '二月', '三月', '四月', '五月', '六月', '七月', '八月', '九月', '十月', '冬月', '腊月'];
  var LUNAR_DAYS = [
    '', '初一', '初二', '初三', '初四', '初五', '初六', '初七', '初八', '初九', '初十',
    '十一', '十二', '十三', '十四', '十五', '十六', '十七', '十八', '十九', '二十',
    '廿一', '廿二', '廿三', '廿四', '廿五', '廿六', '廿七', '廿八', '廿九', '三十'
  ];

  function leapMonth(y) { return LUNAR_INFO[y - LUNAR_BASE_YEAR] & 0xf; }
  function leapDays(y) { return leapMonth(y) ? ((LUNAR_INFO[y - LUNAR_BASE_YEAR] & 0x10000) ? 30 : 29) : 0; }
  function monthDays(y, m) { return (LUNAR_INFO[y - LUNAR_BASE_YEAR] & (0x10000 >> m)) ? 30 : 29; }
  function yearDays(y) {
    var sum = 348;
    var info = LUNAR_INFO[y - LUNAR_BASE_YEAR];
    for (var i = 0x8000; i > 0x8; i >>= 1) sum += (info & i) ? 1 : 0;
    return sum + leapDays(y);
  }

  function solarToLunar(y, m, d) {
    var offset = Math.floor((Date.UTC(y, m - 1, d) - BASE_UTC) / 86400000);
    if (offset < 0) return { m: 1, d: 1, leap: false, daysInMonth: 30 };
    var ly = LUNAR_BASE_YEAR;
    var yd = 0;
    while (ly < LUNAR_BASE_YEAR + LUNAR_INFO.length) {
      yd = yearDays(ly);
      if (offset < yd) break;
      offset -= yd;
      ly++;
    }
    var lm = leapMonth(ly);
    var isLeap = false;
    var mon = 1;
    var md = 0;
    for (mon = 1; mon <= 12; mon++) {
      if (lm > 0 && mon === (lm + 1) && !isLeap) {
        --mon;
        isLeap = true;
        md = leapDays(ly);
      } else {
        md = monthDays(ly, mon);
      }
      if (offset < md) break;
      offset -= md;
      if (isLeap && mon === lm) isLeap = false;
    }
    return { y: ly, m: mon, d: offset + 1, leap: isLeap, daysInMonth: md };
  }

  /* 24 Solar Terms (exact 21st-century C-constants, 2000-2099) */
  var TERMS_NAME = [
    '小寒', '大寒', '立春', '雨水', '惊蛰', '春分',
    '清明', '谷雨', '立夏', '小满', '芒种', '夏至',
    '小暑', '大暑', '立秋', '处暑', '白露', '秋分',
    '寒露', '霜降', '立冬', '小雪', '大雪', '冬至'
  ];
  var TERMS_C = [
    5.4055, 20.12, 3.87, 18.73, 5.63, 20.646,
    4.81, 20.1, 5.52, 21.04, 5.678, 21.37,
    7.108, 22.83, 7.5, 23.13, 7.646, 23.042,
    8.318, 23.438, 7.438, 22.36, 7.18, 21.94
  ];

  function getSolarTerm(y, m, d) {
    var y2 = y % 100;
    var idx1 = (m - 1) * 2;
    var idx2 = idx1 + 1;
    var d1 = Math.floor(y2 * 0.2422 + TERMS_C[idx1]) - Math.floor((y2 - 1) / 4);
    var d2 = Math.floor(y2 * 0.2422 + TERMS_C[idx2]) - Math.floor((y2 - 1) / 4);
    if (d === d1) return TERMS_NAME[idx1];
    if (d === d2) return TERMS_NAME[idx2];
    return '';
  }

  /* Gregorian Festivals */
  var SOLAR_FEST = {
    '1-1': '元旦', '2-14': '情人节', '3-8': '妇女节',
    '5-1': '劳动节', '5-4': '青年节', '6-1': '儿童节',
    '7-1': '建党节', '8-1': '建军节', '9-10': '教师节',
    '10-1': '国庆节', '12-24': '平安夜', '12-25': '圣诞节'
  };

  /* Chinese Lunar Festivals */
  var LUNAR_FEST = {
    '1-1': '春节', '1-15': '元宵', '2-2': '龙抬头',
    '5-5': '端午', '7-7': '七夕', '7-15': '中元',
    '8-15': '中秋', '9-9': '重阳', '12-8': '腊八', '12-23': '小年'
  };

  /* Official 2026 & 2027 China Statutory Holidays ('R'=休, 'W'=班) */
  var CN_HOLIDAYS = {
    /* 2026 */
    '2026-1-1':'R','2026-1-2':'R','2026-1-3':'R','2026-1-4':'W',
    '2026-2-14':'W','2026-2-15':'R','2026-2-16':'R','2026-2-17':'R','2026-2-18':'R','2026-2-19':'R','2026-2-20':'R','2026-2-21':'R','2026-2-22':'R','2026-2-23':'R','2026-2-28':'W',
    '2026-4-4':'R','2026-4-5':'R','2026-4-6':'R',
    '2026-5-1':'R','2026-5-2':'R','2026-5-3':'R','2026-5-4':'R','2026-5-5':'R','2026-5-9':'W',
    '2026-6-19':'R','2026-6-20':'R','2026-6-21':'R',
    '2026-9-20':'W','2026-9-25':'R','2026-9-26':'R','2026-9-27':'R',
    '2026-10-1':'R','2026-10-2':'R','2026-10-3':'R','2026-10-4':'R','2026-10-5':'R','2026-10-6':'R','2026-10-7':'R','2026-10-10':'W',
    /* 2027 */
    '2027-1-1':'R','2027-1-2':'R','2027-1-3':'R','2027-1-31':'W',
    '2027-2-5':'R','2027-2-6':'R','2027-2-7':'R','2027-2-8':'R','2027-2-9':'R','2027-2-10':'R','2027-2-11':'R','2027-2-12':'R','2027-2-13':'R','2027-2-14':'W',
    '2027-4-3':'R','2027-4-4':'R','2027-4-5':'R',
    '2027-5-1':'R','2027-5-2':'R','2027-5-3':'R','2027-5-4':'R','2027-5-5':'R','2027-5-8':'W',
    '2027-6-9':'R',
    '2027-9-15':'R','2027-9-26':'W',
    '2027-10-1':'R','2027-10-2':'R','2027-10-3':'R','2027-10-4':'R','2027-10-5':'R','2027-10-6':'R','2027-10-7':'R','2027-10-9':'W'
  };

  function getHolidayFlag(y, m, d, lun, term) {
    var k = y + '-' + m + '-' + d;
    if (CN_HOLIDAYS[k]) return CN_HOLIDAYS[k];
    if (y >= 2028) {
      if ((m === 1 && d === 1) || (m === 5 && d >= 1 && d <= 3) || (m === 10 && d >= 1 && d <= 7)) return 'R';
      if (term === '清明') return 'R';
      if (!lun.leap && ((lun.m === 12 && lun.d === lun.daysInMonth) || (lun.m === 1 && lun.d <= 7) || (lun.m === 5 && lun.d === 5) || (lun.m === 8 && lun.d === 15))) return 'R';
    }
    return '';
  }

  function pad2(n) { return n < 10 ? '0' + n : '' + n; }

  AW.calShiftMonth = function (delta) {
    AW.calMonth += delta;
    if (AW.calMonth < 1) { AW.calMonth = 12; AW.calYear--; }
    else if (AW.calMonth > 12) { AW.calMonth = 1; AW.calYear++; }
    if (AW.calYear < 2020) { AW.calYear = 2020; AW.calMonth = 1; }
    if (AW.calYear > 2035) { AW.calYear = 2035; AW.calMonth = 12; }
    AW.renderCalendar();
  };

  AW.calGoToday = function () {
    var d = new Date();
    AW.calYear = d.getFullYear();
    AW.calMonth = d.getMonth() + 1;
    AW.renderCalendar();
  };

  AW.renderCalendar = function () {
    var box = document.getElementById('calContainer');
    if (!box) return;

    var y = AW.calYear;
    var m = AW.calMonth;
    var today = new Date();
    var ty = today.getFullYear();
    var tm = today.getMonth() + 1;
    var td = today.getDate();
    var isCurMonth = (y === ty && m === tm);

    var firstDow = new Date(y, m - 1, 1).getDay(); /* 0=Sun..6=Sat */
    var totalDays = new Date(y, m, 0).getDate();
    var totalCells = Math.ceil((firstDow + totalDays) / 7) * 7;

    var svgPrev = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg>';
    var svgNext = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18l6-6-6-6"/></svg>';

    var html =
      '<div class="cal-hdr">' +
        '<div class="cal-ym" onclick="AW.calGoToday()"><span>' + y + '</span><span class="cal-slash">/</span><span>' + pad2(m) + '</span></div>' +
        '<div class="cal-nav">' +
          '<div class="cal-nav-btn" onclick="AW.calShiftMonth(-1)">' + svgPrev + '</div>' +
          '<div class="cal-nav-btn" onclick="AW.calShiftMonth(1)">' + svgNext + '</div>' +
        '</div>' +
      '</div>' +
      '<div class="cal-wk-row">' +
        '<div class="cal-wk-cell wknd">日</div>' +
        '<div class="cal-wk-cell">一</div>' +
        '<div class="cal-wk-cell">二</div>' +
        '<div class="cal-wk-cell">三</div>' +
        '<div class="cal-wk-cell">四</div>' +
        '<div class="cal-wk-cell">五</div>' +
        '<div class="cal-wk-cell wknd">六</div>' +
      '</div>' +
      '<div class="cal-grid">';

    for (var i = 0; i < totalCells; i++) {
      if (i % 7 === 0) html += '<div class="cal-row">';
      var dayNum = i - firstDow + 1;
      if (dayNum < 1 || dayNum > totalDays) {
        html += '<div class="cal-cell"></div>';
      } else {
        var cellCls = 'cal-cell';
        if (isCurMonth && dayNum === td) cellCls += ' today';
        else if (y < ty || (y === ty && m < tm) || (isCurMonth && dayNum < td)) cellCls += ' past';

        var lun = solarToLunar(y, m, dayNum);
        var term = getSolarTerm(y, m, dayNum);
        var sFest = SOLAR_FEST[m + '-' + dayNum] || '';
        var lFest = (!lun.leap && LUNAR_FEST[lun.m + '-' + lun.d]) ? LUNAR_FEST[lun.m + '-' + lun.d] : '';
        if (!lun.leap && lun.m === 12 && lun.d === lun.daysInMonth) lFest = '除夕';

        var subTxt = '';
        var subCls = 'cal-sub';
        if (lFest) { subTxt = lFest; subCls += ' fest'; }
        else if (sFest) { subTxt = sFest; subCls += ' fest'; }
        else if (term === '清明') { subTxt = '清明'; subCls += ' fest'; }
        else if (term) { subTxt = term; subCls += ' term'; }
        else if (lun.d === 1) { subTxt = (lun.leap ? '闰' : '') + LUNAR_MONTHS[lun.m - 1]; }
        else { subTxt = LUNAR_DAYS[lun.d]; }

        var hFlag = getHolidayFlag(y, m, dayNum, lun, term);
        var dow = i % 7;
        var isWknd = (dow === 0 || dow === 6);
        if (hFlag === 'R') cellCls += ' hol-rest';
        else if (isWknd && hFlag !== 'W') cellCls += ' wknd-rest';

        var tagHtml = (hFlag === 'W') ? '<span class="cal-tag work">班</span>' : '';

        html +=
          '<div class="' + cellCls + '">' +
            '<div class="cal-inner">' +
              tagHtml +
              '<div class="cal-num-wrap"><span class="cal-num">' + dayNum + '</span></div>' +
              '<div class="' + subCls + '">' + subTxt + '</div>' +
            '</div>' +
          '</div>';
      }
      if (i % 7 === 6) html += '</div>';
    }

    html += '</div>';
    box.innerHTML = html;
  };
})(window.AW);
