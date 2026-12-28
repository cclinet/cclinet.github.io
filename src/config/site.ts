import type { BlogSection } from "@/config/content";

export interface NavigationItem {
  label:
    | "home"
    | "tech"
    | "essays"
    | "tales"
    | "tags"
    | "archives"
    | "friends"
    | "aboutMe";
  href: string;
  section?: BlogSection;
}

export const NAVIGATION_GROUPS = [
  {
    label: "primary",
    items: [
      { label: "home", href: "/" },
      { label: "tech", href: "/posts/tech", section: "tech" },
      { label: "essays", href: "/posts/essays", section: "essays" },
      { label: "tales", href: "/posts/tales", section: "tales" },
    ] satisfies NavigationItem[],
  },
  {
    label: "explore",
    items: [
      { label: "tags", href: "/tags" },
      { label: "archives", href: "/archives" },
    ] satisfies NavigationItem[],
  },
  {
    label: "about",
    items: [
      { label: "friends", href: "/portal" },
      { label: "aboutMe", href: "/about" },
    ] satisfies NavigationItem[],
  },
] as const;

export type NavigationGroupKey = (typeof NAVIGATION_GROUPS)[number]["label"];
export type NavigationItemKey = NavigationItem["label"];

export const SOCIAL_LINKS = [
  { id: "rss", href: "/rss.xml", external: false },
  { id: "github", href: "https://github.com/cclinet", external: true },
  {
    id: "zhihu",
    href: "https://www.zhihu.com/people/probius33",
    external: true,
  },
  {
    id: "travellings",
    href: "https://www.travellings.cn/go.html",
    external: true,
  },
] as const;

export const SITE_LINKS = {
  repository: {
    label: "GitHub",
    href: "https://github.com/cclinet/cclinet.github.io",
  },
  deployment: {
    label: "Cloudflare Pages",
    href: "https://pages.cloudflare.com/",
  },
} as const;

export const SITE_TECH_STACK = [
  {
    link: "https://astro.build",
    name: "astro.js",
    description: "Website Framework",
  },
  {
    link: "https://tailwindcss.com",
    name: "tailwindcss",
    description: "Styling Library",
  },
  {
    link: "https://katex.org",
    name: "katex",
    description: "Mathematical Formulas",
  },
  {
    link: "https://satteri.bruits.org",
    name: "Sätteri",
    description: "Markdown Rendering",
  },
  {
    link: "https://expressive-code.com",
    name: "expressive-code",
    description: "Code Blocks",
  },
] as const;

export const CONTACT_ITEMS = [
  { label: "Matrix", value: "@cclinet:nya.one" },
  { label: "Email", value: "me@cclin.org", href: "mailto:me@cclin.org" },
  {
    label: "Guestbook",
    value: "https://github.com/cclinet/cclinet.github.io/discussions",
    href: "https://github.com/cclinet/cclinet.github.io/discussions",
  },
] as const;

export const FRIEND_LINKS = [
  {
    title: "Arthals' ink",
    description: "所见高山远木，阔云流风；\n所幸岁月盈余，了无拘束。",
    link: "https://arthals.ink/",
    avatar: "https://cdn.arthals.ink/Arthals.png",
  },
  {
    title: "糖菓·部落",
    description: "Never drown the flame of hope",
    link: "https://candinya.com",
    avatar: "https://candinya.com/images/candinya.webp",
  },
] as const;

export const DN42_NODE = {
  asn: "AS4242420066",
  bgp: "IPv6 & IPv4",
  ipv4: "172.20.172.66",
  ipv6: "fd00:c10a:a225::66",
  ipv6LinkLocal: "fe80::66",
  endpointHost: "dn42-tokyo.cclin.top",
  publicKey: "0pUh1kUfiaw8Zwnej/Yi4nHd2nEobIFy5kGpwROwGHw=",
} as const;

export const GISCUS_CONFIG = {
  repo: "cclinet/cclinet.github.io",
  repoId: "R_kgDOLLcf9A",
  category: "Comments",
  categoryId: "DIC_kwDOLLcf9M4DOKTk",
  mapping: "pathname",
  strict: "1",
  reactionsEnabled: "1",
  emitMetadata: "0",
  inputPosition: "top",
  theme: "light",
  loading: "lazy",
} as const;
