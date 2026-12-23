# Zhizhi Yu · 俞治郅

[English](https://valdemar-yu.github.io/) · [中文](https://valdemar-yu.github.io/?lang=zh) · [Playground](https://valdemar-yu.github.io/#lab)

个人学术主页，使用 HTML、CSS 和原生 JavaScript。直接打开 `index.html` 即可预览，无需安装依赖。字体、插画和简历随站点提供。论文和项目的外链需要网络。

## 内容维护

- `index.html` 存放个人简介、导航、联系方式和实验入口。双语内容使用 `data-en` 和 `data-zh`，含链接的介绍段落使用 `lang`。
- `content.js` 存放研究方向、论文、开源项目、笔记及演示问题。翻译按英文、中文的顺序排列。论文条目可以生成 BibTeX。
- `app.js` 处理语言切换、实验、笔记和引用窗口。用 `?lang=zh` 打开中文页，英文为默认语言。
- `cv-source/` 存放公开简历的中英文源文件。修改后在浏览器打印为 A4 PDF，页边距使用样式默认值，关闭页眉页脚，文件保存在 `assets/cv/`。
- `assets/` 只包含网页使用的插画、公开简历和本地字体。Newsreader、Inter、Allura 的许可文本见 `assets/fonts/`。

## 实验

在六张连续插画上模拟容量有限的记忆。最近帧策略保存最后 k 帧，首帧优先策略保存第 1 帧与最后 k−1 帧。问题有预先指定的证据帧。演示检查这些帧是否还在记忆中，不运行模型，不展示论文基准结果。

发布后可直接复制演示期间浏览器地址栏中的链接。比如 `?lang=zh#lab?frame=6&slots=3&policy=anchor&question=1` 打开中文实验，跳到第六帧，并用三个记忆位置保留首帧和最近两帧。笔记可分别用 `#evidence` 和 `#late-reply` 访问。

## GitHub Pages

站点从 `main` 分支根目录发布。更新前可直接打开 `index.html` 预览，推送前请核对个人信息和公开范围。保留 `.nojekyll` 文件。详见 [GitHub Pages 官方指南](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)。
