import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { defineConfig, type Plugin } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';

const contentDir = resolve(import.meta.dirname, 'src/content');

/** index.html의 `<!-- @include 파일명 -->`을 src/content의 단원 HTML로 바꾼다. */
function includeContent(): Plugin {
  return {
    name: 'include-content',
    transformIndexHtml: {
      order: 'pre',
      handler: (html) =>
        html.replace(/<!-- @include (\S+) -->/g, (_, file: string) =>
          readFileSync(resolve(contentDir, file), 'utf8').trim(),
        ),
    },
    configureServer(server) {
      server.watcher.add(contentDir);
      server.watcher.on('change', (path) => {
        if (path.startsWith(contentDir)) server.ws.send({ type: 'full-reload' });
      });
    },
  };
}

// 결과물을 HTML 한 파일로 묶어 서버나 인터넷 없이도 열 수 있게 한다.
export default defineConfig({
  base: './',
  plugins: [includeContent(), viteSingleFile()],
});
