import { getCollection, type CollectionEntry } from 'astro:content';

export type Post = CollectionEntry<'blog'>;

/** 已发布文章，按发布日期倒序。草稿在此统一过滤，全站只走这一条路。 */
export async function getPublishedPosts(): Promise<Post[]> {
  const posts = await getCollection('blog', ({ data }) => !data.draft);
  return posts.sort((a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf());
}

export function postUrl(post: Post): string {
  return `/blog/${post.id}/`;
}

export function tagUrl(tag: string): string {
  return `/tags/${encodeURIComponent(tag)}/`;
}

/** 全部标签及文章数，按数量倒序、同数量按名称排序。 */
export function collectTags(posts: Post[]): { tag: string; count: number }[] {
  const counts = new Map<string, number>();
  for (const post of posts) {
    for (const tag of post.data.tags) {
      counts.set(tag, (counts.get(tag) ?? 0) + 1);
    }
  }
  return [...counts.entries()]
    .map(([tag, count]) => ({ tag, count }))
    .sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag, 'zh-CN'));
}

/** 按年月归档：[{ year, months: [{ month, posts }] }]，均倒序。 */
export function archiveByYearMonth(posts: Post[]) {
  const years = new Map<number, Map<number, Post[]>>();
  for (const post of posts) {
    const year = post.data.pubDate.getFullYear();
    const month = post.data.pubDate.getMonth() + 1;
    if (!years.has(year)) years.set(year, new Map());
    const months = years.get(year)!;
    if (!months.has(month)) months.set(month, []);
    months.get(month)!.push(post);
  }
  return [...years.entries()]
    .sort((a, b) => b[0] - a[0])
    .map(([year, months]) => ({
      year,
      total: [...months.values()].reduce((sum, list) => sum + list.length, 0),
      months: [...months.entries()]
        .sort((a, b) => b[0] - a[0])
        .map(([month, list]) => ({ month, posts: list })),
    }));
}

/**
 * 阅读时长（分钟，向上取整，至少 1 分钟）。
 * 中文按约 400 字/分钟、英文按约 200 词/分钟估算。
 */
export function readingTimeMinutes(body: string | undefined): number {
  if (!body) return 1;
  const text = body.replace(/```[\s\S]*?```/g, ' ').replace(/[#>*`\-[\]()!|]/g, ' ');
  const cjkChars = (text.match(/[一-鿿]/g) ?? []).length;
  const words = (text.replace(/[一-鿿]/g, ' ').match(/[A-Za-z0-9]+/g) ?? []).length;
  return Math.max(1, Math.ceil(cjkChars / 400 + words / 200));
}

const dateFormatter = new Intl.DateTimeFormat('zh-CN', {
  year: 'numeric',
  month: 'long',
  day: 'numeric',
  timeZone: 'Asia/Shanghai',
});

export function formatDate(date: Date): string {
  return dateFormatter.format(date);
}

export function isoDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

/** 文章列表分页 URL：第 1 页保持 /blog/，其余 /blog/<n>/。 */
export function blogPageUrl(page: number): string {
  return page <= 1 ? '/blog/' : `/blog/${page}/`;
}

/** 总页数（至少 1 页）。 */
export function totalBlogPages(postCount: number, perPage: number): number {
  return Math.max(1, Math.ceil(postCount / perPage));
}

/**
 * 相关文章：按共同标签数倒序、同数按发布时间倒序，取前 limit 篇。
 * 不含当前文章；无共同标签时回退到最新文章（仍不含当前文章）。
 * 传入的 posts 应为已发布列表（草稿已过滤）。
 */
export function relatedPosts(current: Post, posts: Post[], limit = 3): Post[] {
  const others = posts.filter((post) => post.id !== current.id);
  const currentTags = new Set(current.data.tags);
  const scored = others
    .map((post) => ({
      post,
      score: post.data.tags.filter((tag) => currentTags.has(tag)).length,
    }))
    .filter(({ score }) => score > 0)
    .sort(
      (a, b) => b.score - a.score || b.post.data.pubDate.valueOf() - a.post.data.pubDate.valueOf(),
    )
    .map(({ post }) => post);
  return (scored.length > 0 ? scored : others).slice(0, limit);
}
