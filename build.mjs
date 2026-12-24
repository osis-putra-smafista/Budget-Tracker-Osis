import { cp, mkdir, rm } from 'node:fs/promises';

await rm('dist', {
  recursive: true,
  force: true
});

await mkdir('dist', {
  recursive: true
});


for (const file of [
  'index.html',
  'style.css',
  'script.js',
  'robots.txt',
  'llms.txt',
  'panduan.md',
  '_headers'
]) {
  await cp(
    file,
    `dist/${file}`
  );
}


await cp(
  'assets',
  'dist/assets',
  {
    recursive: true
  }
);


await cp(
  '.well-known',
  'dist/.well-known',
  {
    recursive: true
  }
);


console.log('Build berhasil!');