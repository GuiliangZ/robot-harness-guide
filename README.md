# Robot Harness · sudo 机器人闭环技能开发与规模化指南

[GitLab 项目仓库](https://git.sudoai.cc/guiliangz/robot-harness) · [打开在线指南](https://guiliangz.github.io/robot-harness-guide/) · [下载离线版 ZIP](https://guiliangz.github.io/robot-harness-guide/downloads/robot-harness-guide.zip)

这份中文交互指南面向 sudo 全系列双臂移动与仿真机器人，说明新一代 **轻门禁 + 强底座 + 50 Hz 闭环** Robot Harness 架构：通过 4 张内联架构与原理图解、两类实机闭环案例拆解、六类机器档案、四张技能卡与可复制示例，讲清如何兼顾 **Code-as-Policy 的高动态上限** 与 **可跨机规模化的安全底座**。

## 核心架构定稿

- **极简会话目标锁 + 3 根底层保险丝**：彻底砍掉聊天 Hook 授权、13 项硬检查与 52 项越权拦截，改为极简会话目标锁（`use <台号>` 防发错机器）+ 一键 `stop` / `Ctrl-C`。机器人本机采用**双进程隔离**——常驻安全代理进程（电闸）唯一持有硬件租约，死守「租约互斥 + 0.2 s 断联刹停不松爪」「惯性补偿物理防撞红线」「异步黑匣子录包与自动验尸」三条底线；策略子进程同样跑在机器人本机，`< 3 s` 热重载重启不挂代理。
- **Agent 对话主导的手拖示教**：现场人员无需腾手敲命令，直接跟 Agent 对话即可。Agent 切换原生 `drag` / `manual` 拖动模式、引导过程并按对话自动打标存 `note`，必要时顺手代控夹爪与导轨，随后泛化为 50 Hz 闭环代码。
- **三态后端 + 常驻视觉隔离**：同一策略代码零修改切换 `Real` / `Sim` / `Replay` 跑轻仿真扫参与“翻车博物馆”回归；视觉服务进程与主控隔离，保障高帧率控制稳定不卡顿。
- **跨机 Scale、团队分发与生态协同**：拆成电脑端开发套件、机端隔离常驻底座、成品技能仓三块独立分发；同型号机器经 15 分钟 `Auto-SysID` 自动体检后可 0-Agent 直接复用。`robot-doctor` 专注档案源与开机前排障，`talk2dag` 通过薄桥接器自动交接硬件租约来拼装和复跑成品技能。
- **对话框一站式研发指南与能力边界**：页面快速上手区新增 Codex / Claude Code 7 步可复制对话模板（摸底锁台号、离线任务单与仿真、首次上真机、对话手拖、3 秒热重载与急停、验尸入博物馆、打包跨机复跑）及离线任务描述 6 要素清单，并在能力边界章节补充算法范式、轻仿真、硬件底层与运营验收四维边界说明。

## 阅读方式

解压 ZIP 后打开 `index.html`。网页、样式、脚本与内联 SVG 图解全部纯静态零依赖，可在本地离线完整阅读。网页不采集输入，不发出机器人指令。浏览器若限制写入剪贴板，可手动选中并复制示例。

指南中的「台号」和「技能名」需要换成实际值。实际权限、硬件接口保护与停机能力需逐台核实，不要把演示图或程序返回的成功状态当作实测证据。

## 网页维护

- `index.html` 保存指南正文、4 张内联 SVG 图解、Codex / Claude Code 7 步可复制对话模板、离线任务描述 6 要素清单与能力边界清单。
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
