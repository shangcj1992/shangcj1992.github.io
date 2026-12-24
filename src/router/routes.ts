import { lazy, type ComponentType, type LazyExoticComponent } from 'react';

export interface RouteConfig {
  key: string;
  path: string;
  aliases?: string[];
  title: string;
  component: LazyExoticComponent<ComponentType>;
}

export const ROUTES: RouteConfig[] = [
  {
    key: 'christmas',
    path: '/',
    aliases: ['/christmas'],
    title: '星辰圣诞夜 · 3D 粒子奇境 | Starlight Christmas',
    component: lazy(() => import('../pages/christmas')),
  },
  {
    key: 'welcome',
    path: '/welcome',
    title: '归途专列 · 等琪琪宝贝回家',
    component: lazy(() => import('../pages/welcome')),
  },
];

export interface ParsedHashLocation {
  path: string;
  search: string;
}

export function parseHashLocation(rawHash: string): ParsedHashLocation {
  const withoutHash = rawHash.startsWith('#') ? rawHash.slice(1) : rawHash;
  const queryIdx = withoutHash.indexOf('?');
  const rawPath = queryIdx >= 0 ? withoutHash.slice(0, queryIdx) : withoutHash;
  const search = queryIdx >= 0 ? withoutHash.slice(queryIdx) : '';

  let normalized = rawPath.trim();
  if (!normalized || normalized === '/') {
    normalized = '/';
  } else {
    if (!normalized.startsWith('/')) {
      normalized = `/${normalized}`;
    }
    if (normalized.length > 1 && normalized.endsWith('/')) {
      normalized = normalized.slice(0, -1);
    }
  }

  return { path: normalized, search };
}

export function resolveRoute(path: string): RouteConfig | null {
  for (const route of ROUTES) {
    if (route.path === path || route.aliases?.includes(path)) {
      return route;
    }
  }
  return null;
}

export function navigateTo(path: string): void {
  const target = path.startsWith('#') ? path : `#${path.startsWith('/') ? path : `/${path}`}`;
  window.location.hash = target;
}
