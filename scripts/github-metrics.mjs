export function summarizeRepositories(repositories) {
  const unique = [...new Map(repositories.filter(repo => !repo.fork && !repo.private).map(repo => [repo.id, repo])).values()];
  return {
    stars: unique.reduce((sum, repo) => sum + repo.stargazers_count, 0),
    repositories: unique,
  };
}

export async function paginate(path, request) {
  const all = [];
  for (let page = 1; ; page++) {
    const results = await request(`${path}${path.includes('?') ? '&' : '?'}per_page=100&page=${page}`);
    if (!Array.isArray(results)) throw new Error(`Expected an array for ${path}`);
    all.push(...results);
    if (results.length < 100) return all;
  }
}

export function countReleaseDownloads(releases) {
  // Downloads of uploaded release assets only, not clones or source archives.
  const assets = new Map(releases.filter(release => !release.draft).flatMap(release => release.assets).map(asset => [asset.id, asset]));
  return [...assets.values()].reduce((sum, asset) => sum + asset.download_count, 0);
}
