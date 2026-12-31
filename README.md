# 四足机器人移动操作论文项目页

本仓库是[四足机器人移动操作论文](https://arxiv.org/abs/2612.16279)的英文静态项目页，依次展示论文信息、摘要、方法、实验图表、演示视频和论文引用。无需安装前端依赖。

![首页预览](assets/preview.jpg)

## 本地预览

直接打开 `index.html`，或在本目录运行下方命令，再访问 [本机预览](http://127.0.0.1:8000/)。

```bash
python -m http.server 8000 --bind 127.0.0.1
```

## 发布到 GitHub Pages（静态网页托管服务）

1. 将本目录的网页文件推送到网页仓库。首页顶部的按钮直接链接到 [GitHub（代码托管平台）仓库](https://github.com/QuinnXiao177/Arm-Aware-Base-Policy) 和 [arXiv（预印本平台）论文全文](https://arxiv.org/pdf/2612.16279)。链接变更时，请同步更新 `index.html` 中的对应链接。
2. 在网页仓库打开 Settings（设置）→ Pages（页面），选择 Deploy from a branch（从分支部署），选中 `main`（主分支）和 `/ (root)`（根目录），保存。详见 [GitHub 官方发布说明](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)。
3. 发布后检查论文与代码链接、图表原图和演示视频播放。

## 文件与维护

| 文件 | 用途 |
| --- | --- |
| `index.html`、`style.css`、`app.js` | 英文内容、响应式排版和视频播放器 |
| `assets/architecture.png` | 论文图 2，展示机械臂状态反馈和训练奖励。点击可打开原图 |
| `assets/table1-figure3.png`、`assets/table2.png` | 论文第 5 页的表 1 与图 3 合图、第 6 页的表 2。点击可打开原图。窄屏按原合图的列宽分开展示表 1 和图 3 |
| `assets/` 中的其他页面资源 | 论文首页缩略图、代码仓库图标、预览图、Source Sans Pro（无衬线字体）及字体许可 |
| `media/` | 5 段实机、15 段 B1 仿真、11 段 B2 仿真视频，按原文件编号命名。网页使用无声副本，保留原始播放速度 |
| `media/clips.js` | 视频编号与时长（秒）。同一编号对应一段视频和一张封面 |
| `downloads/citation.bib` | [arXiv 官方引用](https://arxiv.org/bibtex/2612.16279)，修改时同步更新页面底部的 BibTeX（论文引用格式）内容 |
