import type { APIRoute, GetStaticPaths } from 'astro';
import { generateOgPng } from '../../lib/og';
import { formatDate, getPublishedPosts, type Post } from '../../lib/posts';

/** 每篇文章一张分享封面图：/og/<文章 id>.png，构建期生成。 */
export const getStaticPaths: GetStaticPaths = async () => {
  const posts = await getPublishedPosts();
  return posts.map((post) => ({ params: { id: post.id }, props: { post } }));
};

export const GET: APIRoute = async ({ props }) => {
  const post = props.post as Post;
  const meta = [formatDate(post.data.pubDate), ...post.data.tags.map((tag) => `#${tag}`)].join(
    '  ·  ',
  );
  const png = await generateOgPng({ title: post.data.title, meta, kicker: 'ARTICLE' });
  return new Response(new Uint8Array(png), {
    headers: { 'Content-Type': 'image/png' },
  });
};
