import { copyFile, mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import { extname, join } from 'node:path';

const mime = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
};
const assets = {};

async function collect(directory, prefix = '') {
  const entries = await readdir(directory, { withFileTypes: true });
  for (const entry of entries) {
    const filename = join(directory, entry.name);
    const path = prefix + '/' + entry.name;
    const type = mime[extname(filename)];
    if (entry.isDirectory()) {
      await collect(filename, path);
    } else if (type) {
      assets[path] = [type, (await readFile(filename)).toString('base64')];
    }
  }
}

await collect('out');
if (!assets['/index.html']) throw new Error('Execute a exportação do Next.js antes de empacotar o Worker.');
assets['/'] = assets['/index.html'];
await mkdir('dist/server', { recursive: true });
await mkdir('dist/.openai', { recursive: true });
await copyFile('.openai/hosting.json', 'dist/.openai/hosting.json');

const handler = await readFile('worker/build-ai.mjs', 'utf8');
const worker = await readFile('worker/index.mjs', 'utf8');
await writeFile('dist/server/index.js', 'const assets = ' + JSON.stringify(assets) + ';\n' + handler + '\n' + worker);
