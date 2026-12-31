// Draws the lily sprigs and the share-card ground, with the drawing code of the
// footer's lily bed (docs/v4/mockups/hifi/proof.js), and writes the PNGs that
// the site uses. One-off: run it only to change the art.
//   node docs/v4/florals/build.mjs        (needs Google Chrome)
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const CHROME = process.env.CHROME ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const here = fileURLToPath(new URL('.', import.meta.url));
const assets = join(here, '../../../src/assets/');
const profile = mkdtempSync(join(tmpdir(), 'florals-'));
const dom = execFileSync(CHROME, [
  '--headless=new', '--disable-gpu', '--force-device-scale-factor=1', `--user-data-dir=${profile}`,
  '--virtual-time-budget=4000', '--dump-dom', `file://${join(here, 'sprigs.html')}`,
], { maxBuffer: 1 << 26, stdio: ['ignore', 'pipe', 'ignore'] }).toString();
rmSync(profile, { recursive: true, force: true });

const files = [...dom.matchAll(/<img id="([\w-]+)" src="data:image\/png;base64,([^"]+)"/g)];
if (!files.length) throw new Error('Nothing was drawn.');
for (const [, name, data] of files) {
  writeFileSync(join(assets, `${name}.png`), Buffer.from(data, 'base64'));
  console.log(name, readFileSync(join(assets, `${name}.png`)).length, 'bytes');
}
