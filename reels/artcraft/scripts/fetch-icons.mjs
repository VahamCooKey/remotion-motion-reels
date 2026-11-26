// The reel shows real product icons. They belong to their owners, so they are not committed here;
// this script downloads them from the official sources listed in public/lib/creative-design/brands/SOURCES.md.
import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const dir = join(dirname(fileURLToPath(import.meta.url)), '..', 'public', 'lib', 'creative-design', 'brands');
const adobe = (n) => `https://www.adobe.com/cc-shared/assets/img/product-icons/svg/${n}.svg`;
const craft = (n) => `https://raw.githubusercontent.com/storytold/${n}/main/assets/app-icon/${n}.svg`;
const icons = {
  photoshop: adobe('photoshop'),
  illustrator: adobe('illustrator'),
  aftereffects: adobe('after-effects'),
  premiere: adobe('premiere'),
  photocraft: craft('photocraft'),
  vectorcraft: craft('vectorcraft'),
  effectcraft: craft('effectcraft'),
  filmcraft: craft('filmcraft'),
};

await mkdir(dir, { recursive: true });
for (const [name, url] of Object.entries(icons)) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${name}: ${res.status} from ${url}`);
  await writeFile(join(dir, `${name}.svg`), Buffer.from(await res.arrayBuffer()));
  console.log(`saved ${name}.svg`);
}
