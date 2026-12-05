/* 天气 Module: Apple iOS Weather Card with Live Metrics & 5-Day Forecast (ES5) */
window.AW = window.AW || {};

(function (AW) {
  var forecastCache = [];
  var lastFetch = 0;

  var COND_MAP = {
    'sunny': '晴', 'clear-night': '晴夜', 'partlycloudy': '多云',
    'cloudy': '阴', 'fog': '雾', 'rainy': '雨', 'pouring': '大雨',
    'snowy': '雪', 'snowy-rainy': '雨夹雪', 'lightning': '雷暴',
    'lightning-rainy': '雷阵雨', 'windy': '大风', 'windy-variant': '大风多云',
    'hail': '冰雹', 'exceptional': '极端天气'
  };

  var WDAYS = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];

  var IC_SUN = '<svg width="18" height="18" viewBox="0 0 24 24" fill="#ffd60a"><circle cx="12" cy="12" r="5"/><g stroke="#ffd60a" stroke-width="2" stroke-linecap="round"><path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8"/></g></svg>';
  var IC_CLOUD = '<svg width="18" height="18" viewBox="0 0 24 24" fill="#ffffff"><path d="M19.35 10.04A7.49 7.49 0 0 0 12 4C9.11 4 6.6 5.64 5.35 8.04A5.994 5.994 0 0 0 0 14c0 3.31 2.69 6 6 6h13c2.76 0 5-2.24 5-5 0-2.64-2.05-4.78-4.65-4.96z"/></svg>';
  var IC_RAIN = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M18.5 9.5A6.5 6.5 0 0 0 6.2 7.8 4.8 4.8 0 0 0 5 17h13a4 4 0 0 0 .5-7.5z" fill="#d8e6f5"/><path d="M8 19.5l-1 2.5M12.5 19.5l-1 2.5M17 19.5l-1 2.5" stroke="#5ac8fa" stroke-width="2" stroke-linecap="round"/></svg>';
  var IC_SNOW = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#a6e3ff" stroke-width="2" stroke-linecap="round"><path d="M12 3v18M3 12h18M5.6 5.6l12.8 12.8M18.4 5.6L5.6 18.4"/></svg>';

  function condIcon(c) {
    if (!c) return IC_CLOUD;
    if (c === 'sunny' || c === 'clear-night') return IC_SUN;
    if (c.indexOf('rain') >= 0 || c === 'pouring' || c === 'lightning') return IC_RAIN;
    if (c.indexOf('snow') >= 0 || c === 'hail') return IC_SNOW;
    return IC_CLOUD;
  }

  function themeClass(c) {
    var hr = new Date().getHours();
    var isDay = (hr >= 6 && hr < 19);
    if (c === 'rainy' || c === 'pouring' || c === 'lightning-rainy' || c === 'lightning') return 'rainy';
    if (c === 'cloudy' || c === 'fog' || c === 'partlycloudy') return 'cloudy';
    if (c === 'sunny' && isDay) return 'clear-day';
    return '';
  }

  var CFG = window.AW_CONFIG || {};
  function getWeatherEntity() {
    var p1 = CFG.weatherEntity || 'weather.home';
    var p2 = CFG.weatherFallback || 'weather.forecast_home';
    if (AW.S[p1]) return p1;
    if (AW.S[p2]) return p2;
    return p1;
  }

  function fetchForecastIfNeeded(eid) {
    var now = Date.now();
    if (!AW.connected || !AW.callSvcResp) return;
    if (now - lastFetch < 600000 && forecastCache.length > 0) return;
    lastFetch = now;
    AW.callSvcResp('weather', 'get_forecasts', { entity_id: eid, type: 'daily' }, function (resp) {
      if (resp && resp[eid] && resp[eid].forecast && resp[eid].forecast.length) {
        forecastCache = resp[eid].forecast;
        if (AW.curApp === 'weather') AW.renderWeather();
      }
    });
  }

  function dayLabel(dtStr, idx) {
    if (idx === 0) return '今天';
    if (!dtStr) return '--';
    var d = new Date(dtStr);
    if (isNaN(d.getTime())) return '--';
    return WDAYS[d.getDay()];
  }

  AW.renderWeather = function () {
    var box = document.getElementById('wxContainer');
    if (!box) return;

    var eid = getWeatherEntity();
    var st = AW.S[eid];
    var attrs = (st && st.attributes) ? st.attributes : {};
    var cond = st ? st.state : '';
    var temp = (attrs.temperature !== undefined) ? Math.round(Number(attrs.temperature)) : '--';
    var hum = (attrs.humidity !== undefined) ? (Math.round(Number(attrs.humidity)) + '%') : '--';
    var wind = (attrs.wind_speed !== undefined) ? (Math.round(Number(attrs.wind_speed)) + ' km/h') : '--';
    var pres = (attrs.pressure !== undefined) ? (Math.round(Number(attrs.pressure)) + ' hPa')
             : ((attrs.visibility !== undefined) ? (attrs.visibility + ' km') : '--');
    var presLbl = (attrs.pressure !== undefined) ? '气压' : '能见度';
    var rawLoc = attrs.friendly_name ? String(attrs.friendly_name).replace(/天气|预报/g, '').trim() : '本地';
    var loc = rawLoc ? rawLoc.split(/\s+/)[0] : '本地';
    if (!loc || loc.length > 6) loc = '本地';

    var list = (attrs.forecast && attrs.forecast.length) ? attrs.forecast : forecastCache;
    if (!list || !list.length) fetchForecastIfNeeded(eid);

    var theme = themeClass(cond);
    box.className = 'wx-wrap' + (theme ? (' ' + theme) : '');

    function itemHi(it) {
      if (!it) return null;
      var v = (it.temperature !== undefined) ? it.temperature : it.native_temperature;
      return (v !== undefined && v !== null && !isNaN(Number(v))) ? Number(v) : null;
    }
    function itemLo(it) {
      if (!it) return null;
      var v = (it.templow !== undefined) ? it.templow : it.native_templow;
      return (v !== undefined && v !== null && !isNaN(Number(v))) ? Number(v) : null;
    }

    var hiToday = '--', loToday = '--';
    if (list && list.length > 0) {
      var h0 = itemHi(list[0]), l0 = itemLo(list[0]);
      if (h0 !== null) hiToday = Math.round(h0);
      if (l0 !== null) loToday = Math.round(l0);
    }

    var fcHtml = '';
    if (list && list.length > 0) {
      var days = list.slice(0, 5);
      var minAll = 99, maxAll = -99;
      for (var i = 0; i < days.length; i++) {
        var hi = itemHi(days[i]);
        var lo = itemLo(days[i]);
        if (lo === null) lo = hi;
        if (lo !== null && lo < minAll) minAll = lo;
        if (hi !== null && hi > maxAll) maxAll = hi;
      }
      var span = (maxAll - minAll) > 0 ? (maxAll - minAll) : 1;

      for (var j = 0; j < days.length; j++) {
        var item = days[j];
        var vHi = itemHi(item);
        var vLo = itemLo(item);
        if (vLo === null) vLo = vHi;
        var dHi = (vHi !== null) ? Math.round(vHi) : '--';
        var dLo = (vLo !== null) ? Math.round(vLo) : '--';
        var leftPct = (vLo !== null) ? Math.round(((vLo - minAll) / span) * 100) : 0;
        var widthPct = (vHi !== null && vLo !== null) ? Math.max(14, Math.round(((vHi - vLo) / span) * 100)) : 40;
        if (leftPct + widthPct > 100) widthPct = 100 - leftPct;

        fcHtml +=
          '<div class="wx-frow">' +
            '<span class="wx-fday">' + dayLabel(item.datetime, j) + '</span>' +
            '<span class="wx-fico">' + condIcon(item.condition) + '</span>' +
            '<span class="wx-flo">' + dLo + '°</span>' +
            '<div class="wx-bar-track"><div class="wx-bar-fill" style="left:' + leftPct + '%;width:' + widthPct + '%"></div></div>' +
            '<span class="wx-fhi">' + dHi + '°</span>' +
          '</div>';
      }
    } else {
      fcHtml = '<div class="wx-empty">正在获取未来天气预报…</div>';
    }

    box.innerHTML =
      '<div class="wx-hero">' +
        '<div class="wx-loc">' + loc + '</div>' +
        '<div class="wx-temp">' + temp + '°</div>' +
        '<div class="wx-cond">' + (COND_MAP[cond] || cond || '--') + '</div>' +
        '<div class="wx-hl">最高 ' + hiToday + '° · 最低 ' + loToday + '°</div>' +
      '</div>' +
      '<div class="wx-metrics">' +
        '<div class="wx-mcard"><span class="wx-mlbl">湿度</span><span class="wx-mval">' + hum + '</span></div>' +
        '<div class="wx-mcard"><span class="wx-mlbl">风速</span><span class="wx-mval">' + wind + '</span></div>' +
        '<div class="wx-mcard"><span class="wx-mlbl">' + presLbl + '</span><span class="wx-mval">' + pres + '</span></div>' +
      '</div>' +
      '<div class="wx-fcard">' + fcHtml + '</div>';
  };
})(window.AW);
