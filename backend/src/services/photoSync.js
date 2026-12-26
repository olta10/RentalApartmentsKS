const fs = require('fs');
const path = require('path');
const config = require('../config');

const IMAGE = /\.(jpe?g|png|webp|gif)$/i;

const sourceDirs = () => [
  process.env.PHOTOS_DIR,
  '/database/apartment-photos',
  path.resolve(__dirname, '..', '..', '..', 'database', 'apartment-photos'),
].filter(Boolean);

const walk = async (dir, base = dir, out = []) => {
  for (const entry of await fs.promises.readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) await walk(full, base, out);
    else if (IMAGE.test(entry.name)) out.push(path.relative(base, full));
  }
  return out;
};

const syncPhotos = async (target = config.uploadDir, sources = sourceDirs()) => {
  const source = sources.find((d) => fs.existsSync(d));
  if (!source) return { copied: 0, present: 0, source: null };
  let copied = 0;
  let present = 0;
  for (const rel of await walk(source)) {
    const dest = path.join(target, rel);
    if (fs.existsSync(dest)) { present += 1; continue; }
    await fs.promises.mkdir(path.dirname(dest), { recursive: true });
    try {
      await fs.promises.copyFile(path.join(source, rel), dest, fs.constants.COPYFILE_EXCL);
      copied += 1;
    } catch (e) {
      if (e.code !== 'EEXIST') throw e;
      present += 1;
    }
  }
  return { copied, present, source };
};

module.exports = { syncPhotos };
