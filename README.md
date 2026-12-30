# Robot Harness · 技能开发指南与 0.3.0 新能力

[打开指南](https://guiliangz.github.io/robot-harness-guide/) · [0.3.0 新能力](https://guiliangz.github.io/robot-harness-guide/#release) · [下载离线指南](https://guiliangz.github.io/robot-harness-guide/downloads/robot-harness-guide.zip)

这份中文指南面向开发双臂机器人技能、复现实验和核对结果的同事。

| 从哪里开始 | 可以做什么 |
|---|---|
| [v2 指南](https://guiliangz.github.io/robot-harness-guide/#what) | 了解开发流程、双进程控制和设备差异，通过七步对话模板准备技能 |
| [0.3.0 新能力](https://guiliangz.github.io/robot-harness-guide/#release) | 切换桌高实验的三个阶段，查看旧标定为什么被拒绝 |
| [能力清单](https://guiliangz.github.io/robot-harness-guide/#release-skills) | 从十个项目找到六类可复用接口，以及需要本机测量和单独验收的部分 |
| [离线验收](https://guiliangz.github.io/robot-harness-guide/#release-checks) | 区分直接完成、自恢复与预期拒绝，展开周期表核对数据 |
| [判定示例](https://guiliangz.github.io/robot-harness-guide/#release-verdict) | 尝试改变实物位置、人员操作和停机证据，查看判定结果 |
| [本地复测](https://guiliangz.github.io/robot-harness-guide/#release-try) | 选择虚拟机型档案，复制仿真命令并检查汇总文件 |
| [v3 蓝图](https://guiliangz.github.io/robot-harness-guide/#v3) | 了解分级仿真、学习和参数寻优的设计方向 |

## 版本和数据范围

0.3.0 沿用 v2 双进程架构。页面指向 [GitLab 开发分支的固定版本](https://git.sudoai.cc/guiliangz/robot-harness/-/tree/b3f26fcace7c80e80d2290792cd87cdc4562d53b) 和[接入手册](https://git.sudoai.cc/guiliangz/robot-harness/-/blob/b3f26fcace7c80e80d2290792cd87cdc4562d53b/docs/shared-skills.md)，均需项目权限。版本号不代表各台真实设备的安装状态。

本页记录 2026 年 12 月 29 日的离线验收。四份虚拟档案覆盖两档保护和两个种子，两个主示例共 160 轮任务，另有 32 轮故障验证。六个旧示例的回归与源码测试分别报告。现场运行仍须按目标设备的规定完成本机测量、复核、预检和授权。

## 阅读与维护

下载并解压后打开 `index.html`。图解、实验示意和判定示例都在本地运行，页面不收集操作内容，也不与机器人通信。访问项目链接和安装外部依赖需另外具备对应权限与环境。浏览器若限制剪贴板，可手动选中命令复制。

- `index.html` 保存正文、内联图解、实验汇总和复测命令。
- `style.css` 提供桌面、移动和打印版式。
- `guide.js` 处理页签、目录、键盘、示例切换和复制。
- `assets/` 保存品牌素材和原站机器人示意图。
- `downloads/robot-harness-guide.zip` 只收录公开指南文件，不含技能源码、设备配置、原始录包或现场资料。

仓库根目录直接作为静态站点发布。提交页面文件后，可以用以下命令重建离线版，再将生成的压缩包随站点一起发布。更新数据时需同时核对页面、移动版、离线包与对应版本的复测结果。

```sh
mkdir -p downloads
git archive --format=zip --prefix=robot-harness-guide/ --output=downloads/robot-harness-guide.zip HEAD -- index.html style.css guide.js assets README.md .nojekyll
```

## 图片与品牌来源

首图根据 [sudo 机器人公开演示](https://www.sudo.ai/zh/blog/sudo-r1) 和 [bothaus 展示照片](https://www.sudo.ai/zh/bothaus) 生成，用于说明设备结构，实际外观与配置以现场为准。原始照片未随网页分发。

[品牌字标](https://www.sudo.ai/zh)和[图标](https://www.sudo.ai/brand/logos/sudo-symbol.svg)来自 sudo robotics。本页是 GuiliangZ 的项目指南。
