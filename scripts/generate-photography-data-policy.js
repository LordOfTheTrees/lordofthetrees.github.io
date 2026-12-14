const DATE_IN_NAME = /(\d{4}-\d{2}-\d{2})/;

function jpegName(filename) {
  return filename.replace(/\.[^.]+$/i, '.jpg');
}

function siteUrl(folder, filename) {
  return `/assets/images/${folder}/${folder === 'photography' ? filename : jpegName(filename)}`;
}

function yamlString(value) {
  const text = String(value);
  if (/^[a-zA-Z0-9_./:-]+$/.test(text)) return text;
  return JSON.stringify(text);
}

function buildEntry(filename, parsePhotoFilename) {
  const meta = parsePhotoFilename(filename);
  const dateMatch = filename.match(DATE_IN_NAME);
  const dateIso = dateMatch ? `${dateMatch[1]}T12:00:00.000Z` : null;
  const title = meta.title || filename.replace(/\.[^.]+$/, '');
  const location = meta.location || 'Unknown';

  return {
    filename,
    title,
    location,
    date: dateIso,
    url: siteUrl('photography', filename),
    thumbUrl: siteUrl('photography-thumbs', filename),
    previewUrl: siteUrl('photography-previews', filename)
  };
}

function sortPhotos(photos) {
  return photos.sort((a, b) => {
    const ad = a.date ? Date.parse(a.date) : 0;
    const bd = b.date ? Date.parse(b.date) : 0;
    return bd - ad;
  });
}

module.exports = {
  buildEntry,
  jpegName,
  siteUrl,
  sortPhotos,
  yamlString
};