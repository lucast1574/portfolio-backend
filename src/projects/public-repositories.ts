import { Logger } from '@nestjs/common';
import type { Repo } from './project.dto';

const owner = 'lucast1574';
const lifetime = 5 * 60_000;
let expires = 0;
let pending: Promise<Set<string> | null>;

async function publicUrls() {
  const urls = new Set<string>();
  const signal = AbortSignal.timeout(2500);
  for (let page = 1; ; page++) {
    const response = await fetch(
      `https://api.github.com/users/${owner}/repos?type=owner&per_page=100&page=${page}`,
      { signal },
    );
    if (!response.ok) throw new Error(`GitHub HTTP ${response.status}`);
    const repos: { private: boolean; html_url: string }[] = await response.json();
    for (const repo of repos) {
      if (repo.private === false) urls.add(repo.html_url.toLowerCase());
    }
    if (repos.length < 100) return urls;
  }
}

// Share one anonymous lookup across languages, list pages and project articles.
export function verifiedRepositories() {
  if (Date.now() >= expires) {
    expires = Date.now() + lifetime;
    pending = publicUrls().catch(() => {
      Logger.warn('GitHub visibility unavailable. Hiding repository links.', 'Projects');
      expires = Date.now() + 60_000;
      return null;
    });
  }
  return pending;
}

export function visibleRepositories(repos: Repo[], urls: Set<string> | null, admin: boolean) {
  // Never overwrite editorial settings in the admin form after a failed lookup.
  if (!urls) return admin ? repos : [];
  const verified = (repo: Repo) =>
    repo.isPublic && urls.has(repo.url.toLowerCase().replace(/\/$/, '').replace(/\.git$/, ''));
  return admin
    ? repos.map(repo => ({ ...repo, isPublic: verified(repo) }))
    : repos.filter(verified);
}
