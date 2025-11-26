type CacheEntry = {
  exists: boolean;
  expiresAt: number;
};

const itemCache = new Map<string, CacheEntry>();

const defaultTimeout = Number(process.env.WIKI_PROBE_TIMEOUT_MS ?? 200);
const defaultTtlPos = Number(process.env.WIKI_CACHE_TTL_POS_MS ?? 1000 * 60 * 60 * 24 * 7);
const defaultTtlNeg = Number(process.env.WIKI_CACHE_TTL_NEG_MS ?? 1000 * 60 * 60 * 24);
const skipProbe = process.env.WIKI_PROBE_SKIP === "true" || process.env.NODE_ENV !== "production";

const now = () => Date.now();

const readCache = (key: string, cache: Map<string, CacheEntry>) => {
  const entry = cache.get(key);
  if (!entry) return undefined;
  if (entry.expiresAt < now()) {
    cache.delete(key);
    return undefined;
  }
  return entry.exists;
};

const writeCache = (key: string, exists: boolean, cache: Map<string, CacheEntry>) => {
  const ttl = exists ? defaultTtlPos : defaultTtlNeg;
  cache.set(key, { exists, expiresAt: now() + ttl });
};

const probeUrl = async (url: string) => {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), defaultTimeout);
    const res = await fetch(url, { method: "HEAD", signal: controller.signal });
    clearTimeout(timeoutId);
    return res.ok;
  } catch {
    return false;
  }
};

const buildUrl = (base: string | undefined, name: string, override?: string | null) => {
  if (!base) return null;
  if (override) return override;
  const safeBase = base.endsWith("/") ? base.slice(0, -1) : base;
  const slug = name.replace(/\s+/g, "_");
  return `${safeBase}/wiki/${slug}`;
};

export const getItemWikiLink = async (name: string, override?: string | null) => {
  const base = process.env.WIKI_BASE_URL ?? "https://bloobsadventureidle.wiki.gg/";
  const url = buildUrl(base, name, override);
  if (!url) return null;
  if (skipProbe) return url;
  const cached = readCache(url, itemCache);
  if (cached !== undefined) {
    return cached ? url : null;
  }
  const exists = await probeUrl(url);
  writeCache(url, exists, itemCache);
  return exists ? url : null;
};

export const getNpcWikiLink = async (name: string, override?: string | null) =>
  getItemWikiLink(name, override);
