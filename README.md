# Robot Harness · sudo 机器人技能开发指南

[打开在线指南](https://guiliangz.github.io/robot-harness-guide/) · [下载离线版 ZIP](https://guiliangz.github.io/robot-harness-guide/downloads/robot-harness-guide.zip)

这份中文交互指南面向 sudo 双臂移动机器人，介绍如何用 Codex 或 Claude Code 查阅机器人手册、编排任务、分段验证，并把经过确认的流程保存为技能包。通过可点选的机器人结构图、六类档案、三张技能卡和任务改造示意，了解硬件约束、接口复用、异常排查与真机验收。

## 阅读方式

解压 ZIP 后打开 `index.html`。网页、样式、脚本与示意图都在本地，不需要安装依赖。网页不采集输入，不发出机器人指令。浏览器若限制写入剪贴板，可手动选中并复制示例。

指南中的「台号」和「包名」需要换成实际值。真机操作依赖已配置的工具箱、消息钩子和任务服务。开工、手里空、在场确认和实物验收都由操作者根据实际情况发出。不要把演示图或程序返回的成功状态当作实测证据。

## 网页维护

- `index.html` 保存指南正文和可复制的对话示例。
- `style.css` 处理桌面、手机和打印版式。
- `guide.js` 处理导航、流程切换、上手步骤和复制操作。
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
