/* 音乐 Module: Apple Music Controller (HA Speakers + Local Panel HTML5 Audio, ES5) */
window.AW = window.AW || {};

(function (AW) {
  var CFG = window.AW_CONFIG || {};
  var PLAYERS = (CFG.musicPlayers && CFG.musicPlayers.length) ? CFG.musicPlayers : [{ id: 'local', name: '本机', local: true }];

  AW.muIdx = 0;

  /* Local HTML5 audio player state */
  var audioEl = null;
  var localTracks = [];
  var localIdx = 0;
  var localPlaying = false;
  var localVol = 0.6;
  var localLoaded = false;

  var IC_NOTE = '<svg width="64" height="64" viewBox="0 0 24 24" fill="rgba(255,255,255,0.92)"><path d="M12 3v10.55A4 4 0 1 0 14 17V7h4V3h-6z"/></svg>';
  var IC_PREV = '<svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor"><path d="M6 6h2v12H6zm3.5 6l8.5 6V6z"/></svg>';
  var IC_NEXT = '<svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor"><path d="M6 18l8.5-6L6 6v12zM16 6v12h2V6h-2z"/></svg>';
  var IC_PLAY = '<svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor" style="margin-left:3px"><path d="M8 5v14l11-7z"/></svg>';
  var IC_PAUSE = '<svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="5" width="4" height="14" rx="1.2"/><rect x="14" y="5" width="4" height="14" rx="1.2"/></svg>';
  var IC_VLOW = '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M5 9v6h4l5 5V4L9 9H5z"/></svg>';
  var IC_VHI = '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z"/></svg>';

  function ensureAudio() {
    if (audioEl) return audioEl;
    audioEl = new Audio();
    audioEl.volume = localVol;
    audioEl.addEventListener('ended', function () {
      if (localTracks.length > 0) {
        localIdx = (localIdx + 1) % localTracks.length;
        playLocalTrack(true);
      }
    });
    audioEl.addEventListener('play', function () { localPlaying = true; if (AW.curApp === 'music') AW.renderMusic(); });
    audioEl.addEventListener('pause', function () { localPlaying = false; if (AW.curApp === 'music') AW.renderMusic(); });
    return audioEl;
  }

  function loadLocalPlaylist() {
    if (localLoaded) return;
    localLoaded = true;
    var x = new XMLHttpRequest();
    x.open('GET', '/local/wall/music/playlist.json?t=' + Date.now(), true);
    x.onreadystatechange = function () {
      if (x.readyState !== 4 || x.status !== 200) return;
      try {
        var arr = JSON.parse(x.responseText);
        if (arr && arr.length) {
          localTracks = arr;
          if (AW.curApp === 'music') AW.renderMusic();
        }
      } catch (e) {}
    };
    x.send(null);
  }

  function playLocalTrack(autoPlay) {
    if (!localTracks.length) return;
    var a = ensureAudio();
    var t = localTracks[localIdx];
    var src = (typeof t === 'string') ? t : t.url;
    if (a.getAttribute('data-src') !== src) {
      a.setAttribute('data-src', src);
      a.src = src;
    }
    if (autoPlay) {
      try { a.play(); } catch (e) {}
    }
    if (AW.curApp === 'music') AW.renderMusic();
  }

  AW.setMuIdx = function (idx) {
    AW.muIdx = idx;
    if (PLAYERS[idx] && PLAYERS[idx].local) loadLocalPlaylist();
    AW.renderMusic();
  };

  AW.stepMusicPlayer = function (delta) {
    var next = AW.muIdx + delta;
    if (next < 0) next = 0;
    if (next >= PLAYERS.length) next = PLAYERS.length - 1;
    if (next !== AW.muIdx) AW.setMuIdx(next);
  };

  AW.muAct = function (action) {
    var cur = PLAYERS[AW.muIdx];
    if (!cur) return;
    if (cur.local) {
      if (!localTracks.length) return;
      var a = ensureAudio();
      if (action === 'play_pause') {
        if (localPlaying) a.pause();
        else playLocalTrack(true);
      } else if (action === 'prev') {
        localIdx = (localIdx - 1 + localTracks.length) % localTracks.length;
        playLocalTrack(true);
      } else if (action === 'next') {
        localIdx = (localIdx + 1) % localTracks.length;
        playLocalTrack(true);
      }
      return;
    }
    if (action === 'play_pause') {
      var st = AW.S[cur.id];
      var isPl = !!(st && st.state === 'playing');
      if (AW.callSvc('media_player', 'media_play_pause', { entity_id: cur.id })) {
        AW.patch(cur.id, isPl ? 'paused' : 'playing');
      }
    } else if (action === 'prev') {
      AW.callSvc('media_player', 'media_previous_track', { entity_id: cur.id });
    } else if (action === 'next') {
      AW.callSvc('media_player', 'media_next_track', { entity_id: cur.id });
    }
  };

  AW.muSetVol = function (ev) {
    var track = document.getElementById('muVolTrack');
    if (!track || !ev) return;
    var r = track.getBoundingClientRect();
    var clientX = (ev.touches && ev.touches.length) ? ev.touches[0].clientX : ev.clientX;
    var pct = (clientX - r.left) / r.width;
    if (pct < 0) pct = 0;
    if (pct > 1) pct = 1;
    var cur = PLAYERS[AW.muIdx];
    if (!cur) return;
    if (cur.local) {
      localVol = pct;
      ensureAudio().volume = pct;
      AW.renderMusic();
      return;
    }
    var rounded = Math.round(pct * 20) / 20;
    if (AW.callSvc('media_player', 'volume_set', { entity_id: cur.id, volume_level: rounded })) {
      AW.patch(cur.id, null, { volume_level: rounded });
    }
  };

  AW.renderMusic = function () {
    var box = document.getElementById('muContainer');
    if (!box) return;

    var cur = PLAYERS[AW.muIdx] || PLAYERS[0];
    var pillsHtml = '';
    for (var i = 0; i < PLAYERS.length; i++) {
      pillsHtml += '<div class="mu-pill' + (i === AW.muIdx ? ' active' : '') + '" onclick="AW.setMuIdx(' + i + ')">' + PLAYERS[i].name + '</div>';
    }

    var isPlaying = false;
    var title = '未在播放';
    var artist = cur.name;
    var pic = '';
    var vol = 0.5;

    if (cur.local) {
      isPlaying = localPlaying;
      vol = localVol;
      if (localTracks.length > 0) {
        var t = localTracks[localIdx];
        title = (typeof t === 'string') ? t.split('/').pop().replace(/\.[^.]+$/, '') : (t.title || '本地音乐');
        artist = (typeof t === 'object' && t.artist) ? t.artist : ('本机 · ' + (localIdx + 1) + '/' + localTracks.length);
      } else {
        title = '本地曲库为空';
        artist = '将 MP3 放入 www/wall/music/';
      }
    } else {
      var st = AW.S[cur.id];
      isPlaying = !!(st && st.state === 'playing');
      var mt = AW.getAttr(cur.id, 'media_title', '');
      var ma = AW.getAttr(cur.id, 'media_artist', '') || AW.getAttr(cur.id, 'app_name', '');
      title = mt ? String(mt) : (isPlaying ? '正在播放' : '未在播放');
      artist = ma ? String(ma) : cur.name;
      pic = AW.getAttr(cur.id, 'entity_picture', '') || '';
      var vl = AW.getAttr(cur.id, 'volume_level', null);
      if (vl !== null && !isNaN(Number(vl))) vol = Number(vl);
    }

    var artInner = pic ? ('<img src="' + pic + '" alt="">') : IC_NOTE;
    var volPct = Math.round(vol * 100);

    box.innerHTML =
      '<div class="mu-top-row"><div class="mu-pills">' + pillsHtml + '</div></div>' +
      '<div class="mu-stage">' +
        '<div class="mu-art' + (isPlaying ? ' playing' : '') + '">' + artInner + '</div>' +
        '<div class="mu-title">' + title + '</div>' +
        '<div class="mu-artist">' + artist + '</div>' +
      '</div>' +
      '<div class="mu-controls">' +
        '<div class="mu-btn" onclick="AW.muAct(\'prev\')">' + IC_PREV + '</div>' +
        '<div class="mu-play" onclick="AW.muAct(\'play_pause\')">' + (isPlaying ? IC_PAUSE : IC_PLAY) + '</div>' +
        '<div class="mu-btn" onclick="AW.muAct(\'next\')">' + IC_NEXT + '</div>' +
      '</div>' +
      '<div class="mu-vol-row">' +
        '<div class="mu-vol-ico">' + IC_VLOW + '</div>' +
        '<div class="mu-vol-track" id="muVolTrack" onclick="AW.muSetVol(event)">' +
          '<div class="mu-vol-bg"><div class="mu-vol-fill" style="width:' + volPct + '%"></div></div>' +
        '</div>' +
        '<div class="mu-vol-ico">' + IC_VHI + '</div>' +
      '</div>';
  };

  var watchIds = [];
  for (var w = 0; w < PLAYERS.length; w++) {
    if (!PLAYERS[w].local) watchIds.push(PLAYERS[w].id);
  }
  AW.watch(watchIds);
})(window.AW);
