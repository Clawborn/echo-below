# 地心回响 · Echo Below

[![地心回响 · Echo Below](qa/wide.jpg)](https://clawborn.github.io/echo-below/)

**[立即在线游玩 · Play Echo Below](https://clawborn.github.io/echo-below/)**

地下 6,371 公里，谁在敲门？驾驶「萤火号」穿过四片地下海，寻找这段声音的源头。每片海域都藏着一枚记忆螺，收集它们会改变结局。

## 开始潜航

下载 [地心回响.html](https://github.com/Clawborn/echo-below/raw/refs/heads/main/dist/%E5%9C%B0%E5%BF%83%E5%9B%9E%E5%93%8D.html)，用浏览器打开。图像、程序和合成音乐都在这个文件里，离线可玩。建议戴上耳机。

![晶蓝裂谷的星图鲸与共鸣石](qa/start.jpg)

| 动作 | 电脑 | 触屏 |
| --- | --- | --- |
| 移动 | WASD、方向键，或按住鼠标左键指引方向 | 拖动左侧摇杆 |
| 声呐 | 空格或右键 | 声呐按钮 |
| 冲刺 | Shift | 冲刺按钮 |
| 航线图 | M | 右上角折叠地图 |
| 暂停 | Esc | 右上角暂停 |
| 航海日志 | 收集记忆后按 J | 暂停菜单或标题页海螺图标 |

靠近金色星盘，等它外面浮现一圈亮线，再发出声呐。唤醒本层所有共鸣石后，驶入金色圆门。蓝晶修复船体并恢复冲刺。红色海胆怕声呐，金纹岩石可以用冲刺钻破。第三层起注意洋流与间歇喷发的热浪。到地心后，留意蓝环、金环和低沉的心跳。

同一趟航程里，四枚紫色记忆螺能改变结局。航海日志可以跨周目回放已经发现的声音。救援会把你送回本层入口，保留收集和激活进度。

浏览器允许本地存储时会自动存档。进度保存在当前浏览器的本机数据里。用不同浏览器、切换用户、移动文件或使用隐私窗口可能无法读取之前的航程。通关后本次潜航结束，日志保留。

## 地下航程

| 夜光菌林 | 熔火断层 |
| --- | --- |
| ![夜光菌林](qa/pulse1.jpg) | ![熔火断层](qa/pulse3.jpg) |

## 工程

用 Node.js 运行 `node build.mjs` 重新生成 `dist/地心回响.html` 与 `docs/index.html`。GitHub Pages 从 `main` 分支的 `docs/` 发布。构建只依赖 Node 内置模块。

- `src/world.js` 包含世界坐标、关卡与故事，`src/game.js` 处理航行、碰撞、存档和菜单。
- `src/view.js` 和 `src/log.js` 负责镜头、声呐、地心节拍与日志展示。
- `src/craft.js`、`src/fauna.js`、`src/relics.js`、`src/rocks.js` 以 Canvas 绘制潜航器、生物、遗迹与岩层。
- `src/audio.js` 用 Web Audio 即时合成不同深度的配乐、音效与记忆片段。
- 美术原稿、游戏使用的 WebP 和内置 image_gen 生成提示词见 [art/prompts.md](art/prompts.md)。
- `qa/` 下保留 Chromium 截图及 Playwright 脚本。先安装 Playwright 和 Chromium，然后运行 `sh qa/check.sh preview`、`sh qa/check.sh sizes`、`sh qa/check.sh control` 或 `sh qa/check.sh dive`。可通过 PW_PATH 和 BROWSER_PATH 指定 Playwright 模块与浏览器可执行文件。dive 通过按键控制与加速物理时钟验证两种结局，control 用正常时钟测试操作并设置受损场景，触屏为 Chromium 模拟。
