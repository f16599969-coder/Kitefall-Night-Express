# 纸鸢夜航　Kitefall

白狐带着一封急信从南门出发。先穿过屋顶，借青焰连续冲刺，再赶在瓦片碎开前踏上浮台。每程三枚印章，最后一站要在两道长空隙间找到落脚点。

**离线直接玩**　用桌面 Edge 或 Chrome 打开 [Kitefall.html](Kitefall.html)，点击「开始投递」。八程，24 星。选关页里的每段示范也能半速播放。示范只发送按键，不写入成绩。无需登录、网络或开发工具。

![纸鸢夜航开始画面](preview/01_invitation.png)

## 操作

| 动作 | 键盘 | 触屏 |
|---|---|---|
| 助跑 | ← → 或 A D | 按住左侧方向 |
| 跳跃 | 空格、↑ 或 Z，长按高跳，点按短跳 | 右侧跳跃 |
| 空中冲刺 | X 或 Shift，落地或碰到青焰后再用 | 右侧冲刺 |
| 暂停与重试 | P 或 Esc，R 重来 | 右上角暂停菜单 |
| 静音 | M | 扬声器 |
| 下一关 | Enter | 结算页「下一程」 |

第一关不要在边缘等候。按住右方向助跑，接近第一座屋顶的边缘时长按跳跃，看到落脚点再松开。第二关需在碰到刺之前起跳。第三关起，遇到过宽的缺口，在跃到最高点前后冲刺。第六关穿过青焰后要松开再按一次冲刺。末段可先看「选关 → 最后一封 → 看示范」。

收齐关卡内三枚印章、抵达亮灯驿门算过关。无伤多得一星，限时内无伤再得一星。红旗只在之前的印章齐全时点亮。失败保留本局已得印章。重来清空本程临时进度。关卡纪录存在当前浏览器本地，私密环境或文件路径变化可能影响记录，换设备不会自动同步。

## 发题和审阅

- 原始题面见 [docs/brief.md](docs/brief.md)。作为独立开发题发放时，只需这份题面、[起始说明](start/README.md)、start、vendor、tools/build.cjs、package.json、package-lock.json 和可选的 [Workshop.html](Workshop.html)。起始页只显示几何、按键掩码和时钟，不含通关逻辑。
- [参考解](solution/app.mjs) 采用 Cocos2d-JS v3.17 的浏览器实现 Cocos2d-html5。cc.game、cc.Scene、cc.Layer、cc.Node、调度器与 Canvas 渲染命令组织四层实时画面。关卡逻辑与渲染解耦。游戏可在无开发环境的桌面浏览器运行。工程不依赖 Cocos Creator 编辑器。
- [运行与复现](docs/run.md) 包含构建、引擎再取和测试。交付目录不含 node_modules。检验代码不会请求用户账户，也不会触碰常用浏览器资料。
- [逐项验收与评分](docs/acceptance.md) 对应 R1–R8。另附 [过程和反馈记录](docs/process.md)、[来源与权利](docs/rights.md)。
- 可先看 [第八程](preview/02_eighth.png)、[竖屏](preview/03_portrait.png)、[横屏触控](preview/04_touch.png)、[起始工程](preview/05_starter.png) 和 [通关](preview/06_finish.png)。

项目版本 1.0.0，制作标识 XiaomanMotionAI。此包是一个专家级 Cocos 平台跳跃开发题及对应参考解，包含 AI 辅助开发内容。
