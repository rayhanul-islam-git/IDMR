const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const root = path.resolve(__dirname, '..');
const extDir = path.join(root, 'extension');
const releaseDir = path.join(root, 'release');
fs.mkdirSync(releaseDir, { recursive: true });

const outZip = path.join(releaseDir, 'IDMR-Browser-Extension-v1.0.0.zip');
if (fs.existsSync(outZip)) fs.unlinkSync(outZip);

execSync(
  `powershell -NoProfile -Command "Compress-Archive -Path '${extDir}\\*' -DestinationPath '${outZip}' -Force"`,
  { stdio: 'inherit' }
);
console.log('Packed browser extension ->', outZip);
