import fs from 'fs-extra';
import { getManifest } from '../src/manifest.js';

await fs.writeJSON('dist/manifest.json', await getManifest(), { spaces: 2 });
