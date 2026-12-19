import { createWriteStream } from 'node:fs';
import { readFile, access } from 'node:fs/promises';
import { pipeline } from 'node:stream/promises';
import { ZipArchive } from 'archiver';

const pkg = JSON.parse(await readFile(new URL('../package.json', import.meta.url), 'utf8'));
const outputPath = `${pkg.name}.zip`;
await access('dist/manifest.json');

const archive = new ZipArchive({ zlib: { level: 9 } });
archive.on('warning', (error) => archive.destroy(error));
const output = createWriteStream(outputPath);
archive.directory('dist', false, (entry) =>
  entry.name.split('/').pop() === '.DS_Store' ? false : entry
);
await Promise.all([pipeline(archive, output), archive.finalize()]);
console.log(`ZIP created: ${outputPath} (${archive.pointer()} bytes)`);
