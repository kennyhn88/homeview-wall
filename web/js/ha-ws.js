/* Home Assistant WebSocket & Control API (ES5 / WebView 74 compatible) */
window.AW = window.AW || {};

(function (AW) {
  AW.S = {};
  AW.connected = false;
  var ws = null;
  var msgId = 1;
  var reconnectTimer = null;
  var listeners = [];
  var respCbs = {};

  /* ---- Watch list: only entities used by the UI trigger re-renders ---- */
  AW.WATCH = {};
  AW.watch = function (ids) {
    for (var i = 0; i < ids.length; i++) {
      if (ids[i]) AW.WATCH[ids[i]] = 1;
    }
  };

  AW.onStateChange = function (fn) {
    listeners.push(fn);
  };

  /* ---- Throttled notify: coalesce bursts into one render per 200ms ---- */
  var notifyTimer = null;
  function flushNotify() {
    notifyTimer = null;
    for (var i = 0; i < listeners.length; i++) {
      try { listeners[i](); } catch (e) {}
    }
  }
  function notify() {
    if (notifyTimer) return;
    notifyTimer = setTimeout(flushNotify, 200);
  }
  function notifyNow() {
    if (notifyTimer) { clearTimeout(notifyTimer); notifyTimer = null; }
    flushNotify();
  }
  AW.notifyNow = notifyNow;

  /* ---- Optimistic UI: patch local state instantly, revert if HA never confirms ---- */
  function cloneState(st) {
    var attrs = {};
    if (st && st.attributes) {
      for (var k in st.attributes) {
        if (st.attributes.hasOwnProperty(k)) attrs[k] = st.attributes[k];
      }
    }
    return { entity_id: st ? st.entity_id : '', state: st ? st.state : 'off', attributes: attrs };
  }

  AW.patch = function (eid, newState, attrPatch) {
    var orig = AW.S[eid];
    var next = cloneState(orig);
    next.entity_id = eid;
    next._optimistic = true;
    if (newState !== null && newState !== undefined) next.state = newState;
    if (attrPatch) {
      for (var k in attrPatch) {
        if (attrPatch.hasOwnProperty(k)) next.attributes[k] = attrPatch[k];
      }
    }
    AW.S[eid] = next;
    notifyNow();
    setTimeout(function () {
      if (AW.S[eid] === next && orig) {
        AW.S[eid] = orig;
        notify();
      }
    }, 6000);
  };

  AW.isOn = function (eid) {
    var st = AW.S[eid];
    return !!(st && st.state === 'on');
  };

  AW.isClimateOn = function (eid) {
    var st = AW.S[eid];
    return !!(st && st.state && st.state !== 'off' && st.state !== 'unavailable' && st.state !== 'unknown');
  };

  AW.getAttr = function (eid, key, fallback) {
    var st = AW.S[eid];
    if (st && st.attributes && st.attributes[key] !== undefined && st.attributes[key] !== null) {
      return st.attributes[key];
    }
    return fallback;
  };

  AW.callSvc = function (domain, service, data) {
    if (!ws || ws.readyState !== 1) {
      if (AW.flashOffline) AW.flashOffline();
      return false;
    }
    ws.send(JSON.stringify({
      id: msgId++,
      type: 'call_service',
      domain: domain,
      service: service,
      service_data: data || {}
    }));
    return true;
  };

  AW.callSvcResp = function (domain, service, data, cb) {
    if (!ws || ws.readyState !== 1) return false;
    var id = msgId++;
    respCbs[id] = cb;
    ws.send(JSON.stringify({
      id: id,
      type: 'call_service',
      domain: domain,
      service: service,
      service_data: data || {},
      return_response: true
    }));
    return true;
  };

  AW.toggleEntity = function (eid) {
    var domain = eid.split('.')[0];
    if (AW.callSvc(domain, 'toggle', { entity_id: eid })) {
      AW.patch(eid, AW.isOn(eid) ? 'off' : 'on');
    }
  };

  AW.coverAct = function (eid, action) {
    AW.callSvc('cover', action, { entity_id: eid });
  };

  AW.toggleAC = function (eid, defaultMode) {
    var target = AW.isClimateOn(eid) ? 'off' : (defaultMode || 'cool');
    if (AW.callSvc('climate', 'set_hvac_mode', { entity_id: eid, hvac_mode: target })) {
      AW.patch(eid, target);
    }
  };

  AW.setACMode = function (eid, mode) {
    if (AW.callSvc('climate', 'set_hvac_mode', { entity_id: eid, hvac_mode: mode })) {
      AW.patch(eid, mode);
    }
  };

  AW.setTemp = function (eid, temp) {
    if (AW.callSvc('climate', 'set_temperature', { entity_id: eid, temperature: temp })) {
      AW.patch(eid, null, { temperature: temp });
    }
  };

  /* Rapid +/- taps: update UI instantly, send only the final value after 400ms */
  var tempTimers = {};
  AW.stepTemp = function (eid, delta, minT, maxT) {
    var cur = Number(AW.getAttr(eid, 'temperature', 24));
    if (isNaN(cur)) cur = 24;
    var next = cur + delta;
    if (next < minT) next = minT;
    if (next > maxT) next = maxT;
    AW.patch(eid, null, { temperature: next });
    if (tempTimers[eid]) clearTimeout(tempTimers[eid]);
    tempTimers[eid] = setTimeout(function () {
      tempTimers[eid] = null;
      AW.callSvc('climate', 'set_temperature', { entity_id: eid, temperature: next });
    }, 400);
  };

  function getTokens() {
    try {
      var raw = localStorage.getItem('hassTokens');
      if (!raw) return null;
      return JSON.parse(raw);
    } catch (e) {
      return null;
    }
  }

  function refreshToken(tokens, cb) {
    if (!tokens || !tokens.refresh_token || !tokens.clientId) {
      cb(null);
      return;
    }
    var xhr = new XMLHttpRequest();
    xhr.open('POST', '/auth/token', true);
    xhr.setRequestHeader('Content-Type', 'application/x-www-form-urlencoded');
    xhr.onreadystatechange = function () {
      if (xhr.readyState !== 4) return;
      if (xhr.status === 200) {
        try {
          var res = JSON.parse(xhr.responseText);
          tokens.access_token = res.access_token;
          tokens.expires = Date.now() + (res.expires_in || 1800) * 1000;
          localStorage.setItem('hassTokens', JSON.stringify(tokens));
          cb(tokens.access_token);
          return;
        } catch (e) {}
      }
      cb(null);
    };
    var body = 'grant_type=refresh_token&refresh_token=' + encodeURIComponent(tokens.refresh_token) +
               '&client_id=' + encodeURIComponent(tokens.clientId);
    xhr.send(body);
  }

  function showAuth(show) {
    var el = document.getElementById('authBox');
    if (!el) return;
    if (show) el.className = 'auth-box show';
    else el.className = 'auth-box';
  }

  function scheduleReconnect() {
    if (reconnectTimer) clearTimeout(reconnectTimer);
    reconnectTimer = setTimeout(function () {
      AW.connect();
    }, 3000);
  }

  AW.connect = function () {
    /* Bundled APK: HA address + long-lived token injected as window.AW_HA
       (ha-settings.js from the built-in server); in HA www, hassTokens login. */
    var ha = window.AW_HA || {};
    var tokens = getTokens();
    if (!ha.token && (!tokens || !tokens.access_token)) {
      showAuth(true);
      return;
    }
    showAuth(false);

    var proto = location.protocol === 'https:' ? 'wss://' : 'ws://';
    var wsHost = location.host;
    if (ha.url) {
      proto = ha.url.indexOf('https://') === 0 ? 'wss://' : 'ws://';
      wsHost = ha.url.replace(/^https?:\/\//, '').replace(/\/$/, '');
    }
    try {
      if (ws) { ws.onclose = null; ws.close(); }
    } catch (e) {}

    ws = new WebSocket(proto + wsHost + '/api/websocket');
    var fetchId = 0;

    ws.onmessage = function (ev) {
      var m;
      try { m = JSON.parse(ev.data); } catch (e) { return; }

      if (m.type === 'auth_required') {
        if (ha.token) {
          ws.send(JSON.stringify({ type: 'auth', access_token: ha.token }));
          return;
        }
        var t = getTokens();
        if (t && t.expires && Date.now() > t.expires - 60000) {
          refreshToken(t, function (newTok) {
            if (newTok) {
              ws.send(JSON.stringify({ type: 'auth', access_token: newTok }));
            } else {
              ws.send(JSON.stringify({ type: 'auth', access_token: t.access_token }));
            }
          });
        } else {
          ws.send(JSON.stringify({ type: 'auth', access_token: t ? t.access_token : '' }));
        }
      } else if (m.type === 'auth_invalid') {
        if (ha.token) { showAuth(true); return; }
        var t2 = getTokens();
        refreshToken(t2, function (newTok) {
          if (newTok) {
            AW.connect();
          } else {
            showAuth(true);
          }
        });
      } else if (m.type === 'auth_ok') {
        AW.connected = true;
        fetchId = msgId++;
        ws.send(JSON.stringify({ id: fetchId, type: 'get_states' }));
        ws.send(JSON.stringify({ id: msgId++, type: 'subscribe_events', event_type: 'state_changed' }));
        notify();
      } else if (m.type === 'result' && m.id === fetchId && m.success && m.result) {
        AW.S = {};
        for (var i = 0; i < m.result.length; i++) {
          var item = m.result[i];
          AW.S[item.entity_id] = item;
        }
        notify();
      } else if (m.type === 'result' && respCbs[m.id]) {
        var cb = respCbs[m.id];
        delete respCbs[m.id];
        if (m.success && m.result) {
          try { cb(m.result.response || m.result); } catch (e) {}
        }
      } else if (m.type === 'event' && m.event && m.event.data && m.event.data.new_state) {
        var ns = m.event.data.new_state;
        AW.S[ns.entity_id] = ns;
        if (AW.WATCH[ns.entity_id]) notify();
      }
    };

    ws.onclose = function () {
      AW.connected = false;
      notify();
      scheduleReconnect();
    };

    ws.onerror = function () {
      try { ws.close(); } catch (e) {}
    };
  };
})(window.AW);
