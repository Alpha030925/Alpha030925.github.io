/**
 * 站点配置 — 全站唯一配置源。
 * 改标题、简介、作者或社交链接，只需要改这一个文件。
 */
export const siteConfig = {
  /** 站点标题（浏览器标签、页眉、RSS 共用） */
  title: 'Alpha030925',
  /** 站点副标题 / 一句话介绍 */
  tagline: '把学到的，写下来。',
  /** 站点描述（SEO meta、RSS、首页介绍共用） */
  description:
    'Alpha030925 的个人博客。贵州理工学院计算机专业学生，Heritage-X 非遗平台开发者。这里记录开发实践、项目进展与学习笔记。',
  /** 作者名 */
  author: 'Alpha030925',
  /** 作者身份一句话（首页与关于页共用） */
  authorBio: '贵州理工学院计算机专业学生，Heritage-X 非遗虚实共生智能导览与文创生成平台开发者。',
  /** 部署后的站点根地址（GitHub Pages 用户站） */
  url: 'https://alpha030925.github.io',
  /** 语言 */
  lang: 'zh-CN',
  /** 首页最新文章展示数量 */
  homePostCount: 5,
  /** 文章列表每页篇数 */
  postsPerPage: 10,
  /** 社交链接 */
  socials: [
    { label: 'GitHub', href: 'https://github.com/Alpha030925' },
    { label: '邮箱', href: 'mailto:alpha030925@gmail.com' },
    { label: 'RSS', href: '/rss.xml' },
  ],
  /** 主导航 */
  nav: [
    { label: '首页', href: '/' },
    { label: '文章', href: '/blog/' },
    { label: '项目', href: '/projects/' },
    { label: '标签', href: '/tags/' },
    { label: '归档', href: '/archive/' },
    { label: '搜索', href: '/search/' },
    { label: '关于', href: '/about/' },
  ],
} as const;

export type SiteConfig = typeof siteConfig;
