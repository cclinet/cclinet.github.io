import { type CollectionEntry, getCollection } from "astro:content";

import type { BlogSection, BlogTag } from "@/config/content";
import type { Locale } from "@/i18n/config";
import { isLocale } from "@/i18n/utils";

export type BlogPost = CollectionEntry<"blog"> & {
  locale: Locale;
  slug: string;
};

export type MathPost = CollectionEntry<"mathCollection"> & {
  locale: Locale;
  category: string;
  slug: string;
};

function parseLocaleId(id: string) {
  const [locale, ...path] = id.split("/");

  if (!isLocale(locale) || path.length === 0) {
    throw new Error(`Invalid localized content id: ${id}`);
  }

  return { locale, path };
}

function newestFirst<T extends { data: { pubDate: Date } }>(posts: T[]) {
  return posts.toSorted(
    (first, second) =>
      second.data.pubDate.getTime() - first.data.pubDate.getTime(),
  );
}

export async function getAllBlogPosts(): Promise<BlogPost[]> {
  const posts = await getCollection("blog", ({ data }) => !data.draft);

  return posts.map((post) => {
    const { locale, path } = parseLocaleId(post.id);
    return { ...post, locale, slug: path.join("/") };
  });
}

export async function getBlogPosts(locale: Locale): Promise<BlogPost[]> {
  const posts = await getAllBlogPosts();
  return newestFirst(posts.filter((post) => post.locale === locale));
}

export async function getPostsBySection(
  locale: Locale,
  section: BlogSection,
): Promise<BlogPost[]> {
  const posts = await getBlogPosts(locale);
  return posts.filter((post) => post.data.section === section);
}

export async function getPostsByYear(locale: Locale) {
  const posts = await getBlogPosts(locale);
  return Map.groupBy(posts, (post) => post.data.pubDate.getFullYear());
}

export async function getPostsByTag(locale: Locale) {
  const groups = new Map<BlogTag, BlogPost[]>();
  const posts = await getBlogPosts(locale);

  for (const post of posts) {
    for (const tag of post.data.tags ?? []) {
      const taggedPosts = groups.get(tag) ?? [];
      taggedPosts.push(post);
      groups.set(tag, taggedPosts);
    }
  }

  return groups;
}

export async function getTagSummaries(locale: Locale) {
  const postsByTag = await getPostsByTag(locale);
  return [...postsByTag]
    .map(([tag, posts]) => ({ tag, count: posts.length }))
    .toSorted((first, second) => second.count - first.count);
}

export async function hasBlogPost(locale: Locale, slug: string) {
  const posts = await getAllBlogPosts();
  return posts.some((post) => post.locale === locale && post.slug === slug);
}

export async function getAllMathPosts(): Promise<MathPost[]> {
  const posts = await getCollection(
    "mathCollection",
    ({ data }) => !data.draft,
  );

  return posts.map((post) => {
    const { locale, path } = parseLocaleId(post.id);
    const [category, ...slugParts] = path;

    if (!category || slugParts.length === 0) {
      throw new Error(`Invalid math content id: ${post.id}`);
    }

    return { ...post, locale, category, slug: slugParts.join("/") };
  });
}

export async function getMathPosts(locale: Locale): Promise<MathPost[]> {
  const posts = await getAllMathPosts();
  return newestFirst(posts.filter((post) => post.locale === locale));
}

export async function getMathPostsByCategory(locale: Locale) {
  const posts = await getMathPosts(locale);
  return Map.groupBy(posts, (post) => post.category);
}

export async function hasMathPost(locale: Locale, mathId: string) {
  const posts = await getAllMathPosts();
  return posts.some(
    (post) =>
      post.locale === locale && `${post.category}/${post.slug}` === mathId,
  );
}
