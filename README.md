# 鸭鸭鸭行动 · 毛绒版

毛绒版独立维护仓库。当前以 Round 10 为基础，包含胜负结算开场、剧情明信片、角色和首领动作、静态画面渲染调度，以及两张支线地图的巡逻点更新。合入时保留了王宫首领防卡、载具连锁爆炸、触屏切枪、枪械专精存档和改装伤害限制。

在 `three-game` 下执行 `npm run typecheck` 和 `npm run build`，生成单文件 `dist/index.html`。合并版包含上述兼容改动，文件哈希会和原始 Round 10 交付包不同。GitHub Pages 独立使用 `gh-pages` 分支，推送 `main` 不会更新线上游戏。

## 本地开发

```powershell
cd three-game
npm ci
npm run dev
```

在支持 WebGL 2 的浏览器打开 [本地开发地址](http://localhost:5174/)。

| 路径 | 内容 |
|---|---|
| [three-game/src](three-game/src) | 3D 游戏、大厅、运行素材、微信入口 |
| [three-game/android](three-game/android) | Capacitor Android 工程 |
| [three-game/minigame](three-game/minigame) | 微信小游戏配置与构建说明 |
| [three-game/server](three-game/server) | TapTap 登录换票服务 |
| [three-game/scripts](three-game/scripts) | 构建预览、地图与载具探针及截图脚本 |
| [隐私政策](docs/release/taptap-privacy/index.html) | 游戏内隐私页的源文件 |

在 `three-game` 下运行 `npm run typecheck` 和 `npm run build`。Windows 本地维护、Web/H5 构建和 Android 签名路径见 [3D 工程说明](three-game/README.md)。

构建产物、依赖目录、截图和本地密钥由 Git 忽略。其他版本及历史验收文件留在原工作树。

## 分仓时的性能验收

导航网格只栅格化碰撞体附近的单元，目标仍在同格时沿用已算好的寻路距离场。水面烘焙跳过干地区域并复用深度着色计算。大厅跳过未显示的小地图准备，实机只缓存仍使用原墙段和门洞规则的窗户候选。

本机 Chrome 在缓存关闭时交错测量两个生产包，各取 8 次样本的中位数，首个 3D 帧从 2.46 秒到 2.14 秒。十张地图的两个分辨率共 20 对截图逐像素一致。十图加训练场的 316 次寻路距离场对照一致，覆盖初始和部分碰撞体失效两种状态。
