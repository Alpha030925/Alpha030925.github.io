# Alpha030925

个人博客，基于 [Astro](https://astro.build) + TypeScript + Markdown/MDX 构建，部署于 GitHub Pages：
<https://alpha030925.github.io>

## 功能

- 首页（个人介绍 + 最新文章 + 置顶推荐 + 标签云）
- 文章列表（分页，每页篇数见 `src/config.ts` 的 `postsPerPage`）、文章详情（目录、阅读时长、相关文章、上一篇/下一篇、阅读进度、代码高亮与一键复制、图片点击放大）
- 标签页与按标签筛选、按年月归档、项目页、关于我、站内搜索、404 页
- 深色 / 浅色模式（尊重系统偏好、持久化、无闪烁）
- RSS 全文输出（`content:encoded`）、站点地图、SEO / Open Graph meta、JSON-LD 结构化数据、favicon
- 分享封面图：每篇文章构建期自动生成 1200×630 PNG（satori + resvg，见 `src/lib/og.ts`）
- 草稿机制：`draft: true` 的文章不发布
- GitHub Actions 自动部署到 GitHub Pages

## 本地开发

要求 Node.js >= 22.23.4，包管理器用 pnpm。

```bash
pnpm install      # 安装依赖
pnpm dev          # 本地开发（默认 http://localhost:4321）
pnpm check        # 类型检查（astro check）
pnpm build        # 构建到 dist/
pnpm preview      # 本地预览构建产物
pnpm format       # Prettier 格式化
```

## 写新文章

在 `src/content/blog/` 新建一个 `.md` 或 `.mdx` 文件，文件名即文章地址
（例如 `my-post.md` → `/blog/my-post/`）。frontmatter 格式：

```yaml
---
title: '文章标题' # 必填
description: '一句话描述，用于列表与 SEO' # 必填
pubDate: 2026-12-31 # 必填，发布日期
updatedDate: 2027-01-15 # 可选，更新日期
tags: ['标签一', '标签二'] # 可选，默认 []
draft: false # 可选，true 表示草稿不发布
featured: false # 可选，true 表示首页置顶推荐
---
```

frontmatter 由 Zod schema 校验（见 `src/content.config.ts`），写错会在构建时报错。
正文用标准 Markdown；需要嵌组件时改用 `.mdx`。

发布流程：写完 → `pnpm dev` 本地确认 → 提交并推送到 `main` → GitHub Actions 自动部署。

## 站点配置

标题、简介、作者、社交链接、导航等全部集中在 **`src/config.ts`**，改一处全站生效。
项目数据集中在 **`src/data/projects.ts`**（项目页与首页项目区块共用）。
部署地址也在该文件的 `url` 字段，`astro.config.ts` 会读取它作为 `site`。

## 首次部署到 GitHub Pages

1. 在 GitHub 新建仓库，仓库名必须是 **`Alpha030925.github.io`**
   （用户站，地址即 `https://alpha030925.github.io`，不需要配置 `base`）。
2. 把本项目推送到该仓库的 `main` 分支。
3. 打开仓库 **Settings → Pages**，在 **Build and deployment → Source**
   选择 **GitHub Actions**。
4. 推送后到 **Actions** 页查看 `Deploy to GitHub Pages` 工作流，成功后即可访问站点。

之后每次推送 `main` 都会自动重新构建并部署，无需手动操作。

## 目录结构

```text
├── .github/workflows/deploy.yml   # GitHub Pages 自动部署
├── public/                        # 静态资源（favicon、robots.txt）
├── src/
│   ├── config.ts                  # 站点配置（唯一配置源）
│   ├── content.config.ts          # 文章集合与 frontmatter 校验
│   ├── content/blog/              # 文章（Markdown / MDX）
│   ├── components/                # 页眉、页脚、文章行等组件
│   ├── layouts/BaseLayout.astro   # 基础布局（SEO、主题初始化）
│   ├── lib/posts.ts               # 文章查询、标签、归档、阅读时长
│   ├── pages/                     # 路由页面 + rss.xml / 搜索索引
│   └── styles/global.css          # 全局样式与深色模式变量
├── astro.config.ts
└── package.json
```

## 说明

- 已发布文章在 `src/content/blog/`（`welcome.md`、`building-with-astro.mdx`、`heritage-x.md`）；
  `draft-example.md` 是草稿机制示例。
- 搜索为构建期静态索引（`/search-index.json`），无第三方服务，中文关键词可直接匹配。
- 站点不引用任何外部图片或字体，装饰图形均为纯 CSS/SVG。
