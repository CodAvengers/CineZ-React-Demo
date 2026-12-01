export function resizeTmdbImage(url, size) {
  return url ? url.replace(/\/(original|w\d+)\//, `/${size}/`) : null;
}
