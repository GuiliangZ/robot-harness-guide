# Robot Harness · 机器人技能研发与落地说明书

[GitLab 项目仓库](https://git.sudoai.cc/guiliangz/robot-harness) · [打开在线指南](https://guiliangz.github.io/robot-harness-guide/) · [下载离线版 ZIP](https://guiliangz.github.io/robot-harness-guide/downloads/robot-harness-guide.zip)

这是一份面向团队同事的中文大白话说明书，讲清 **Robot Harness 是干嘛的、工作原理是什么，以及如何在 Codex / Claude Code 对话框里完成机器人技能的研发、调试、上机和跨机复跑**。

## 说明书内容结构

- **它是干嘛的**：用 5 步工作流和 4 大痛点拆解，说明如何让机器人新任务开发更快、上机更稳、换同型机器不重写代码。
- **工作原理**：一张全景原理图讲清人机对话研发、可选手拖示教、通用能力底座、常驻安全代理（“墙上电闸”隔离：0.2 s 刹停不松爪、3 秒热重载、黑匣子自动验尸）、人机协作迭代引导闭环（`iterate` 防假成功视觉门禁与失败三向分诊）、15 分钟自动体检与“翻车博物馆”。
- **怎么用**：提供可直接复制进 Codex / Claude Code 的 7 步对话模板（摸底锁台号、**需求对齐/工作与目标空间探边/Subtask 拆解/分级仿真与切真机共商**、首次上真机与探边、可选手拖示教、现场调参与热重载、复盘分诊与翻车库、打包交付与跨机复跑），以及离线对齐 4 重点清单和 3 件离不开人的现场守则。
- **能力边界与常见问题**：对照说明算法、分级仿真（轻仿真 / MuJoCo / Isaac Sim / saipine）、硬件与现场运营边界，解答日常协作中的常见疑问，以及和 `robot-doctor`、`talk2dag` 的配合方式。
- **顶部整页 Tab「v3 演进蓝图」（同一网址 `#v3` 直达）**：用大白话完整总结 Robot Harness v3——关键节点人机共商（空间探边、Subtask 拆解、仿真分级与切真机判断）、独立包与精简 MCP 架构、训推解耦与多速率隔离、人类工程师全工具箱（代码 + 标定 + 小神经网络 + 寻优）带来的强泛化与强 Adaptation 能力、Phase 1 已上线进展与分阶段过关路线。

## 阅读方式

解压 ZIP 后打开 `index.html`。网页、样式、脚本与内联 SVG 图解全部纯静态零依赖，可在本地离线完整阅读。网页不采集输入，不发出机器人指令。浏览器若限制写入剪贴板，可手动选中并复制示例。

指南中的「台号」和「技能名」需要换成实际值。实际权限、硬件接口保护与停机能力需逐台核实，不要把演示图或程序返回的成功状态当作实测证据。

## 网页维护

- `index.html` 保存说明书正文（含 `v2 现行版` 与 `v3 演进蓝图` 两个整页 Tab）、全景工作原理图、4 项部件交互卡、Codex / Claude Code 7 步可复制模板、能力边界对照表与常见问题。
- `style.css` 处理桌面、手机、顶部版本 Tab、图解卡片与打印版式。
- `guide.js` 处理整页版本 Tab 切换（含 `#v3` / `?tab=v3` 直达）、导航高亮、5 步流程切换、部件联动、7 步上手模板切换与一键复制。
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
