export const ALLOWED_TAGS = [
  "Quant",
  "NLP",
  "LLM",
  "Machine Learning",
  "C++",
  "Python",
  "Linux",
  "Distributed Systems",
  "Recommendation System",
  "Nanobind",
  "Personal",
  "Agent",
  "Math",
] as const;

export type BlogTag = (typeof ALLOWED_TAGS)[number];

export const TAG_SLUGS = {
  Quant: "quant",
  NLP: "nlp",
  LLM: "llm",
  "Machine Learning": "machine-learning",
  "C++": "cpp",
  Python: "python",
  Linux: "linux",
  "Distributed Systems": "distributed-systems",
  "Recommendation System": "recommendation-system",
  Nanobind: "nanobind",
  Personal: "personal",
  Agent: "agent",
  Math: "math",
} as const satisfies Record<BlogTag, string>;

export function getTagSlug(tag: BlogTag): string {
  return TAG_SLUGS[tag];
}

export const BLOG_SECTIONS = ["tech", "personal"] as const;
export type BlogSection = (typeof BLOG_SECTIONS)[number];
