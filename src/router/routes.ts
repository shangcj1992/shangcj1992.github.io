import { lazy, type ComponentType, type LazyExoticComponent } from 'react';

export interface RouteConfig {
  key: string;
  path: string;
  aliases?: string[];
  title: string;
  component: LazyExoticComponent<ComponentType>;
}

export const APP_NAVIGATE_EVENT = 'app:navigate';

export const ROUTES: RouteConfig[] = [
  {
    key: 'home',
    path: '/',
    title: '星光礼物盒 · Starlight Moments',
    component: lazy(() => import('../pages/home')),
  },
  {
    key: 'christmas',
    path: '/christmas',
    title: '星辰圣诞夜 · 3D 粒子奇境 | Starlight Christmas',
    component: lazy(() => import('../pages/christmas')),
  },
  {
    key: 'welcome',
    path: '/welcome',
    title: '归途专列 · 等琪琪宝贝回家',
    component: lazy(() => import('../pages/welcome')),
  },
  {
    key: 'eat',
    path: '/eat',
    title: '今天吃什么 · 美食盲盒',
    component: lazy(() => import('../pages/Eat')),
  },
];

export interface ParsedLocation {
  path: string;
  search: string;
}

export function normalizePathname(rawPath: string): string {
  let normalized = rawPath.trim().toLowerCase();
  if (!normalized || normalized === '/') {
    return '/';
  }
  if (!normalized.startsWith('/')) {
    normalized = `/${normalized}`;
  }
  if (normalized.length > 1 && normalized.endsWith('/')) {
    normalized = normalized.slice(0, -1);
  }
  return normalized;
}

function mergeSearch(baseSearch: string, extraSearch: string): string {
  const params = new URLSearchParams(baseSearch);
  const extraParams = new URLSearchParams(extraSearch);
  extraParams.forEach((value, key) => {
    params.set(key, value);
  });
  const str = params.toString();
  return str ? `?${str}` : '';
}

/**
 * 读取当前浏览器地址；若检测到历史 `#/...` 格式链接，自动规范化并替换为干净路径。
 */
export function parseCurrentLocation(): ParsedLocation {
  const rawHash = window.location.hash;
  if (rawHash.startsWith('#/')) {
    const withoutHash = rawHash.slice(1);
    const queryIdx = withoutHash.indexOf('?');
    const hashPath = queryIdx >= 0 ? withoutHash.slice(0, queryIdx) : withoutHash;
    const hashSearch = queryIdx >= 0 ? withoutHash.slice(queryIdx) : '';

    const normalizedPath = normalizePathname(hashPath);
    const mergedSearch = mergeSearch(window.location.search, hashSearch);
    window.history.replaceState(null, '', `${normalizedPath}${mergedSearch}`);
    return { path: normalizedPath, search: mergedSearch };
  }

  const normalizedPath = normalizePathname(window.location.pathname);
  if (window.location.pathname !== normalizedPath) {
    window.history.replaceState(
      null,
      '',
      `${normalizedPath}${window.location.search}${window.location.hash}`
    );
  }

  return {
    path: normalizedPath,
    search: window.location.search,
  };
}

export function resolveRoute(rawPath: string): RouteConfig | null {
  const path = normalizePathname(rawPath);
  for (const route of ROUTES) {
    if (route.path === path || route.aliases?.includes(path)) {
      return route;
    }
  }
  return null;
}

export function navigateTo(rawTarget: string): void {
  const cleaned = rawTarget.startsWith('#') ? rawTarget.slice(1) : rawTarget;
  const queryIdx = cleaned.indexOf('?');
  const rawPath = queryIdx >= 0 ? cleaned.slice(0, queryIdx) : cleaned;
  const search = queryIdx >= 0 ? cleaned.slice(queryIdx) : '';
  const targetPath = normalizePathname(rawPath);
  const nextUrl = `${targetPath}${search}`;

  if (`${window.location.pathname}${window.location.search}` !== nextUrl) {
    window.history.pushState(null, '', nextUrl);
  }
  window.dispatchEvent(new CustomEvent(APP_NAVIGATE_EVENT));
}
