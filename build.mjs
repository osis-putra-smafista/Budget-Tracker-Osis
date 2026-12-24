import { cp, mkdir, readFile, writeFile } from 'node:fs/promises';

function minifyCss(source) {
  let output = '';
  let buffer = '';
  let quote = null;
  let index = 0;

  const flush = () => {
    let part = buffer.replace(/\/\*[\s\S]*?\*\//g, '');
    part = part.replace(/\s+/g, ' ');
    part = part.replace(/\s*([{};:,])\s*/g, '$1');
    part = part.replace(/;}/g, '}');
    output += part;
    buffer = '';
  };

  while (index < source.length) {
    const char = source[index];

    if (quote) {
      buffer += char;
      if (char === '\\') {
        buffer += source[index + 1] ?? '';
        index += 2;
        continue;
      }
      if (char === quote) {
        quote = null;
      }
      index += 1;
      continue;
    }

    if (char === '"' || char === "'") {
      flush();
      quote = char;
      output += char;
      index += 1;
      continue;
    }

    buffer += char;
    index += 1;
  }

  flush();
  return output.trim();
}

function minifyJs(source) {
  let output = '';
  let quote = null;
  let index = 0;

  while (index < source.length) {
    const char = source[index];
    const next = source[index + 1];

    if (quote) {
      output += char;
      if (char === '\\') {
        output += next ?? '';
        index += 2;
        continue;
      }
      if (char === quote) {
        quote = null;
      }
      index += 1;
      continue;
    }

    if (char === "'" || char === '"' || char === '`') {
      quote = char;
      output += char;
      index += 1;
      continue;
    }

    if (char === '/' && next === '/') {
      while (index < source.length && source[index] !== '\n') {
        index += 1;
      }
      continue;
    }

    if (char === '/' && next === '*') {
      index += 2;
      while (
        index < source.length &&
        !(source[index] === '*' && source[index + 1] === '/')
      ) {
        index += 1;
      }
      index += 2;
      output += '\n';
      continue;
    }

    output += char;
    index += 1;
  }

  return output
    .split(/\r?\n/)
    .map(line => line.trim())
    .filter(Boolean)
    .join('\n') + '\n';
}

await mkdir('dist', {
  recursive: true
});


const [html, css, js] = await Promise.all([
  readFile('index.html', 'utf8'),
  readFile('style.css', 'utf8'),
  readFile('script.js', 'utf8')
]);


const minifiedCss = minifyCss(css);
const minifiedJs = minifyJs(js).replace(/<\/script/gi, '<\\/script');
const withInlineCss = html.replace(
  /<link\s+rel="stylesheet"\s+href="style\.css"\s*>/,
  `<style>${minifiedCss}</style>`
);
const inlinedHtml = withInlineCss.replace(
  /<script\s+src="script\.js"\s+defer><\/script>/,
  `<script>${minifiedJs}</script>`
);

if (withInlineCss === html || inlinedHtml === withInlineCss) {
  throw new Error('Tag stylesheet atau script tidak ditemukan di index.html');
}


await writeFile('dist/index.html', inlinedHtml);


for (const file of [
  'robots.txt',
  'llms.txt',
  'panduan.md',
  '_headers'
]) {
  await cp(file, `dist/${file}`);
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
