// Build script: copies the site into dist/, minifying HTML, CSS and JS.
// Source files in the repo stay readable; only dist/ is deployed.
import { promises as fs } from 'node:fs';
import path from 'node:path';
import { minify as minifyHtml } from 'html-minifier-terser';
import { minify as minifyJs } from 'terser';
import CleanCSS from 'clean-css';

const ROOT = process.cwd();
const OUT = path.join(ROOT, 'dist');

// Never walk into these folders, and never publish these build-only files.
const SKIP_DIRS = new Set(['.git', 'node_modules', 'dist', '.vercel', '.github', '.vscode', '.claude']);
const SKIP_FILES = new Set(['package.json', 'package-lock.json', 'build.mjs', '.gitignore', 'vercel.json']);
const SKIP_EXT = new Set(['.md']);

const HTML_OPTIONS = {
  collapseWhitespace: true,
  conservativeCollapse: true, // keep one space between inline elements so layout can't shift
  removeComments: true,
  collapseBooleanAttributes: true,
  removeScriptTypeAttributes: true,
  removeStyleLinkTypeAttributes: true,
  useShortDoctype: true,
  minifyCSS: { level: 1 },
  minifyJS: { compress: true, mangle: true },
};

const cleanCss = new CleanCSS({ level: 1 });

async function walk(dir) {
  const entries = await fs.readdir(dir, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (!SKIP_DIRS.has(entry.name)) files.push(...(await walk(full)));
    } else if (entry.isFile()) {
      const isRoot = dir === ROOT;
      if (isRoot && SKIP_FILES.has(entry.name)) continue;
      if (SKIP_EXT.has(path.extname(entry.name).toLowerCase())) continue;
      files.push(full);
    }
  }
  return files;
}

async function processFile(src) {
  const rel = path.relative(ROOT, src);
  const dest = path.join(OUT, rel);
  await fs.mkdir(path.dirname(dest), { recursive: true });

  const ext = path.extname(src).toLowerCase();
  const name = path.basename(src).toLowerCase();

  if (ext === '.html' || ext === '.htm') {
    const input = await fs.readFile(src, 'utf8');
    const output = await minifyHtml(input, HTML_OPTIONS);
    await fs.writeFile(dest, output);
    return { rel, before: Buffer.byteLength(input), after: Buffer.byteLength(output) };
  }

  if (ext === '.css' && !name.endsWith('.min.css')) {
    const input = await fs.readFile(src, 'utf8');
    const result = cleanCss.minify(input);
    if (result.errors.length) throw new Error(result.errors.join('\n'));
    await fs.writeFile(dest, result.styles);
    return { rel, before: Buffer.byteLength(input), after: Buffer.byteLength(result.styles) };
  }

  if (ext === '.js' && !name.endsWith('.min.js')) {
    const input = await fs.readFile(src, 'utf8');
    const result = await minifyJs(input, {
      compress: true,
      mangle: { toplevel: false }, // keep global names unchanged
      format: { comments: false },
    });
    await fs.writeFile(dest, result.code);
    return { rel, before: Buffer.byteLength(input), after: Buffer.byteLength(result.code) };
  }

  // Images, videos, favicons, og-image, robots.txt, sitemap.xml, etc.: copy byte for byte.
  await fs.copyFile(src, dest);
  return null;
}

async function main() {
  await fs.rm(OUT, { recursive: true, force: true });
  await fs.mkdir(OUT, { recursive: true });

  const files = await walk(ROOT);
  let copied = 0;
  for (const file of files) {
    let stat;
    try {
      stat = await processFile(file);
    } catch (err) {
      console.error(`\nFailed to process ${path.relative(ROOT, file)}:\n${err.message || err}`);
      process.exit(1);
    }
    if (stat) {
      const pct = ((1 - stat.after / stat.before) * 100).toFixed(1);
      console.log(`minified  ${stat.rel.padEnd(34)} ${stat.before} -> ${stat.after} bytes (-${pct}%)`);
    } else {
      copied++;
    }
  }
  console.log(`copied    ${copied} other file(s) unchanged`);
  console.log(`done      ${files.length} file(s) written to dist/`);
}

main();
