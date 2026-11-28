export const normalizePackage = name => name.toLowerCase().replace(/[-_.]+/g, '-');

export function uniquePackages(packages) {
  const unique = new Map();
  for (const item of packages) {
    const name = normalizePackage(item.name);
    if (!/^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/.test(name)) throw new Error('Invalid package name');
    unique.set(name, { ...item, name });
  }
  return [...unique.values()];
}

export function parseDownloadBadge(svg) {
  // Pepy's documented TOTAL + units=NONE badge provides exact integers publicly.
  // Do not sum the repeated shadow/foreground text nodes or accept rounded values.
  if (!svg.includes('<svg')) throw new Error('Expected a Pepy SVG badge');
  const texts = [...svg.matchAll(/<text\b[^>]*>([^<]*)<\/text>/g)].map(match => match[1].trim());
  const values = [...new Set(texts.filter(text => /^\d[\d,]*$/.test(text)))];
  if (values.length !== 1 || texts.some(text => /^\d.*[kmb]$/i.test(text))) throw new Error('Badge must contain one unambiguous exact count');
  const count = Number(values[0].replaceAll(',', ''));
  if (!Number.isSafeInteger(count) || count < 0) throw new Error('Invalid download count');
  return count;
}

export function parseRecentDownloads(result, expectedPackage) {
  if (normalizePackage(result.package || '') !== normalizePackage(expectedPackage)) throw new Error('PyPIStats package mismatch');
  const count = result.data?.last_month;
  if (!Number.isSafeInteger(count) || count < 0) throw new Error('Invalid monthly download count');
  return count;
}

export function verifyPackageMetadata(metadata, item) {
  if (normalizePackage(metadata.info?.name || '') !== item.name) throw new Error(`PyPI metadata mismatch for ${item.name}`);
  const normalizeUrl = value => value.toLowerCase().replace(/\.git\/?$/, '').replace(/\/$/, '');
  const urls = Object.values(metadata.info?.project_urls || {});
  if (!urls.some(url => normalizeUrl(url) === normalizeUrl(item.repository))) throw new Error(`Repository attribution not confirmed for ${item.name}`);
}
