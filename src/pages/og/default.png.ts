import type { APIRoute } from 'astro';
import { siteConfig } from '../../config';
import { generateOgPng } from '../../lib/og';

/** 默认分享封面图：/og/default.png，首页、关于、项目等页面共用。 */
export const GET: APIRoute = async () => {
  const png = await generateOgPng({
    title: siteConfig.tagline,
    meta: '开发实践 · 项目进展 · 学习笔记',
    kicker: 'PERSONAL BLOG',
  });
  return new Response(new Uint8Array(png), {
    headers: { 'Content-Type': 'image/png' },
  });
};
