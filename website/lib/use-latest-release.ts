'use client';

import { useEffect, useState } from 'react';

/**
 * Resolves the newest release from the public GitHub API in the visitor's
 * browser, so a new release is picked up with no redeploy.
 *
 * /releases/latest is deliberately NOT used: it ignores pre-releases, and the
 * current release is a pre-release, so it would come back empty. Instead we
 * list releases and take the first non-draft one.
 *
 * If the API call fails (60 requests/hour per visitor IP) the cards fall back
 * to the releases page. No version tag or asset URL is hardcoded anywhere.
 */
const RELEASES_API =
  'https://api.github.com/repos/instinctai-dev/nitrocode-desktop/releases?per_page=5';
export const RELEASES_PAGE =
  'https://github.com/instinctai-dev/nitrocode-desktop/releases';

export type PlatformId = 'windows' | 'macos' | 'linux';

export interface LatestRelease {
  status: 'loading' | 'ready' | 'none';
  tag: string;
  assets: Partial<Record<PlatformId, string>>;
  /** Shown on the buttons when the API is unreachable. */
  fallbackUrl: string;
}

const EMPTY: LatestRelease = { status: 'none', tag: '', assets: {}, fallbackUrl: RELEASES_PAGE };

let cache: LatestRelease | null = null;
let inflight: Promise<LatestRelease> | null = null;

function classify(rawName: string): PlatformId | null {
  const name = rawName.toLowerCase();
  if (/\.(blockmap|sha256|sha512|sig|yml|yaml|json|txt|md)$/.test(name)) return null;
  if (name.endsWith('.exe') || name.endsWith('.msi')) return 'windows';
  if (name.endsWith('.dmg') || name.endsWith('.pkg')) return 'macos';
  if (name.endsWith('.appimage') || name.endsWith('.deb') || name.endsWith('.rpm')) return 'linux';
  if (name.endsWith('.tar.gz') || name.endsWith('.tgz') || name.endsWith('.zip')) {
    if (/mac|darwin|osx/.test(name)) return 'macos';
    if (/linux/.test(name)) return 'linux';
    if (/win/.test(name)) return 'windows';
  }
  return null;
}

async function fetchLatest(): Promise<LatestRelease> {
  try {
    const res = await fetch(RELEASES_API, {
      headers: { Accept: 'application/vnd.github+json' },
      cache: 'no-store',
    });
    if (!res.ok) return EMPTY;
    const list = await res.json();
    // GitHub does not always return these newest-first, and the first entry wins the buttons, so sort explicitly:
    // a stale release listed first would keep the download buttons serving an old build.
    const release = Array.isArray(list)
      ? [...list]
          .filter((r: { draft?: boolean }) => r && r.draft !== true)
          .sort((a: { created_at?: string }, b: { created_at?: string }) =>
            String(b.created_at ?? "").localeCompare(String(a.created_at ?? "")),
          )[0] ?? null
      : null;
    if (!release) return EMPTY;
    const assets: Partial<Record<PlatformId, string>> = {};
    for (const asset of Array.isArray(release.assets) ? release.assets : []) {
      const platform = classify(String(asset?.name ?? ''));
      const url = asset?.browser_download_url;
      if (platform && typeof url === 'string' && url && !assets[platform]) {
        assets[platform] = url;
      }
    }
    return {
      status: 'ready',
      tag: typeof release.tag_name === 'string' ? release.tag_name : '',
      assets,
      fallbackUrl: RELEASES_PAGE,
    };
  } catch {
    return EMPTY;
  }
}

export function useLatestRelease(): LatestRelease {
  const [state, setState] = useState<LatestRelease>(
    () => cache ?? { status: 'loading', tag: '', assets: {}, fallbackUrl: RELEASES_PAGE },
  );

  useEffect(() => {
    if (cache) return;
    let alive = true;
    inflight = inflight ?? fetchLatest();
    inflight.then((result) => {
      cache = result;
      if (alive) setState(result);
    });
    return () => {
      alive = false;
    };
  }, []);

  return state;
}
