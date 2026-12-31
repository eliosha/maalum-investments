import fs from 'node:fs';
import path from 'node:path';

const rootDir = process.cwd();
const distDir = path.join(rootDir, 'dist');
const jsPath = path.join(distDir, 'bundle.js');
const cssPath = path.join(distDir, 'bundle.css');

const jsCode = fs.readFileSync(jsPath, 'utf8').replace(/<\/script/gi, '<\\/script');
const cssCode = fs.existsSync(cssPath) ? fs.readFileSync(cssPath, 'utf8') : '';

const standaloneHtml = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Maalum Investments — Club Maalum Members &amp; Youth</title>
    <meta
      name="description"
      content="Maalum Investments &amp; Club Maalum: Generational wealth stewardship, member investment portal, and next-generation continuity."
    />
    <style>
${cssCode}
    </style>
  </head>
  <body>
    <div id="root"></div>
    <script>
${jsCode}
    </script>
  </body>
</html>
`;

// Write standalone index.html to BOTH repo root (works by double-clicking AND GitHub Pages branch deploy)
// and dist/index.html (works for GitHub Actions Pages deploy)
fs.writeFileSync(path.join(rootDir, 'index.html'), standaloneHtml, 'utf8');
fs.writeFileSync(path.join(distDir, 'index.html'), standaloneHtml, 'utf8');

console.log('Built standalone single-file index.html (ready for direct browser open & GitHub Pages)');
