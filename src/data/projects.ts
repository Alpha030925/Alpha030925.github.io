/**
 * 项目数据：项目页与首页项目区块共用，改项目只改这一个文件。
 * 只写已核实的事实；没有公开链接的项目不要编链接。
 */
export interface Project {
  name: string;
  /** 一句话定位 */
  tagline: string;
  description: string;
  /** 我的角色 */
  role: string;
  /** 当前状态，如「试点推进中」 */
  status: string;
  /** 可验证的要点 */
  highlights: string[];
  tags: string[];
  links: { label: string; href: string }[];
}

export const projects: Project[] = [
  {
    name: 'Heritage-X',
    tagline: '非遗虚实共生智能导览与文创生成平台',
    description:
      '面向贵州非物质文化遗产的平台：游客扫码即可通过智能导览理解一项非遗的来历与工艺，平台沉淀的纹样内容还可以进一步生成文创产品，让非遗被看懂、被记住、被带走。',
    role: '平台开发者',
    status: '试点推进中',
    highlights: [
      '收录 65 项内容（54 项非遗 + 11 项景区与村寨），每项配专属纹样与 3D 封面',
      '后端 136 个测试全部通过',
      '智能导览本地评测 195 个问题，库内有据率 94.5%',
    ],
    tags: ['非遗', '智能导览', '文创生成'],
    links: [{ label: '项目记录', href: '/blog/heritage-x/' }],
  },
  {
    name: 'Alpha030925 个人博客',
    tagline: '把学到的，写下来。',
    description:
      '就是你正在看的这个站：Astro + Markdown 写作，文章、标签、归档、搜索与深色模式齐全，推送到 GitHub 后由 Actions 自动构建并部署到 GitHub Pages。',
    role: '作者与开发者',
    status: '已上线，持续更新',
    highlights: [
      'Content Collections 管理文章，frontmatter 类型校验',
      '分享封面图与结构化数据在构建期自动生成',
      'GitHub Actions 自动部署，写完推送即发布',
    ],
    tags: ['Astro', 'TypeScript', 'GitHub Pages'],
    links: [
      { label: '访问站点', href: 'https://alpha030925.github.io' },
      { label: 'GitHub 仓库', href: 'https://github.com/Alpha030925/Alpha030925.github.io' },
    ],
  },
];
