import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

/**
 * 文章集合：src/content/blog/ 下的 Markdown / MDX。
 * frontmatter 写错会在构建时直接报错，不会带病上线。
 */
const blog = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/blog' }),
  schema: z.object({
    title: z.string().min(1, '标题不能为空'),
    description: z.string().min(1, '描述不能为空（用于列表与 SEO）'),
    pubDate: z.coerce.date(),
    updatedDate: z.coerce.date().optional(),
    tags: z.array(z.string().min(1)).default([]),
    /** 草稿：true 时不生成页面、不进列表/RSS/站点地图/搜索索引 */
    draft: z.boolean().default(false),
    /** 首页置顶标记 */
    featured: z.boolean().default(false),
  }),
});

export const collections = { blog };
