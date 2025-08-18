export function importComponentLibEntries() {
  const context = require.context('@/static/assets/', true, /\.json$/); // `true` enables subdirectory search
  const files = {};

  context.keys().forEach((key) => {
    const fileName = key.split('/').pop().replace('.json', ''); // Only take the file name, removing the path
    files[fileName] = context(key);
  });

  console.log("importComponentLibEntries:", files);

  return files;
}
