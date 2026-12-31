import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import mdxRenderer from '@astrojs/mdx/server.js';
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { render } from 'astro:content';
import sanitizeHtml from 'sanitize-html';
import { siteConfig } from '../config';
import { getPublishedPosts, postUrl, type Post } from '../lib/posts';

/**
 * RSS 全文：用 Astro 官方容器 API 在构建期把文章（Markdown/MDX）
 * 渲染成 HTML，再经 sanitize-html 清洗后写入 content:encoded。
 * 站内相对链接与图片转成绝对 URL，订阅阅读器里才能正确跳转与显示。
 */
async function renderPostHtml(post: Post, site: string): Promise<string> {
  const container = await AstroContainer.create();
  container.addServerRenderer({ renderer: mdxRenderer });
  const { Content } = await render(post);
  const rawHtml = await container.renderToString(Content);

  const cleanHtml = sanitizeHtml(rawHtml, {
    allowedTags: [...sanitizeHtml.defaults.allowedTags, 'img'],
    allowedAttributes: {
      a: ['href', 'title'],
      img: ['src', 'alt', 'title', 'width', 'height'],
      code: ['class'],
      pre: ['class'],
      span: ['class'],
      td: ['align'],
      th: ['align'],
    },
    allowedSchemes: ['http', 'https', 'mailto'],
  });

  const postAbsoluteUrl = new URL(postUrl(post), site).href;
  return cleanHtml
    .replace(/(href|src)="\/(?!\/)/g, `$1="${site.replace(/\/$/, '')}/`)
    .replace(/href="#/g, `href="${postAbsoluteUrl}#`);
}

export async function GET(context: APIContext) {
  const site = (context.site ?? new URL(siteConfig.url)).href;
  const posts = await getPublishedPosts();
  const items = await Promise.all(
    posts.map(async (post) => ({
      title: post.data.title,
      description: post.data.description,
      pubDate: post.data.pubDate,
      link: postUrl(post),
      categories: post.data.tags,
      content: await renderPostHtml(post, site),
    })),
  );
  return rss({
    title: siteConfig.title,
    description: siteConfig.description,
    site,
    items,
    customData: `<language>${siteConfig.lang}</language>`,
  });
}
