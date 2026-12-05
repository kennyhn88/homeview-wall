# HomeView Wall — Apple-Style Home Assistant Wall Panel

一款面向 **4 寸 480×480 安卓墙面中控屏**（如 MOORE4S_FP、控客、NSPanel Pro、T6E 等）的原生零依赖 **Apple HomeView 风格 Home Assistant 面板**。

纯 **ES5 + 模块化 CSS + 原生 WebSocket** 实现，无 React/Vue 构建链，完美兼容老旧 **Android 10 / WebView 74** 与低内存设备（< 1 GB RAM），开机即用、自带热更新与不断联软息屏。

---

## 实机界面展示（480×480 实拍截屏）

| HomeView 桌面 | StandBy 锁屏（支持左/右滑切图） | 全屋 3D 实景导览 |
| :---: | :---: | :---: |
| <img src="docs/screenshots/01_home.png" width="240"> | <img src="docs/screenshots/02_standby.png" width="240"> | <img src="docs/screenshots/03_home3d.png" width="240"> |

| 单间 3D + 悬浮圆形 Dock | 硬件级发光温控表盘（空调 / 地暖） | 温控 · 新风表盘 |
| :---: | :---: | :---: |
| <img src="docs/screenshots/04_room3d.png" width="240"> | <img src="docs/screenshots/05_climate_heat.png" width="240"> | <img src="docs/screenshots/06_climate_fresh.png" width="240"> |

| 门窗 · 双开拉帘 / 卷帘动效 | 门窗 · 3D 外推平开窗 | 极简中国农历 / 节假日 / 24 节气日历 |
| :---: | :---: | :---: |
| <img src="docs/screenshots/07_covers_curtains.png" width="240"> | <img src="docs/screenshots/08_covers_windows.png" width="240"> | <img src="docs/screenshots/09_calendar.png" width="240"> |

| 苹果风天气页（含 5 日预报） | 苹果风音乐（HA 音箱 + 本机） | iOS 控制中心 & 软息屏常亮时钟 |
| :---: | :---: | :---: |
| <img src="docs/screenshots/10_weather.png" width="240"> | <img src="docs/screenshots/11_music.png" width="240"> | <img src="docs/screenshots/12_control_center.png" width="118"> <img src="docs/screenshots/13_dim_aod.png" width="118"> |

---

## 核心特性

- **零依赖 & 老旧 WebView 友好**：严格 ES5 语法、纯内联 SVG（规避老系统 Emoji 缺字），无需 Node/Webpack 构建。
- **高性能低占用**：实体白名单监听 + 200ms 渲染合并 + 点击乐观更新（即时反馈），971 MB 内存设备依然丝滑。
- **全手势交互**：日历左右滑切月、门窗左右滑切窗帘/窗户、温控左右滑切房间、音乐左右滑切音箱、StandBy 锁屏左右滑切壁纸。
- **全屋 & 单间 3D 联动**：等比锁定画框零漂移，支持房间实时室温、空调/地暖/新风状态点，二级返回（`‹ 全屋` → `‹ 主页`）。
- **不断联软息屏（Always-On）**：无操作 1 分钟进 StandBy，再静置 2 分钟自动将硬件背光降至低亮并切为纯黑极暗时钟，避免安卓真休眠导致 Wi-Fi / HA 断联。
- **免清缓存自动热更新**：修改 `web/version.json` 版本号后，面板自动静默拉取最新版本。

---

## 快速部署

### 1. 部署前端到 Home Assistant
1. 将本仓库的 `web/` 目录全部复制到你的 Home Assistant 配置目录的 `www/wall/` 下。
2. 复制配置模板并修改为你自己的实体 ID：
   ```bash
   cp www/wall/config.example.js www/wall/config.js
   ```
3. 准备个人素材（已加入 `.gitignore`，不会误传）：
   - 全屋 3D 渲染图放到 `www/wall/home_3d_wide.jpg`，各单间 3D 图放到 `www/wall/rooms/<room_key>.jpg`；
   - 相册轮播壁纸放到 `www/wall/photos/` 并登记到 `www/wall/photos/photos.json`；
   - 本地 MP3（可选）放到 `www/wall/music/` 并登记到 `www/wall/music/playlist.json`。
4. 在浏览器打开 `http://<你的HA_IP>:8123/local/wall/index.html`（首次登录一次 HA 后会自动复用 `localStorage.hassTokens` 免密续期）。

### 2. （可选）部署原生安卓全屏 Launcher
`android/` 目录下提供了仅 **80 行代码、编译后约 12 KB** 的纯原生全屏沉浸式 WebView Launcher：
1. 修改 [MainActivity.java](android/src/com/homeview/wall/MainActivity.java) 中的 `TARGET_URL` 为你的 HA 地址。
2. 编译安装 APK 并设为默认桌面 `HOME` Launcher。
3. 建议在路由器中为墙面屏绑定静态内网 IP，并在 HA 中接入 `androidtv` 集成以启用控制中心的亮度/音量滑块与软息屏。

---

## 目录结构

```text
homeview-wall/
├── web/                  # 直接复制到 HA www/wall/
│   ├── index.html        # 主入口 & 自动版本加载器
│   ├── config.example.js # 统一配置文件模板（复制到 config.js 使用）
│   ├── version.json      # 修改版本号即可触发面板自动热更新
│   ├── css/              # 模块化样式（base / home3d / covers / climate / calendar / weather / music / config）
│   ├── js/               # 纯 ES5 模块（ha-ws / app-* / main）
│   ├── photos/           # 相册轮播清单
│   └── music/            # 本机播放列表清单
├── android/              # 12 KB 轻量原生全屏 WebView Launcher 源码
├── docs/screenshots/     # 实机截图
├── LICENSE               # MIT
└── README.md
```

## License

[MIT](LICENSE)
