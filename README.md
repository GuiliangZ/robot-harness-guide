# Robot Harness · sudo 机器人技能开发指南

[GitLab 项目仓库](https://git.sudoai.cc/guiliangz/robot-harness) · [打开在线指南](https://guiliangz.github.io/robot-harness-guide/) · [下载离线版 ZIP](https://guiliangz.github.io/robot-harness-guide/downloads/robot-harness-guide.zip)

这份中文交互指南面向 sudo 双臂移动机器人，说明如何构建并运行**轻门禁 + 强底座 + 50 Hz 闭环**的新一代 Robot Harness：通过 4 张内联架构与原理图解、两类实机闭环案例拆解、六类机器档案、四张技能卡与可复制终端/对话示例，讲清如何兼顾 **Code-as-Policy 的高动态上限** 与 **可跨机规模化的安全底座**。

## 核心内容

- **系统架构与 3 根隐形保险丝**：开发期放开小步上限、动作额度、重复确认与 `talk2dag` 预检卡点；底层安全代理独占硬件租约，仅守住「租约互斥 + 0.2 s 断联刹停（不自动松爪）」「惯性补偿物理防撞红线」「异步黑匣子录包与自动验尸」三条底线。
- **50 Hz 闭环案例对比**：拆解桌面精细抓药分拣（SAM 3 零样本分型、轻触探高、运动与感知重叠、指垫力刚度自检）与全身移动抓取（30 Hz 追踪 + 6 维世界系卡尔曼、底盘/导轨/腰/右臂协同）两类典型控制层实现。
- **拖动示教 + 三态后端 + 热重载**：结合原生 `drag`/`manual` 不限时手拖示教（`start/mark/end` + `note`）、`Real` / `Sim` / `Replay` 统一后端、常驻底座热重载（< 3 s）与“翻车博物馆”回归测试，大幅压缩研发迭代周期。
- **跨机 Scale、团队分发与系统协同**：拆成电脑端开发套件、机端常驻底座、成品技能仓三块独立分发；同型号机器经 `Auto-SysID` 自动体检后可 0-Agent 直接复跑，`robot-doctor` 专注体检与排障，`talk2dag` 专注成品技能串联与日常点按钮复跑。

## 阅读方式

解压 ZIP 后打开 `index.html`。网页、样式、脚本与内联 SVG 图解全部纯静态零依赖，可在本地离线完整阅读。网页不采集输入，不发出机器人指令。浏览器若限制写入剪贴板，可手动选中并复制示例。

指南中的「台号」和「包名」需要换成实际值。实际权限、硬件接口保护与停机能力需逐台核实，不要把演示图或程序返回的成功状态当作实测证据。

## 网页维护

- `index.html` 保存指南正文、4 张内联 SVG 图解与可复制示例。
- `style.css` 处理桌面、手机、图解卡片与打印版式。
- `guide.js` 处理导航、流程切换、档案/技能卡联动、上手步骤与复制操作。
- `assets/` 保存 sudo 字标、图标和 AI 生成的双臂移动机器人示意图。
- `downloads/robot-harness-guide.zip` 是独立离线包，仅收录文档与站点文件。

静态托管直接从仓库根目录发布。更新离线包时，在仓库根目录执行以下命令：

```sh
mkdir -p downloads
git archive --format=zip --prefix=robot-harness-guide/ --output=downloads/robot-harness-guide.zip HEAD -- index.html style.css guide.js assets README.md .nojekyll
```

打包前先提交要发布的文件，确保 HEAD 包含本次更新。仓库仅包含公开说明网站，不包含任何内网地址、机器人程序、设备配置、手册原件或现场数据。

## 图片与品牌来源

首图根据 [sudo 机器人公开演示](https://www.sudo.ai/zh/blog/sudo-r1) 和 [bothaus 展示照片](https://www.sudo.ai/zh/bothaus) 生成，用于说明设备结构，实际外观与配置以现场为准。原始照片未随网页分发。

[品牌字标](https://www.sudo.ai/zh)和[图标](https://www.sudo.ai/brand/logos/sudo-symbol.svg)来自 sudo robotics。本页是 GuiliangZ 的项目指南。
