import {themes as prismThemes} from 'prism-react-renderer';
import type {Config} from '@docusaurus/types';
import type * as Preset from '@docusaurus/preset-classic';
import type {Options as DocsOptions} from '@docusaurus/plugin-content-docs';
import {existsSync, readFileSync} from 'node:fs';
import path from 'node:path';
import {buildReference, metadataPath} from './scripts/env-reference.mjs';

const repoUrl = 'https://github.com/cvillarr23/fantasy-project';

// `title` and `description` make up a section's landing page when a repo's docs have no index page.
const repositories = [
  {
    id: 'core', name: 'fantasy-core-pipeline', branch: 'main', label: 'Core', title: 'Core pipeline',
    description: 'The FastAPI service, ingestion, scoring and optimization, and the queues it publishes to the worker.',
  },
  {
    id: 'worker', name: 'fantasy-browser-worker', branch: 'main', label: 'Worker', title: 'Browser worker',
    description: 'The bots that consume core\'s queues and read from and write to ESPN.',
  },
  {
    id: 'ui', name: 'fantasy-web-ui', branch: 'master', label: 'UI', title: 'Web UI',
    description: 'The React web UI: user guide, developer guide and component library.',
  },
  {
    id: 'infra', name: 'fantasy-infra', branch: 'main', label: 'Infra', title: 'Infrastructure',
    description: 'The Helm chart, job catalog, secrets and operations runbooks.',
  },
];

const repoDocsSource = (repo: (typeof repositories)[number]) =>
  path.resolve(process.env.FANTASY_DOCS_ROOT ?? '..', repo.name, 'docs');
const repoDocsAvailable = (repo: (typeof repositories)[number]) =>
  process.env.FANTASY_DOCS_SITE_ONLY !== 'true' && existsSync(repoDocsSource(repo));

// A placeholder section is a single index page, so every link into that
// repo's docs breaks. Local runs without sibling checkouts use warnings;
// CI requires every public source checkout and fails on broken links.
const brokenLinkSeverity = repositories.every(repoDocsAvailable) ? 'throw' : 'warn';

const repoDocsPlugins: NonNullable<Config['plugins']> = repositories.map((repo) => {
  const source = repoDocsSource(repo);
  const available = repoDocsAvailable(repo);
  if (!available && process.env.FANTASY_DOCS_REQUIRED === 'true') {
    throw new Error(`Missing ${source}. Check the repository checkouts.`);
  }
  if (!available) console.warn(`Using local placeholder for ${repo.name}; checkout its docs to see the full section.`);
  return ['@docusaurus/plugin-content-docs', {
    id: repo.id,
    path: available ? source : `repo-docs-fallback/${repo.id}`,
    routeBasePath: repo.id,
    sidebarPath: './sidebars.ts',
    sidebarItemsGenerator: async (args) => {
      const generated = await args.defaultSidebarItemsGenerator(args);
      // The web-ui Storybook build is copied to /ui/components/ after the site build
      // (scripts/add-ui-components.mjs). pathname:// makes it a plain link to that static
      // directory rather than a client-side route.
      const items = repo.id === 'ui'
        ? [...generated, {type: 'link' as const, label: 'Component library', href: 'pathname:///ui/components/'}]
        : generated;
      // Repos without an index page still need a landing route for site navigation.
      if (available && !['index.md', 'index.mdx'].some((file) => existsSync(path.join(source, file)))) {
        return [{
          type: 'category',
          label: repo.title,
          link: {type: 'generated-index', slug: '/', title: repo.title, description: repo.description},
          items,
        }];
      }
      return items;
    },
    exclude: ['**/superpowers/**', '**/plans/**', '**/working-notes/**'],
    editUrl: ({docPath}: {docPath: string}) => available
      ? `https://github.com/cvillarr23/${repo.name}/edit/${repo.branch}/docs/${docPath}`
      : `${repoUrl}/edit/main/repo-docs-fallback/${repo.id}/${docPath}`,
    showLastUpdateTime: available,
  } satisfies DocsOptions];
});

// The core API explorer is generated from core's docs/openapi.json (see
// scripts/gen-core-api.mjs) into a gitignored folder and served under /core/api.
const coreApiPlugins: NonNullable<Config['plugins']> = [
  ['@docusaurus/plugin-content-docs', {
    id: 'core-api',
    path: 'generated/core-api',
    routeBasePath: 'core/api',
    sidebarPath: './sidebars-core-api.ts',
    docItemComponent: '@theme/ApiItem',
  } satisfies DocsOptions],
  ['docusaurus-plugin-openapi-docs', {
    id: 'openapi',
    docsPluginId: 'core-api',
    config: {
      core: {
        specPath: 'generated/core-api-spec.json',
        outputDir: 'generated/core-api/endpoints',
        sidebarOptions: {groupPathsBy: 'tag', categoryLinkSource: 'tag'},
        // The explorer is a static reference; live calls go to the API's own /docs page.
        hideSendButton: true,
      },
    },
  }],
];

const config: Config = {
  title: 'Fantasy Project',
  tagline: 'Install, configure, run and extend the fantasy-* services',
  favicon: 'img/favicon.ico',

  future: {
    v4: true,
  },

  url: 'https://fantasy-docs.roo-net.cc',
  baseUrl: '/',

  organizationName: 'cvillarr23',
  projectName: 'fantasy-project',

  onBrokenLinks: brokenLinkSeverity,
  onBrokenAnchors: brokenLinkSeverity,

  i18n: {
    defaultLocale: 'en',
    locales: ['en'],
  },

  markdown: {
    mermaid: true,
    // Plain .md files parse as CommonMark rather than MDX, so stray braces and
    // angle brackets in docs (ours and, later, other repos') don't break the build.
    format: 'detect',
    hooks: {
      onBrokenMarkdownLinks: 'throw',
    },
  },

  themes: [
    '@docusaurus/theme-mermaid',
    'docusaurus-theme-openapi-docs',
    [
      '@easyops-cn/docusaurus-search-local',
      {
        hashed: true,
        docsRouteBasePath: ['/', ...repositories.map((repo) => `/${repo.id}`)],
        indexBlog: false,
        highlightSearchTermsOnTargetPage: true,
      },
    ],
  ],

  presets: [
    [
      'classic',
      {
        docs: {
          // Docs-only site: the docs are the home page.
          routeBasePath: '/',
          sidebarPath: './sidebars.ts',
          editUrl: `${repoUrl}/edit/main/`,
          showLastUpdateTime: true,
        },
        blog: false,
        theme: {
          customCss: './src/css/custom.css',
        },
      } satisfies Preset.Options,
    ],
  ],

  plugins: [
    ...repoDocsPlugins,
    ...coreApiPlugins,
    function queueContracts() {
      const specPath = path.resolve(process.env.FANTASY_DOCS_ROOT ?? '..', 'fantasy-core-pipeline/docs/asyncapi.yaml');
      return {
        name: 'queue-contracts',
        getPathsToWatch: () => [specPath],
        async loadContent() {
          return process.env.FANTASY_DOCS_SITE_ONLY !== 'true' && existsSync(specPath)
            ? readFileSync(specPath, 'utf8') : null;
        },
        async contentLoaded({content, actions}) {
          actions.setGlobalData({schema: content});
        },
      };
    },
    // Renders docs/reference/env-vars.yaml with where each variable is read, and checks
    // it against the source checkouts (scripts/env-reference.mjs).
    function envReference() {
      const root = path.resolve(process.env.FANTASY_DOCS_ROOT ?? '..');
      return {
        name: 'env-reference',
        getPathsToWatch: () => [metadataPath],
        async loadContent() {
          const reference = buildReference(root, {scanRepos: process.env.FANTASY_DOCS_SITE_ONLY !== 'true'});
          if (reference.problems.length > 0) {
            const message = `Environment variable reference is out of date (docs/reference/env-vars.yaml):\n${reference.problems.map((p) => `  - ${p}`).join('\n')}`;
            if (process.env.FANTASY_DOCS_REQUIRED === 'true') throw new Error(message);
            console.warn(message);
          }
          return reference;
        },
        async contentLoaded({content, actions}) {
          actions.setGlobalData(content);
        },
      };
    },
  ],

  themeConfig: {
    colorMode: {
      respectPrefersColorScheme: true,
    },
    navbar: {
      title: 'Fantasy Project',
      items: [
        {
          type: 'docSidebar',
          sidebarId: 'docs',
          position: 'left',
          label: 'Docs',
        },
        ...repositories.map((repo) => ({
          type: 'docSidebar' as const,
          docsPluginId: repo.id,
          sidebarId: 'docs',
          position: 'left' as const,
          label: repo.label,
        })),
        {
          href: repoUrl,
          label: 'GitHub',
          position: 'right',
        },
      ],
    },
    footer: {
      style: 'dark',
      links: [
        {
          title: 'Repositories',
          items: [
            {label: 'fantasy-core-pipeline', href: 'https://github.com/cvillarr23/fantasy-core-pipeline'},
            {label: 'fantasy-browser-worker', href: 'https://github.com/cvillarr23/fantasy-browser-worker'},
            {label: 'fantasy-web-ui', href: 'https://github.com/cvillarr23/fantasy-web-ui'},
            {label: 'fantasy-infra', href: 'https://github.com/cvillarr23/fantasy-infra'},
          ],
        },
        {
          title: 'Project',
          items: [
            {label: 'fantasy-project', href: repoUrl},
            {label: 'Contributing', to: '/contributing/'},
          ],
        },
        {
          title: 'About',
          items: [
            {label: 'Disclaimer and scope', to: '/disclaimer'},
            {label: 'Licensing', to: '/contributing/licensing'},
          ],
        },
      ],
    },
    prism: {
      theme: prismThemes.github,
      darkTheme: prismThemes.dracula,
      additionalLanguages: ['bash', 'json', 'yaml', 'python'],
    },
  } satisfies Preset.ThemeConfig,
};

export default config;
