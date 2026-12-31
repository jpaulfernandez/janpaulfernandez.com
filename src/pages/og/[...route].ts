import { OGImageRoute } from 'astro-og-canvas';
import { getCollection } from 'astro:content';
import { getPublishedThoughts } from '../../lib/thoughts';
import { getProjects, hasPage } from '../../lib/projects';

// Published only — a raw getCollection() here would emit OG cards for drafts at
// guessable /og/<slug>.png URLs, leaking unpublished titles and excerpts.
const thoughts = await getPublishedThoughts();
const gallerySets = await getCollection('gallery');
const tiers = (await getCollection('program')).sort((a, b) => a.data.order - b.data.order);

const pagesObj: Record<string, { title: string; description: string }> = {
  'home': {
    title: 'Paul Fernandez',
    description: 'Technologist from the Philippines — banking, election-night newsrooms, national-scale education, and AI adoption.'
  },
  'about': {
    title: 'About',
    description: 'Who I am, what I care about, and my track record building high-stakes systems.'
  },
  'now': {
    title: 'Now',
    description: 'What I am working on, learning, and focused on right now.'
  },
  'work-with-me': {
    title: 'Work With Me',
    description: 'Three ways to work together, and the AI-Resilient Organisation program.'
  },
  'program': {
    title: 'AI-Resilient Organisation',
    description: 'A vendor-neutral AI program for Philippine organisations, in five tiers.'
  },
  'thoughts': {
    title: 'Writing',
    description: 'Essays and half-formed notes — on technology, money, and psychology.'
  },
  'gallery': {
    title: 'Gallery',
    description: 'Photography — concerts, festivals, places.'
  },
  'projects': {
    title: 'Projects',
    description: "Things I've built, shipped, and tinkered with, indexed by year."
  },
  'colophon': {
    title: 'Colophon',
    description: 'How this site is built — the stack, the type, and the rules it follows.'
  },
  'sitemap': {
    title: 'Sitemap',
    description: 'An overview of all pages, essays, projects, and photo galleries.'
  }
};

thoughts.forEach((post) => {
  pagesObj[post.id] = {
    title: post.data.title,
    description: post.data.excerpt
  };
});

// Each photo set gets its own card. Without these, four pages of photography
// shared as the generic site card, which named none of them.
gallerySets.forEach((set) => {
  pagesObj[`gallery-${set.id}`] = {
    title: set.data.title,
    description: set.data.description ?? 'Photography by Paul Fernandez.'
  };
});

// Each program tier gets its own card, keyed program-<slug>.
tiers.forEach((t) => {
  pagesObj[`program-${t.id}`] = {
    title: t.data.title,
    description: t.data.tagline
  };
});

// Each project page gets its own card, keyed projects-<slug>.
const projectsList = await getProjects();
projectsList.filter(hasPage).forEach((p) => {
  pagesObj[`projects-${p.id}`] = {
    title: p.data.title,
    description: p.data.metaDescription ?? p.data.summary,
  };
});

export const { getStaticPaths, GET } = await OGImageRoute({
  pages: pagesObj,
  getImageOptions: (_path, page) => {
    const pageData = page as { title: string; description: string };

    return {
      title: pageData.title,
      description: pageData.description,
      // Lilies on fatigue-100 over a fatigue edge (docs/v4/florals). The image
      // covers the card; the border is only there to keep the words off them.
      bgImage: { path: './src/assets/og-lilies.png', fit: 'fill' },
      border: { color: [238, 240, 228], width: 240, side: 'inline-end' },
      padding: 60,
      // The header cut of the monogram in ink, as a PNG: the canvas has no SVG.
      logo: { path: './src/assets/logo/jpf-lily-og.png', size: [110] },
      font: {
        title: {
          families: ['Bricolage Grotesque'],
          size: 60,
          weight: 'Bold',
          lineHeight: 1,
          color: [5, 5, 23]                // ink #050517
        },
        description: {
          families: ['Bricolage Grotesque'],
          size: 26,
          color: [74, 74, 92]              // ink-600 #4A4A5C
        }
      },
      // One variable file; the canvas reads its weight axis.
      fonts: [
        './node_modules/@fontsource-variable/bricolage-grotesque/files/bricolage-grotesque-latin-standard-normal.woff2'
      ]
    };
  }
});
