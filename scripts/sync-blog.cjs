/* Refresh the deployable portfolio snapshot only when both API responses succeed. */
'use strict';

const fs = require('node:fs/promises');
const path = require('node:path');
const { randomUUID } = require('node:crypto');
const { endpoint, fetchJson, languages, snapshotPath, validatePosts } = require('../assets/js/latest-posts.js');

async function syncBlog(destination, fetcher = fetch) {
  let posts;
  try {
    const lists = await Promise.all(languages.map(async language => {
      const response = await fetchJson(endpoint(language), {}, fetcher);
      return validatePosts(response?.data, language);
    }));
    posts = lists.flat();
  } catch {
    console.log('Blog unavailable or invalid response. Keeping the previous snapshot.');
    return false;
  }

  const content = JSON.stringify(posts, null, 2) + '\n';
  if (await fs.readFile(destination, 'utf8') === content) return false;
  const temporary = destination + '.' + randomUUID() + '.tmp';
  try {
    await fs.writeFile(temporary, content, { flag: 'wx' });
    await fs.rename(temporary, destination);
  } finally { await fs.rm(temporary, { force: true }); }
  console.log(`Saved ${posts.length} latest articles.`);
  return true;
}

if (require.main === module) {
  syncBlog(path.resolve(__dirname, '..', snapshotPath)).catch(error => {
    console.error(error);
    process.exitCode = 1;
  });
}
module.exports = { syncBlog };
