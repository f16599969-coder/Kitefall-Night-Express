# 复现环境

参考环境为 Windows x64、Node.js 26.15.0、npm 11.21.3、esbuild 0.28.2、playwright-core 1.62.1、系统 Edge。引擎是 Cocos2d-JS v3.17。引擎内容已经随包，许可证在 vendor。两个 HTML 各自包含运行依赖，单独复制到空目录后可直接离线打开，无网络接口、服务器、字体下载或密钥。浏览器内系统字体随机器可能略有不同。手机以有多点触控的浏览器为目标，一些系统的文件预览器不能运行脚本。

## 无需 npm 的逻辑验收

在项目根目录操作。以下两项只需 Node.js。

~~~sh
node --test --test-reporter=spec test/rules.test.mjs
node tools/replay.mjs
~~~

第二项重放八条输入记录，逐步核对计时、接触过的台面、印章、存档点、重生次数、终点和成绩。独立几何判定编写在 tools/replay.mjs 内，分别用整数乘积和区间边交点检查移动表面、线段与盒。可读取 [已存报告](../evidence/replay.txt)。

## 从工作副本重建

~~~sh
npm ci --ignore-scripts --no-audit --no-fund
node tools/build.cjs --start
node tools/build.cjs
node tools/browser.cjs
~~~

第一次安装工具需要可用的 npm registry 或缓存。复验使用 npm ci --offline --ignore-scripts --no-audit --no-fund 以及已缓存的包。已在空的新目录复制题目、库、解、测试、工具和锁文件，移除 NODE_PATH 后离线安装并重建。两份 HTML 均与原件同散列。可执行 node tools/routes.mjs 重做路线搜索，这一步会写回 solution/routes.json，完成后重新构建。录制输入与游戏中示范同源。

浏览器检查需要系统中已装 Edge，或设置 KITE_BROWSER=chrome 选择已装 Chrome。Playwright 使用临时独立上下文、文件 URL、断网模式、禁止服务工作线程。设置 KITE_CAPTURE 为新目录可另存界面和 sessions.json。支持 node tools/browser.cjs keyboard、touch、desktop 或 workshop 分项重跑。桌面虚拟时钟场景通过浏览器键盘事件移动，用界面数据观察当前帧，游戏逻辑始终由 Cocos 调度。按键时间被浏览器帧边界取整，可能与精确的逻辑回放差一两步。触屏采用 Edge 模拟多点触控，未上实体手机。

## 可选的引擎复核

官方仓库提交 c0324ad511b7e327a597d9a0d27e5a7d9f4fbc07。将其取到本项目外部后，可在副本中执行 node tools/vendor.cjs 路径。该工具从指定提交读取原始文件，不执行仓库脚本。对照 [来源清单](../vendor/source.json) 中逐个文件和合集的 SHA-256。读取模块顺序为 CCBoot.js 加 core 和 actions，略去未使用的 Base64Images.js。实际启动只使用内建画布，不调用品牌载入图。请保留脚本中的许可头和两个许可证文本。
