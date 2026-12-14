import { defineConfig, svgoOptimizer } from "astro/config";

import { napiImageService } from "@astrojs/image-napi";
import { satteri } from "@astrojs/markdown-satteri";
import mdx from "@astrojs/mdx";
import sitemap from "@astrojs/sitemap";
import { pluginLineNumbers } from "@expressive-code/plugin-line-numbers";
import tailwindcss from "@tailwindcss/vite";
import expressiveCode from "satteri-expressive-code";
import { satteriKatex } from "satteri-katex";

import { defaultLocale, locales } from "./src/i18n/config.ts";

// https://astro.build/config
export default defineConfig({
  site: "https://cclin.org",
  server: {
    host: true,
  },
  vite: {
    plugins: [tailwindcss()],
  },
  integrations: [
    mdx(),
    sitemap({
      i18n: {
        defaultLocale,
        locales: {
          zh: "zh-CN",
          en: "en-US",
        },
      },
    }),
  ],
  markdown: {
    processor: satteri({
      features: {
        directive: true,
        math: true,
        headingAttributes: true,
      },
      mdastPlugins: [satteriKatex()],
      hastPlugins: [
        expressiveCode({
          defaultProps: { wrap: true },
          themes: ["catppuccin-latte"],
          emitExternalStylesheet: true,
          plugins: [pluginLineNumbers()],
        }),
      ],
    }),
  },
  image: {
    service: napiImageService(),
    responsiveImages: true,
    layout: "constrained",
    dangerouslyProcessSVG: true,
  },
  i18n: {
    locales,
    defaultLocale,
  },
  experimental: {
    chromeDevtoolsWorkspace: true,
    svgOptimizer: svgoOptimizer(),
  },
});
