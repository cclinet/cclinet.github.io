import { getTagSlug } from "@/config/content";
import { type Locale, defaultLocale, locales } from "@/i18n/config";
import { getLocalizedPath, stripLocalePrefix } from "@/i18n/utils";
import { getPostsByTag, hasBlogPost, hasMathPost } from "@/lib/content";

export const LOCALE_TAGS = {
  zh: "zh-CN",
  en: "en-US",
} as const satisfies Record<Locale, string>;

export interface ResolvedLocaleRoute {
  href: string;
  isExactMatch: boolean;
}

export async function resolveLocalizedRoute(
  pathname: string,
  currentLocale: Locale,
  targetLocale: Locale,
): Promise<ResolvedLocaleRoute> {
  const pathWithoutLocale = stripLocalePrefix(pathname, currentLocale);

  if (targetLocale === currentLocale) {
    return {
      href: getLocalizedPath(targetLocale, pathWithoutLocale),
      isExactMatch: true,
    };
  }

  const normalizedPath = pathWithoutLocale.replace(/\/$/, "");

  if (normalizedPath === "/404" || normalizedPath === "/404.html") {
    return {
      href: getLocalizedPath(targetLocale, "/"),
      isExactMatch: false,
    };
  }

  const postMatch = normalizedPath.match(/^\/posts\/(.+)$/);
  if (postMatch?.[1] && postMatch[1] !== "tech") {
    const exists = await hasBlogPost(targetLocale, postMatch[1]);
    return {
      href: getLocalizedPath(targetLocale, exists ? pathWithoutLocale : "/"),
      isExactMatch: exists,
    };
  }

  const mathMatch = normalizedPath.match(/^\/math\/(.+)$/);
  if (mathMatch?.[1]) {
    const exists = await hasMathPost(targetLocale, mathMatch[1]);
    return {
      href: getLocalizedPath(
        targetLocale,
        exists ? pathWithoutLocale : "/math/",
      ),
      isExactMatch: exists,
    };
  }

  const tagMatch = normalizedPath.match(/^\/tags\/([^/]+)$/);
  if (tagMatch?.[1]) {
    const targetTags = await getPostsByTag(targetLocale);
    const exists = [...targetTags.keys()].some(
      (tag) => getTagSlug(tag) === tagMatch[1],
    );
    return {
      href: getLocalizedPath(
        targetLocale,
        exists ? pathWithoutLocale : "/tags/",
      ),
      isExactMatch: exists,
    };
  }

  return {
    href: getLocalizedPath(targetLocale, pathWithoutLocale),
    isExactMatch: true,
  };
}

export async function getAlternateLocaleLinks(
  pathname: string,
  currentLocale: Locale,
): Promise<Array<{ hreflang: string; href: string }>> {
  const normalized = pathname.replace(/\/$/, "");
  if (normalized === "/404" || normalized === "/404.html") {
    return [];
  }

  const resolved = await Promise.all(
    locales.map(async (locale) => ({
      locale,
      ...(await resolveLocalizedRoute(pathname, currentLocale, locale)),
    })),
  );

  const exactMatches = resolved.filter((entry) => entry.isExactMatch);
  const links: Array<{ hreflang: string; href: string }> = exactMatches.map(
    ({ locale, href }) => ({
      hreflang: LOCALE_TAGS[locale],
      href,
    }),
  );

  const defaultMatch = exactMatches.find(
    (entry) => entry.locale === defaultLocale,
  );
  if (defaultMatch) {
    links.push({
      hreflang: "x-default",
      href: defaultMatch.href,
    });
  }

  return links;
}
