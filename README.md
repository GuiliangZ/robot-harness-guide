# Robot Harness · 技能开发与 AI 协作指南

[打开指南](https://guiliangz.github.io/robot-harness-guide/) · [两种模式动画](https://guiliangz.github.io/robot-harness-guide/#modes) · [复制 AI 协作提示词](https://guiliangz.github.io/robot-harness-guide/#prompts) · [0.3.0 新能力](https://guiliangz.github.io/robot-harness-guide/#release) · [下载离线指南](https://guiliangz.github.io/robot-harness-guide/downloads/robot-harness-guide.zip)

这份中文指南面向开发双臂机器人技能、复现实验和核对结果的同事。

| 从哪里开始 | 可以做什么 |
|---|---|
| [只做一次，还是以后常用？](https://guiliangz.github.io/robot-harness-guide/#modes) | 切换 Task Mode 和 Skill Mode，看分拣动画，复制相应的说法 |
| [零食与饮料分拣案例](https://guiliangz.github.io/robot-harness-guide/snack-sorting.html) | 阅读完整的开发日程、工时预估和人员分工，或[下载原始 Markdown](downloads/snack-sorting.md) |
| [AI 协作模板](https://guiliangz.github.io/robot-harness-guide/#prompts) | 复制通用提示词，或选择叠布、电芯入槽、分拣示例，填入任务和合格标准，下载为 TXT |
| [现场交接](https://guiliangz.github.io/robot-harness-guide/#reset) | 复制重摆物料的协助请求和回复，查看 AI 收到回复后要核实哪些条件 |
| [调参的五个变化](https://guiliangz.github.io/robot-harness-guide/#updates) | 先找经验、局部快查、按失败试参数、识别重复动作、让两个版本同时工作 |
| [日常用法](https://guiliangz.github.io/robot-harness-guide/#dev-tools) | 复制离线调参提示词，查看快筛和逐档复测分别适合什么情况 |
| [20 组调参实测](https://guiliangz.github.io/robot-harness-guide/#tune-results) | 对照旧版、新版快筛和 58 档全测的开发机等待时间 |
| [研发分工](https://guiliangz.github.io/robot-harness-guide/#priorities) | 了解 P0 自动验收和失败复现、P1 视觉与标定检查和经验复用、P2 多机实验安排 |
| [七项离线复测](https://guiliangz.github.io/robot-harness-guide/#offline-checks) | 看哪些技能得到草稿，哪些要继续排查或补证 |
| [v2 指南](https://guiliangz.github.io/robot-harness-guide/#what) | 了解开发流程、双进程控制和设备差异，按需查阅七组分步指令 |
| [0.3.0 新能力](https://guiliangz.github.io/robot-harness-guide/#release) | 切换桌高实验的三个阶段，查看旧标定为什么被拒绝 |
| [能力清单](https://guiliangz.github.io/robot-harness-guide/#release-skills) | 从十个项目找到六类可复用接口，以及需要本机测量和单独验收的部分 |
| [离线验收](https://guiliangz.github.io/robot-harness-guide/#release-checks) | 区分直接完成、自恢复与预期拒绝，展开周期表核对数据 |
| [判定示例](https://guiliangz.github.io/robot-harness-guide/#release-verdict) | 尝试改变实物位置、人员操作和停机证据，查看判定结果 |
| [本地复测](https://guiliangz.github.io/robot-harness-guide/#release-try) | 选择虚拟机型档案，复制仿真命令并检查汇总文件 |
| [v3 蓝图](https://guiliangz.github.io/robot-harness-guide/#v3) | 了解分级仿真、学习和参数寻优的设计方向 |

## 怎样和 AI 协作

已有项目可直接复制通用提示词，勾选“精简为一段话”可生成简短版。新任务可先选择示例，再填写台号、任务和验收条件。默认让 AI 先离线工作，只有已有明确授权、现场检查通过，才进入相应范围内的验证。只打算做仿真时，选择“仅离线研发”。表单内容只在当前页面中处理，复制或下载后再自行发给开发 Agent。页面不发消息，也不控制设备。

本轮没有专门开发物料复位技能。如果本机有已验证、获准、能快速完成的现成方法，可以优先使用。没有、试过没成或需要额外投入时，AI 在确认停稳和现场安全后请人协助重摆物料，等待期间继续独立的离线工作。现场回复只用于更新环境信息。重新核实物料状态、人员清场、设备和授权后，才能判断是否具备下一轮试验条件。

## 让 AI 少做重复试验

先告诉 AI 目标和验收条件。让它用 `experience` 检索已复核的参考，需要时导出到新目录。特定版本的叠布推送、电芯入槽和右侧松手可用 `tune` 快查局部，自动挑选少量候选。通用技能用 `iterate --auto` 按失败场景试参数。报告里的 `action_equivalence` 只标记同一批完整记录中产生相同动作和结果的组合，不代替验收。用 `pipeline` 让旧版模拟和新版验证重叠，运行中的版本不自动替换。最终方案仍要从初始状态独立完整复核，不自动上机。

每个任务 20 组预设参数，共 58 个不同倍率。快筛流程完整测试其中 4 档，再独立复核胜出者。需要每档证据时用 `tune` 的 `verify` 模式完整测试全部 58 档。

| 离线调参等待 | 旧版逐组测 | 新版快筛 | 新版全测 |
|---|---:|---:|---:|
| 叠布推送 | 1083.10 秒 | 79.51 秒（13.62 倍） | 330.20 秒（3.28 倍） |
| 电芯入槽 | 419.39 秒 | 31.98 秒（13.11 倍） | 157.02 秒（2.67 倍） |

仅统计开发机离线调参等待，未计入模型思考、部署和真机动作。旧版和快筛计启动到退出，全测用框架内部计时。两项主试验中快筛选到了全测最佳档。另测电芯 9 档时快筛漏选，9 个正常场景合计多用 0.6 模拟秒，不能保证全局最优。[计时和复核范围](https://guiliangz.github.io/robot-harness-guide/#tune-method)

## 版本和数据范围

2027 年 1 月 1 日新增两种模式的对照。一次性任务用[主分支的 `task`](https://git.sudoai.cc/guiliangz/robot-harness/-/blob/main/tools/task-mode.md)，要先提供桌面场景或使用内置示例。[同事安装包](https://git.sudoai.cc/guiliangz/robot-harness/-/blob/codex/harness-release/release/README.md)需要 GitLab 项目权限。双件分拣在一次离线验证中连续发出了 1,127 条指令，共 22.54 模拟秒。另一段动画演示同一个分拣技能在三种场景中分别测试。图中位置经过投影，时间加速。网页和指南压缩包只供阅读和回放，未接入真机。本次同步保留了旧版示例和它们的固定源码链接。

AI 协作页汇总 2026 年 12 月 31 日的迭代分支记录。桌面抓取、移动抓取和分拣三份草稿解包后共通过 32 个用例。追罐扩测暴露失败，双臂和插接缺独立终态证据，叠布仍待排查。七项测试均为离线验证。另做了[三种仿真档案的对照](https://guiliangz.github.io/robot-harness-guide/#profile-results)，两项技能解包后 72 / 72 通过。工具 `autodev`、`autopsy`、`tune`、`experience`、`pipeline` 以实际安装版本为准。


0.3.0 沿用 v2 双进程架构。页面指向 [GitLab 开发分支的固定版本](https://git.sudoai.cc/guiliangz/robot-harness/-/tree/b3f26fcace7c80e80d2290792cd87cdc4562d53b) 和[接入手册](https://git.sudoai.cc/guiliangz/robot-harness/-/blob/b3f26fcace7c80e80d2290792cd87cdc4562d53b/docs/shared-skills.md)，均需项目权限。版本号不代表各台真实设备的安装状态。

0.3.0 页签记录 2026 年 12 月 29 日的离线验收。四份虚拟档案覆盖两档保护和两个种子，两个主示例共 160 轮任务，另有 32 轮故障验证。六个旧示例的回归与源码测试分别报告。现场运行仍须按目标设备的规定完成本机测量、复核、预检和授权。

## 阅读与维护

下载并解压后打开 `index.html`。提示词编辑、图解、实验示意和判定示例都在本地运行，页面不收集操作内容，也不与机器人通信。访问项目链接和安装外部依赖需另外具备对应权限与环境。浏览器若限制剪贴板，可手动选中命令复制。

- `index.html` 保存正文、内联图解、实验汇总和复测命令。
- `snack-sorting.html` 与 `snack-sorting.css` 是分拣案例的阅读页和样式。`downloads/snack-sorting.md` 保留回答原文，案例仅提供排期预估。
- `style.css` 提供桌面、移动和打印版式。
- `modes.css` 和 `modes.js` 控制模式切换、提示词和动画。回放数据仅保留缩放后的绘图坐标和阶段。
- `guide.js` 处理页签、目录、键盘、模板编辑、剪贴板和 TXT 下载。
- `assets/` 保存品牌素材和原站机器人示意图。
- `downloads/robot-harness-guide.zip` 只收录公开指南文件，不含技能源码、设备配置、原始录包或现场资料。

仓库根目录直接作为静态站点发布。提交页面文件后，可以用以下命令重建离线版，再将生成的压缩包随站点一起发布。更新数据时需同时核对页面、移动版、离线包与对应版本的复测结果。

```sh
mkdir -p downloads
git archive --format=zip --prefix=robot-harness-guide/ --output=downloads/robot-harness-guide.zip HEAD -- index.html style.css guide.js modes.css modes.js snack-sorting.html snack-sorting.css downloads/snack-sorting.md assets README.md .nojekyll
```

## 图片与品牌来源

首图根据 [sudo 机器人公开演示](https://www.sudo.ai/zh/blog/sudo-r1) 和 [bothaus 展示照片](https://www.sudo.ai/zh/bothaus) 生成，用于说明设备结构，实际外观与配置以现场为准。原始照片未随网页分发。

[品牌字标](https://www.sudo.ai/zh)和[图标](https://www.sudo.ai/brand/logos/sudo-symbol.svg)来自 sudo robotics。本页是 GuiliangZ 的项目指南。
