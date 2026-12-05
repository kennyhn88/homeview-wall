/*
 * HomeView Wall Configuration
 * Copy this file to config.js and fill in your Home Assistant entity IDs.
 */
window.AW_CONFIG = {
  /* Top-left greeting title on the HomeView desktop */
  homeName: 'MY HOME',

  /* Weather entity for StandBy lock screen & Weather app */
  weatherEntity: 'weather.home',
  weatherFallback: 'weather.forecast_home',

  /* Primary indoor temperature entity shown on HomeView Photo widget & StandBy */
  indoorTempEntity: 'climate.living_room_ac',

  /* Optional: AndroidTV ADB entity in HA for Control Center brightness/volume/dim */
  panelAdbEntity: 'media_player.wall_panel_adb',
  panelSystemSettingsScript: 'script.panel_system_settings',
  allLightsOffScript: 'script.all_lights_off',

  /* Idle timers (milliseconds) */
  standbyIdleMs: 60000,      /* 1 min idle -> StandBy photo clock */
  dimAfterStandbyMs: 120000, /* +2 min idle -> Soft dimmed Always-On clock (no disconnect) */
  dimBrightness: 12,         /* 1..255 hardware backlight level during soft dim */
  photoRotateMs: 1800000,    /* 30 min auto photo rotation */

  /* Whole-home 3D floorplan image (16:9 recommended) & per-room definitions */
  floorplanImage: '/local/wall/home_3d_wide.jpg',
  rooms: [
    {
      key: 'living', name: '客厅', x: 58, y: 60,
      img: '/local/wall/rooms/living.jpg',
      ac: 'climate.living_room_ac',
      fh: 'climate.living_room_floor_heating',
      fresh: 'fan.living_room_fresh_air',
      cover: 'cover.living_room_curtain',
      lights: [
        { id: 'light.living_room_main', lbl: '主灯', x: 50, y: 40 },
        { id: 'switch.living_room_ambient', lbl: '氛围', x: 50, y: 64 }
      ]
    },
    {
      key: 'master', name: '主卧', x: 82, y: 62,
      img: '/local/wall/rooms/master.jpg',
      ac: 'climate.master_bedroom_ac',
      fh: 'climate.master_bedroom_floor_heating',
      fresh: 'fan.master_bedroom_fresh_air',
      lights: [
        { id: 'light.master_bedroom_main', lbl: '主灯', x: 52, y: 50 }
      ]
    },
    {
      key: 'study', name: '书房', x: 46, y: 22,
      img: '/local/wall/rooms/study.jpg',
      ac: 'climate.study_ac',
      fh: 'climate.study_floor_heating',
      fresh: 'fan.study_fresh_air',
      cover: 'cover.study_blind',
      win: 'cover.study_window',
      lights: [
        { id: 'light.study_main', lbl: '书房灯', x: 50, y: 48 }
      ]
    }
  ],

  /* Curtains ('drape' = split curtain, 'roller' = roller blind) */
  curtains: [
    { id: 'cover.living_room_curtain', name: '客厅开合帘', kind: 'drape' },
    { id: 'cover.study_blind', name: '书房卷帘', kind: 'roller' }
  ],

  /* Outward casement window openers */
  windows: [
    { id: 'cover.study_window', name: '书房外推窗' }
  ],

  /* Climate lists: AC, Floor Heating, Fresh Air */
  acList: [
    { id: 'climate.living_room_ac', name: '客厅', fresh: 'fan.living_room_fresh_air' },
    { id: 'climate.master_bedroom_ac', name: '主卧', fresh: 'fan.master_bedroom_fresh_air' },
    { id: 'climate.study_ac', name: '书房', fresh: 'fan.study_fresh_air' }
  ],
  floorHeatingList: [
    { id: 'climate.living_room_floor_heating', name: '客厅' },
    { id: 'climate.master_bedroom_floor_heating', name: '主卧' },
    { id: 'climate.study_floor_heating', name: '书房' }
  ],
  freshAirList: [
    { id: 'fan.living_room_fresh_air', name: '客厅', tempId: 'climate.living_room_ac' },
    { id: 'fan.master_bedroom_fresh_air', name: '主卧', tempId: 'climate.master_bedroom_ac' },
    { id: 'fan.study_fresh_air', name: '书房', tempId: 'climate.study_ac' }
  ],

  /* Music speakers (HA media_player entities + built-in local HTML5 speaker) */
  musicPlayers: [
    { id: 'media_player.living_room_speaker', name: '客厅音箱', local: false },
    { id: 'media_player.bedroom_speaker', name: '卧室音箱', local: false },
    { id: 'local', name: '本机', local: true }
  ]
};
