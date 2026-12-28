# 资产来源与授权范围

项目 Kitefall 1.0.0，制作标识 XiaomanMotionAI。专为本开发题创建，采用 AI 辅助设计、编程和验收。人物、名称和关卡皆为虚构。不含真实客户经营信息、个人账号、线上服务密钥、第三方商业图片、现成歌曲、人物肖像或购买素材。没有要求第三方创作者提供本题插画、配音或程序。

| 内容 | 来源 | 使用与许可 |
|---|---|---|
| 原始需求、关卡和数值 | docs/brief.md、start/charts.mjs | 本题编制 |
| 两份项目的桥接和交互代码 | start 与 solution 内的自编模块、样式和 HTML | 本题编写，通用构建和测试方法沿用制作方自有工具 |
| 白狐、纸鸢、驿站、山景、印章、危险与动效 | solution/paint.mjs、app.mjs 及内联图标 | 矢量路径和参数绘制，未加载外部图像 |
| 声效 | solution/effects.mjs | Web Audio 即时合成短效果，无采样、语音和音乐 |
| 过关示范、测试、截图 | tools、test、solution/routes.json、preview、evidence | 由本项目搜索、回放与离线浏览器运行产生 |
| 文本字形 | 浏览器系统字体栈 | 未分发字体文件 |
| Cocos2d-JS v3.17 Web | [cocos2d/cocos2d-html5 固定提交](https://github.com/cocos2d/cocos2d-html5/tree/c0324ad511b7e327a597d9a0d27e5a7d9f4fbc07) | MIT。77 个源文件保留原头部。详见 [文件表](../vendor/source.json)、[Web 许可](../vendor/LICENSE_cocos2d-html5.txt)、[底层许可](../vendor/LICENSE_cocos2d-x.txt) |

vendor/cocos-lite.js 为官方引擎文件按依赖顺序拼接。合集及两份 HTML 内含原作者声明，复制、再分发引擎或其重要部分时保留原版权和许可文本。Cocos2d-JS 商标和引擎权利归各自权利人。构建用 Node.js、npm 和 [esbuild](https://github.com/evanw/esbuild/blob/main/LICENSE.md)，浏览器检查用 [playwright-core](https://github.com/microsoft/playwright/blob/main/LICENSE) 与系统 Edge。工具可执行文件、测试浏览器与 node_modules 不随包分发，开发依赖固定于 package-lock.json。

平台订单生效且履行约定付款义务后，制作方就其有权授权的自制部分允许客户复制、运行、保存、标注、改写、加工、整合、用于 AI 模型训练与评测，并在约定用途内生成修改版本。第三方开放源代码按所附原许可使用，随版保留原始声明。说明不代替平台订单，不承诺 AI 辅助成果具有排他性，不包含未交付作品的权利。
