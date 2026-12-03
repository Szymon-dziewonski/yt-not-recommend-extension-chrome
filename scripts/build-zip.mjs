// Packs the extension files into dist/yt-quick-dismiss-v<version>.zip (ready for "Load unpacked" or the Chrome Web Store).
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, rmSync } from 'node:fs';

const FILES = ['manifest.json', 'content.js', 'content.css', 'popup.html', 'popup.js', 'icons', 'LICENSE'];

const { version } = JSON.parse(readFileSync('manifest.json', 'utf8'));
const out = `dist/yt-quick-dismiss-v${version}.zip`;

mkdirSync('dist', { recursive: true });
rmSync(out, { force: true });
execFileSync('zip', ['-r', '-X', out, ...FILES, '-x', '*.DS_Store'], { stdio: 'inherit' });
console.log(out);
