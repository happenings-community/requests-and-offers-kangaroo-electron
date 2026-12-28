const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { test } = require('node:test');
const { Jimp } = require('jimp');

test('Linux icons follow the current source on repeated builds', async (t) => {
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'kangaroo-icons-'));
  t.after(() => fs.rmSync(cwd, { recursive: true, force: true }));
  const ui = path.join(cwd, 'resources', 'ui');
  const icons = path.join(cwd, 'build', 'icons');
  fs.mkdirSync(ui, { recursive: true });
  fs.mkdirSync(icons, { recursive: true });
  // The Windows and macOS resources are copied unchanged in this test.
  for (const ext of ['ico', 'icns']) fs.writeFileSync(path.join(ui, `icon.${ext}`), '');
  const generate = () => execFileSync(process.execPath, [require.resolve('./create-icons.js')], { cwd });
  const source = path.join(ui, 'icon.png');
  await new Jimp({ width: 512, height: 512, color: 0xff0000ff }).write(source);
  generate();
  assert.ok(fs.existsSync(path.join(icons, '512x512.png')));
  await new Jimp({ width: 384, height: 384, color: 0x00ff00ff }).write(source);
  generate();
  assert.equal(fs.existsSync(path.join(icons, '512x512.png')), false);
  for (const size of [16, 24, 32, 48, 64, 128, 256]) {
    const icon = await Jimp.read(path.join(icons, `${size}x${size}.png`));
    assert.deepEqual([icon.width, icon.height], [size, size]);
    assert.equal(icon.getPixelColor(0, 0), 0x00ff00ff);
  }
  fs.unlinkSync(source);
  generate();
  assert.deepEqual(fs.readdirSync(icons), []);
});
