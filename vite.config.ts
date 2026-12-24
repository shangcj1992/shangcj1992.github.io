import fs from 'node:fs';
import path from 'node:path';
import react from '@vitejs/plugin-react';
import { defineConfig, type Plugin } from 'vite';

interface StaticRouteEntry {
  dir: string;
  title: string;
}

const STATIC_ROUTE_ENTRIES: StaticRouteEntry[] = [
  {
    dir: 'christmas',
    title: '星辰圣诞夜 · 3D 粒子奇境 | Starlight Christmas',
  },
  {
    dir: 'welcome',
    title: '归途专列 · 等琪琪宝贝回家',
  },
  {
    dir: 'eat',
    title: '今天吃什么 · 美食盲盒',
  },
];

/**
 * 为各干净路径生成独立目录入口，使 GitHub Pages 直接返回 HTTP 200 及对应页面标题。
 */
function staticRouteEntriesPlugin(): Plugin {
  let outDir = 'dist';

  return {
    name: 'static-route-entries',
    configResolved(config) {
      outDir = config.build.outDir;
    },
    closeBundle() {
      const distPath = path.resolve(process.cwd(), outDir);
      const indexFile = path.join(distPath, 'index.html');
      if (!fs.existsSync(indexFile)) return;

      const baseHtml = fs.readFileSync(indexFile, 'utf-8');
      for (const entry of STATIC_ROUTE_ENTRIES) {
        const targetDir = path.join(distPath, entry.dir);
        fs.mkdirSync(targetDir, { recursive: true });
        const customHtml = baseHtml.replace(
          /<title>.*?<\/title>/,
          `<title>${entry.title}</title>`
        );
        fs.writeFileSync(path.join(targetDir, 'index.html'), customHtml, 'utf-8');
      }
    },
  };
}

// https://vite.dev/config/
export default defineConfig({
  base: '/',
  plugins: [react(), staticRouteEntriesPlugin()],
});
