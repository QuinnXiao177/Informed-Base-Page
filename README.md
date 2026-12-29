# 四足机器人移动操作论文项目页

本仓库是[四足机器人移动操作论文](https://arxiv.org/abs/2612.16279)的静态项目页。默认显示英语，右上角可切换中文。地址后加 `?lang=zh` 可直接进入中文页面。无需安装前端依赖。

![首页预览](assets/preview.jpg)

## 本地预览

直接打开 `index.html`，或在本目录运行下方命令，再访问 [本机预览](http://127.0.0.1:8000/)。

```bash
python -m http.server 8000 --bind 127.0.0.1
```

## 发布到 GitHub Pages（静态网页托管服务）

1. 将本目录的网页文件推送到网页仓库。首页顶部的按钮直接链接到 [GitHub（代码托管平台）仓库](https://github.com/QuinnXiao177/Arm-Aware-Base-Policy) 和 [arXiv（预印本平台）论文全文](https://arxiv.org/pdf/2612.16279)。链接变更时，请同步更新 `index.html` 中的对应链接。
2. 在网页仓库打开 Settings（设置）→ Pages（页面），选择 Deploy from a branch（从分支部署），选中 `main`（主分支）和 `/ (root)`（根目录），保存。详见 [GitHub 官方发布说明](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)。
3. 发布后检查论文与代码链接、演示播放和引用下载。

## 文件与维护

| 文件 | 用途 |
| --- | --- |
| `index.html`、`style.css`、`app.js` | 中英内容、响应式排版、播放器及论文表 1、2、6 中的结果 |
| `assets/` | 自绘标识、论文图 2、Inter（界面字体）及字体许可 |
| `media/` | 5 段实机、15 段 B1 仿真、11 段 B2 仿真视频，按原文件编号命名。网页使用无声副本，保留原始播放速度 |
| `media/clips.js` | 视频编号与时长（秒）。同一编号对应一段视频和一张封面 |
| `downloads/citation.bib` | [arXiv 官方引用](https://arxiv.org/bibtex/2612.16279)。修改时同步更新页面中的引用弹窗 |

结果采用论文报告的数值。两个仿真平台使用各自训练的策略。论文中的 GRMS（分级相对可操作度奖励塑形）仅用于训练。
