# 发题用起点

保留本目录、vendor、tools/build.cjs、package.json 和 package-lock.json。题面在 [docs/brief.md](../docs/brief.md)。在上级目录用 npm ci --ignore-scripts 装入固定工具，再执行 node tools/build.cjs --start。也可以直接打开 [Workshop.html](../Workshop.html) 检查输入。它有 Cocos 场景、四个绘制节点、几何平台和键盘掩码显示，方块没有接入移动算法。

[charts.mjs](charts.mjs) 是八份原始数据。每项分别为名称、英文提示、操作提示、限时秒数、平台规格。每段平台元组依次为前方空隙、宽度、表面高度、标记串、移动半径和运动周期。空隙指从左侧前一段平台的右端到此平台的左端。坐标原点在左上角。标记 S 为印章、C 为途中存档旗、H/V 为平移及上下摆动、B 为破碎台、A 为尖刺、K 为前一空隙里的补给、W 为前一空隙里的飞轮。

[engine.mjs](engine.mjs) 提供 stage({advance,draw})。advance(dt) 接收秒，draw(layer,ctx) 接收 0–3 层和统一为 1088×612 逻辑像素的绘图环境。起点的 [app.mjs](app.mjs) 展示按键采集和固定时步。补完 [model.mjs](model.mjs) 中的状态与规则，再实现镜头、表现和界面。输入掩码为左 1、右 2、跳 4、冲刺 8，可做按位或。测试时将事件转化为掩码序列，每 1/120 秒推进一步。
