import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { Resvg } from '@resvg/resvg-js';
import satori from 'satori';
import { siteConfig } from '../config';

/**
 * 分享封面图（og:image）构建期生成：satori 排版 → resvg 转 PNG，1200×630。
 *
 * 字体来自 @fontsource 的 Noto Serif/Sans SC（版本已锁定在 package.json），
 * 构建时从 node_modules 读取，不依赖系统字体、不联网下载，
 * 本地与 GitHub Actions 生成结果一致。
 * 中文集与 latin 集分开注册、按 fontFamily 列表回退，ASCII 与中文都能渲染。
 */

const require = createRequire(import.meta.url);

interface FontSpec {
  name: string;
  weight: 400 | 700;
  file: string;
}

// 中文集不含 ASCII 字母数字，latin 集单独注册为回退字体族（satori 按 fontFamily 列表回退）。
const FONT_SPECS: FontSpec[] = [
  {
    name: 'Noto Serif SC',
    weight: 700,
    file: '@fontsource/noto-serif-sc/files/noto-serif-sc-chinese-simplified-700-normal.woff2',
  },
  {
    name: 'Noto Serif Latin',
    weight: 700,
    file: '@fontsource/noto-serif-sc/files/noto-serif-sc-latin-700-normal.woff2',
  },
  {
    name: 'Noto Sans SC',
    weight: 400,
    file: '@fontsource/noto-sans-sc/files/noto-sans-sc-chinese-simplified-400-normal.woff2',
  },
  {
    name: 'Noto Sans Latin',
    weight: 400,
    file: '@fontsource/noto-sans-sc/files/noto-sans-sc-latin-400-normal.woff2',
  },
];

const SERIF = 'Noto Serif SC, Noto Serif Latin';
const SANS = 'Noto Sans SC, Noto Sans Latin';

let fontsPromise: Promise<
  { name: string; data: Buffer; weight: 400 | 700; style: 'normal' }[]
> | null = null;

function loadFonts() {
  fontsPromise ??= Promise.all(
    FONT_SPECS.map(async (spec) => ({
      name: spec.name,
      data: await readFile(require.resolve(spec.file)),
      weight: spec.weight,
      style: 'normal' as const,
    })),
  );
  return fontsPromise;
}

type Node = { type: string; props: { style: Record<string, unknown>; children?: unknown } };

function h(style: Record<string, unknown>, children?: unknown): Node {
  return { type: 'div', props: { style, children } };
}

export interface OgCardOptions {
  /** 主标题（文章标题或站点标语） */
  title: string;
  /** 底部元信息，如日期与标签 */
  meta?: string;
  /** 顶部小字，如 ARTICLE / PERSONAL BLOG */
  kicker?: string;
}

/** 生成一张 1200×630 的分享封面 PNG（纸面编辑部风格，与站点一致）。 */
export async function generateOgPng({ title, meta, kicker = 'PERSONAL BLOG' }: OgCardOptions) {
  const fonts = await loadFonts();
  const titleSize = title.length > 34 ? 52 : title.length > 22 ? 60 : 68;

  const tree = h(
    {
      width: 1200,
      height: 630,
      boxSizing: 'border-box',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'space-between',
      backgroundColor: '#faf8f4',
      padding: '64px 72px',
      position: 'relative',
      overflow: 'hidden',
    },
    [
      // 右上角朱砂橙色块装饰
      h({
        position: 'absolute',
        top: -120,
        right: -120,
        width: 340,
        height: 340,
        borderRadius: 999,
        backgroundColor: '#fbe9dd',
      }),
      h({
        position: 'absolute',
        top: 64,
        right: 72,
        width: 14,
        height: 14,
        borderRadius: 999,
        backgroundColor: '#c2410c',
      }),
      // 顶部：站名 + kicker
      h(
        {
          display: 'flex',
          alignItems: 'center',
          gap: 20,
          fontFamily: SANS,
          fontSize: 26,
          color: '#7a756a',
        },
        [
          h(
            {
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: 52,
              height: 52,
              borderRadius: 14,
              backgroundColor: '#1c1a17',
              color: '#faf8f4',
              fontFamily: SERIF,
              fontWeight: 700,
              fontSize: 30,
            },
            'A',
          ),
          h({ display: 'flex', letterSpacing: 2 }, `${siteConfig.title} · ${kicker}`),
        ],
      ),
      // 中部：标题
      h(
        {
          display: 'flex',
          flexDirection: 'column',
          gap: 28,
        },
        [
          h({
            width: 64,
            height: 6,
            borderRadius: 3,
            backgroundColor: '#c2410c',
          }),
          h(
            {
              display: 'flex',
              fontFamily: SERIF,
              fontWeight: 700,
              fontSize: titleSize,
              lineHeight: 1.35,
              color: '#1c1a17',
              letterSpacing: 1,
            },
            title,
          ),
        ],
      ),
      // 底部：元信息 + 域名
      h(
        {
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          borderTop: '2px solid #e3ddd0',
          paddingTop: 28,
          fontFamily: SANS,
          fontSize: 25,
          color: '#7a756a',
        },
        [
          h({ display: 'flex' }, meta ?? siteConfig.tagline),
          h({ display: 'flex', color: '#9a3412' }, 'alpha030925.github.io'),
        ],
      ),
    ],
  );

  const svg = await satori(tree as never, { width: 1200, height: 630, fonts });
  return new Resvg(svg, { fitTo: { mode: 'width', value: 1200 } }).render().asPng();
}

/** 文章封面图路径（与 src/pages/og/[id].png.ts 对应）。 */
export function postOgImagePath(postId: string): string {
  return `/og/${postId}.png`;
}

/** 默认封面图路径（首页、关于、项目等页面共用）。 */
export const DEFAULT_OG_IMAGE_PATH = '/og/default.png';
