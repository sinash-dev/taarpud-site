/**
 * What a public build may point the scan buttons at. The deploy runs in CI; a local preview does not, and may use
 * http://localhost. In CI only https on a public host name passes. Checked on the value the pages were built with.
 */
const PRIVATE_SUFFIX = /\.(local|localhost|localdomain|internal|intranet|lan|home|home\.arpa|corp|test|invalid|example)$/;

export function checkScanUrl(value: string, env: Record<string, string | undefined>): void {
  if (!value || !(env.CI || env.GITHUB_ACTIONS)) return;
  const fail = (why: string) => {
    throw new Error(`SCAN_URL "${value}" ${why}, which a public build must not have`);
  };
  let url: URL;
  try {
    url = new URL(value); // no base: a relative or scheme-less value is not accepted
  } catch {
    return fail('is not a full address');
  }
  if (url.protocol !== 'https:') fail('is not https');
  const host = url.hostname.replace(/\.+$/, '');
  // the URL parser writes every IPv4 form as four numbers, and IPv6 in brackets
  if (host.startsWith('[') || /^\d+\.\d+\.\d+\.\d+$/.test(host)) fail('names an address, not a host');
  if (!host.includes('.') || PRIVATE_SUFFIX.test(host)) fail('has no public host name');
}

/**
 * A public build (CI) must not link to a scan that is not in it. `page` is the HTML of a prerendered page, `base` the
 * site's base path. Local builds may run without public/scan.
 */
export function checkScanFolder(page: string, base: string, env: Record<string, string | undefined>, hasScan: boolean): void {
  if (hasScan || !(env.CI || env.GITHUB_ACTIONS) || !page.includes(`href="${base}scan/`)) return;
  throw new Error(`the pages link to ${base}scan/, but dist/scan/index.html is missing: put the built scan into public/scan/`);
}
