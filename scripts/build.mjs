import { copyFile, mkdir, mkdtemp, rename, rm, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { scanMusic } from './music-library.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const source = path.join(root, 'site');
const output = path.join(root, 'dist');
const files = [
  'index.html', 'style.css', 'favicon.svg', 'Resume.pdf',
  'boot.js', 'content.js', 'desktop.js', 'illustrations.js', 'player.js',
  'selection.js', 'terminal.js', 'theme.js', 'wallpaper.js', 'windows.js'
];

const args = process.argv.slice(2);
if (args.length && (args.length !== 1 || args[0] !== '--include-media')) {
  throw new Error('Usage: npm run build [-- --include-media]');
}

const tracks = args.length ? await scanMusic(path.join(source, 'music', 'songs')) : [];
const staging = await mkdtemp(path.join(root, 'dist-build-'));
try {
  for (const file of files) {
    await copyFile(path.join(source, file), path.join(staging, file));
  }
  await mkdir(path.join(staging, 'music', 'songs'), { recursive: true });
  const media = new Set(tracks.flatMap(track => [track.src, track.cover]).filter(Boolean));
  for (const asset of media) {
    const filename = decodeURIComponent(asset.slice('./music/songs/'.length));
    await copyFile(path.join(source, 'music', 'songs', filename), path.join(staging, 'music', 'songs', filename));
  }
  await writeFile(path.join(staging, 'music', 'playlist.json'), JSON.stringify(tracks, null, 2) + '\n');
  await rm(output, { recursive: true, force: true });
  await rename(staging, output);
} finally {
  await rm(staging, { recursive: true, force: true });
}

console.log(`Built dist/ with ${tracks.length} music tracks.`);
