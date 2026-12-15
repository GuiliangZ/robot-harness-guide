# Robot Harness · sudo 机器人技能开发指南

[GitLab 项目仓库](https://git.sudoai.cc/guiliangz/robot-harness) · [打开在线指南](https://guiliangz.github.io/robot-harness-guide/) · [下载离线版 ZIP](https://guiliangz.github.io/robot-harness-guide/downloads/robot-harness-guide.zip)

这份中文交互指南面向 sudo 双臂移动机器人，介绍如何用 Codex 或 Claude Code 查阅机器人手册、编排任务、分段验证，并把经过确认的流程保存为技能包。通过可点选的机器人结构图、六类档案、三张技能卡和任务改造示意，了解硬件约束、接口复用、异常排查与真机验收。

## 阅读方式

解压 ZIP 后打开 `index.html`。网页、样式、脚本与示意图都在本地，不需要安装依赖。网页不采集输入，不发出机器人指令。浏览器若限制写入剪贴板，可手动选中并复制示例。

网页有两段离线动画。用「技能开发」里的清单切换目标，看无匹配时流程怎样停下。用「能力边界」里的抓取示意对比拿对、夹空和拿错时的画面与受力变化。两段都能暂停、拖动进度和重播。打开系统的减少动态效果选项后，改为手动逐步查看。

指南中的「台号」和「包名」需要换成实际值。普通开工默认包含逐步控制，保留急停和硬件保护。模型可以自主组合各种控制方式，既可以通过 robot-dev 和 talk2dag 执行任务，也可以通过 SDK 直接驱动所有底层电机，包括左右臂、双侧夹爪、腰、导轨和底盘的电机。

网页和离线包只说明开发方式。实际权限用 `look_grant` 核对，各电机的接口和保护功能需逐台验证。不要把演示图或程序返回的成功状态当作实测证据。

## 网页维护

- `index.html` 保存指南正文和可复制的对话示例。
- `style.css` 处理桌面、手机和打印版式。
- `guide.js` 处理导航、流程切换、上手步骤和复制操作。
- `assets/motion.js` 控制两段 SVG 示意动画和同步曲线，数据仅用于讲解。
- `assets/` 保存 sudo 字标、图标和 AI 生成的双臂移动机器人示意图。部件标签可切换到相应档案。
- `downloads/robot-harness-guide.zip` 是独立离线包，仅收录文档与站点文件。

静态托管直接从仓库根目录发布。更新离线包时，在仓库根目录执行以下命令。

```sh
mkdir -p downloads
git archive --format=zip --prefix=robot-harness-guide/ --output=downloads/robot-harness-guide.zip HEAD -- index.html style.css guide.js assets README.md .nojekyll
```

打包前先提交要发布的文件，确保 HEAD 包含本次更新。仓库仅包含说明网站，不包含机器人程序、设备配置、手册原件或现场数据。

## 图片与品牌来源

首图根据 [sudo 机器人公开演示](https://www.sudo.ai/zh/blog/sudo-r1) 和 [bothaus 展示照片](https://www.sudo.ai/zh/bothaus) 生成，用于说明设备结构，实际外观与配置以现场为准。原始照片未随网页分发。

[品牌字标](https://www.sudo.ai/zh)和[图标](https://www.sudo.ai/brand/logos/sudo-symbol.svg)来自 sudo robotics。本页是 GuiliangZ 的项目指南。
