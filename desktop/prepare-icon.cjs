const fs = require('node:fs');
const sharp = require('sharp');
const pngToIco = require('png-to-ico');

async function main() {
  const source = 'assets/icon.png';
  const output = 'assets/icon.ico';
  if (!fs.existsSync(source)) throw new Error('Missing source icon: ' + source);
  const png = await sharp(source).resize(256, 256, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } }).png().toBuffer();
  const ico = await pngToIco(png);
  fs.writeFileSync(output, ico);
  const metadata = await sharp(png).metadata();
  console.log('Prepared Windows icon:', metadata.width + 'x' + metadata.height);
}

main().catch(error => { console.error(error); process.exit(1); });
