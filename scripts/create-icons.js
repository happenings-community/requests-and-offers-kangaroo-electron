const fs = require('fs');
const path = require('path');
const png2icons = require('png2icons');
const jimp = require('jimp');

generateIcons();

async function generateIcons() {
  const uiDir = path.join('resources', 'ui');
  const buildDir = 'build';

  const pngPath = path.join(uiDir, 'icon.png');
  const icoPath = path.join(uiDir, 'icon.ico');
  const icnsPath = path.join(uiDir, 'icon.icns');

  const pngOutPath = path.join(buildDir, 'icon.png');
  const icoOutPath = path.join(buildDir, 'icon.ico');
  const icnsOutPath = path.join(buildDir, 'icon.icns');
  const linuxIconsDir = path.join(buildDir, 'icons');
  const sizes = [16, 24, 32, 48, 64, 128, 256, 512];
  // A previous build may have used a larger icon or a different webhapp.
  for (const size of sizes) {
    fs.rmSync(path.join(linuxIconsDir, `${size}x${size}.png`), { force: true });
  }

  if (!fs.existsSync(pngPath)) {
    console.warn("WARNING: No icon.png found. If you're using the systray option, an icon.png (at least 256x256 pixel) is required to be provided at the root level of your webhapp's UI assets.");
    return;
  }

  fs.cpSync(pngPath, pngOutPath);

  const pngBuffer = fs.readFileSync(pngPath);

  if (!fs.existsSync(icoPath)) {
    console.log('Generating icon.ico');
    const icoIcon = png2icons.createICO(pngBuffer, png2icons.BICUBIC2, 0, false, true);
    fs.writeFileSync(icoOutPath, icoIcon);
  } else {
    fs.cpSync(icoPath, icoOutPath);
  }

  if (!fs.existsSync(icnsPath)) {
    console.log('Generating icon.icns');
    const icnsIcon = png2icons.createICNS(pngBuffer, png2icons.BILINEAR, 0);
    fs.writeFileSync(icnsOutPath, icnsIcon);
  } else {
    fs.cpSync(icnsPath, icnsOutPath);
  }

  // Generate the systray icon
  console.log('Generating systray icon');
  const systrayIcon = await jimp.Jimp.fromBuffer(pngBuffer);
  systrayIcon.resize({ w: 64, h: 64});
  const iconsDir = path.join('resources', 'icons');
  if (!fs.existsSync(iconsDir)) {
    fs.mkdirSync(iconsDir);
  }
  await systrayIcon.write(path.join(iconsDir, '32x32@2x.png'));

  // Generate the icon for OS notifications
  console.log('Generating notifications icon');
  const icon128x128 = await jimp.Jimp.fromBuffer(pngBuffer);
  icon128x128.resize({ w: 128, h: 128});
  await icon128x128.write(path.join(iconsDir, '128x128.png'));

  // Generate the Linux icon set. Given a single icon.png of a non-standard size,
  // electron-builder installs it under hicolor/0x0, which no icon theme reads, so
  // the application menu falls back to a generic icon. Sizes above the source
  // resolution are skipped rather than upscaled.
  console.log('Generating Linux icon set');
  fs.mkdirSync(linuxIconsDir, { recursive: true });
  const source = await jimp.Jimp.fromBuffer(pngBuffer);
  for (const size of sizes) {
    if (size > Math.min(source.width, source.height)) continue;
    const icon = source.clone();
    icon.resize({ w: size, h: size });
    await icon.write(path.join(linuxIconsDir, `${size}x${size}.png`));
  }
}
