const path = require('path');

const LONG_SIDE = 1600;
const MAX_BYTES = 500 * 1024;

function previewName(filename) {
  return filename.replace(/\.[^.]+$/i, '.jpg');
}

function problemsFor(info, label) {
  const problems = [];
  const longSide = Math.max(info.width || 0, info.height || 0);
  if (info.format !== 'jpeg') problems.push(`${label} is ${info.format}, not jpeg`);
  if (longSide > LONG_SIDE) problems.push(`${label} long side is ${longSide}, over ${LONG_SIDE}`);
  if (info.bytes > MAX_BYTES) {
    problems.push(`${label} is ${Math.round(info.bytes / 1024)} KB, over ${Math.round(MAX_BYTES / 1024)} KB`);
  }
  return problems;
}

function assertOutsideOriginals(destPath, sourceDir) {
  const sourceRoot = path.resolve(sourceDir) + path.sep;
  const resolved = path.resolve(destPath);
  if (resolved.startsWith(sourceRoot) || resolved === path.resolve(sourceDir)) {
    throw new Error(`refusing to write into the originals folder: ${destPath}`);
  }
}

module.exports = {
  LONG_SIDE,
  MAX_BYTES,
  previewName,
  problemsFor,
  assertOutsideOriginals
};