const fs = require('fs');
const os = require('os');
const path = require('path');
const { syncPhotos } = require('../src/services/photoSync');

describe('photo sync', () => {
  let src;
  let dst;
  beforeEach(() => {
    src = fs.mkdtempSync(path.join(os.tmpdir(), 'ps-src-'));
    dst = fs.mkdtempSync(path.join(os.tmpdir(), 'ps-dst-'));
    fs.mkdirSync(path.join(src, 'DIRA', 'A'), { recursive: true });
    fs.writeFileSync(path.join(src, 'DIRA', 'A', 'a-01.webp'), 'new');
    fs.writeFileSync(path.join(src, 'DIRA', 'A', 'notes.txt'), 'x');
  });

  test('copies missing images only and keeps the folder structure', async () => {
    const r = await syncPhotos(dst, [src]);
    expect(r.copied).toBe(1);
    expect(fs.readFileSync(path.join(dst, 'DIRA', 'A', 'a-01.webp'), 'utf8')).toBe('new');
    expect(fs.existsSync(path.join(dst, 'DIRA', 'A', 'notes.txt'))).toBe(false);
  });

  test('never overwrites an existing file and is idempotent', async () => {
    fs.mkdirSync(path.join(dst, 'DIRA', 'A'), { recursive: true });
    fs.writeFileSync(path.join(dst, 'DIRA', 'A', 'a-01.webp'), 'kept');
    const r = await syncPhotos(dst, [src]);
    expect(r).toMatchObject({ copied: 0, present: 1 });
    expect(fs.readFileSync(path.join(dst, 'DIRA', 'A', 'a-01.webp'), 'utf8')).toBe('kept');
  });

  test('two replicas syncing the same volume at once both succeed and nothing is lost', async () => {
    for (let i = 2; i <= 12; i++) fs.writeFileSync(path.join(src, 'DIRA', 'A', `a-${String(i).padStart(2, '0')}.webp`), `photo-${i}`);
    const results = await Promise.all([syncPhotos(dst, [src]), syncPhotos(dst, [src]), syncPhotos(dst, [src])]);
    expect(results.reduce((n, r) => n + r.copied, 0)).toBe(12);
    expect(fs.readdirSync(path.join(dst, 'DIRA', 'A')).filter((f) => f.endsWith('.webp')).length).toBe(12);
  });

  test('does nothing when no source exists', async () => {
    expect(await syncPhotos(dst, [path.join(src, 'missing')])).toMatchObject({ copied: 0, source: null });
  });
});
