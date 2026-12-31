import type { ReactNode } from 'react';
import privacy from '../../packages/oneclient_core/assets/privacy.md?raw';
import terms from '../../packages/oneclient_core/assets/terms.md?raw';
import { Download } from './pages/Download';
import { Features } from './pages/Features';
import { Home } from './pages/Home';
import { Legal } from './pages/Legal';
import { NotFound } from './pages/NotFound';
import { Questions } from './pages/Questions';

export type Page = { path: string; title: string; description: string; element: ReactNode };

export const SITE = 'https://kelpieclient.sentinal-dev.co.uk';

export const pages: Page[] = [
  {
    path: '/',
    title: 'Kelpie Client: a Minecraft launcher with mods set up for you',
    description:
      'Kelpie Client is a free, open source launcher for Minecraft: Java Edition. Sign in with your Microsoft account, pick a version and play with mods already set up.',
    element: <Home />,
  },
  {
    path: '/features',
    title: 'Features: Kelpie Client',
    description:
      'Ready-made instances, mods from Modrinth and CurseForge, imports from other launchers, Java downloads and themes.',
    element: <Features />,
  },
  {
    path: '/download',
    title: 'Download: Kelpie Client',
    description: 'When Kelpie Client will be available, what you need to run it, and how to build it yourself.',
    element: <Download />,
  },
  {
    path: '/questions',
    title: 'Questions: Kelpie Client',
    description: 'Answers about signing in, your Microsoft account, cost, mods and who makes Kelpie Client.',
    element: <Questions />,
  },
  {
    path: '/terms',
    title: 'Terms: Kelpie Client',
    description: 'The terms for using Kelpie Client.',
    element: <Legal markdown={terms} />,
  },
  {
    path: '/privacy',
    title: 'Privacy: Kelpie Client',
    description: 'What Kelpie Client stores on your computer and which services it connects to.',
    element: <Legal markdown={privacy} />,
  },
];

export const notFound: Page = {
  path: '*',
  title: 'Page not found: Kelpie Client',
  description: 'This page does not exist.',
  element: <NotFound />,
};
