import type { APIRoute } from 'astro';
import { getPublishedPosts, isoDate, postUrl } from '../lib/posts';

/**
 * 构建期生成的静态搜索索引。
 * 草稿已被 getPublishedPosts 过滤，不会进入索引。
 * 正文只保留纯文本片段，足够站内关键词搜索，且索引体积可控。
 */
function toPlainText(markdown: string | undefined): string {
  if (!markdown) return '';
  return markdown
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`[^`]*`/g, ' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/[#>*_~|-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export const GET: APIRoute = async () => {
  const posts = await getPublishedPosts();
  const index = posts.map((post) => ({
    title: post.data.title,
    description: post.data.description,
    tags: post.data.tags,
    date: isoDate(post.data.pubDate),
    url: postUrl(post),
    text: toPlainText(post.body),
  }));
  return new Response(JSON.stringify(index), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
};
