#!/usr/bin/env node
/**
 * Generates real static JSON telemetry files in /data/ using built-in Node 20+ fetch.
 * Zero npm dependencies. Uses GITHUB_TOKEN (if present) and commits nothing itself.
 */
import { readFile, writeFile, mkdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const USERNAME = "Asladdiin92";
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const DATA_DIR = path.join(ROOT, "data");

const LANG_COLORS = {
  TypeScript: "#3178c6",
  JavaScript: "#f1e05a",
  Python: "#3572a5",
  Dart: "#00b4ab",
  Java: "#b07219",
  HTML: "#e34c26",
  CSS: "#663399",
  "C++": "#f34b7d",
  C: "#555555",
  Shell: "#89e051",
  Dockerfile: "#384d54",
  PLpgSQL: "#336791",
  Kotlin: "#a97bff",
  Swift: "#f05138",
  Go: "#00add8",
  Rust: "#dea584",
  PHP: "#4f5d95",
  Ruby: "#701516",
  Vue: "#41b883",
  Other: "#94a3b8"
};

const UPTIME_TARGETS = [
  { id: "portfolio", label: "Main Portfolio", url: "https://www.asladin.me/" },
  { id: "suuqakoo", label: "Suuqa-Koo Portal", url: "https://suuqakoo.asladin.me/" },
  { id: "portfolio-api", label: "Portfolio API (Render)", url: "https://portfolio-api-zc6g.onrender.com/api/health" }
];

const RELEASE_REPOS = [
  { key: "suuqakoo", label: "Suuqa-Koo", repo: `${USERNAME}/suuqakoo-releases`, portalUrl: "https://suuqakoo.asladin.me/" },
  { key: "portfolio", label: "Asladdiin Portfolio", repo: `${USERNAME}/portfolio`, portalUrl: "https://www.asladin.me/" }
];

function ghHeaders() {
  const token = process.env.GITHUB_TOKEN || process.env.GH_TOKEN || "";
  const headers = {
    Accept: "application/vnd.github+json",
    "User-Agent": "Asladdiin92-Hub-Data-Generator"
  };
  if (token) headers.Authorization = `Bearer ${token}`;
  return headers;
}

async function ghGet(apiPath) {
  const res = await fetch(`https://api.github.com${apiPath}`, {
    headers: ghHeaders(),
    signal: AbortSignal.timeout(15000)
  });
  if (!res.ok) {
    const err = new Error(`GitHub API ${res.status} for ${apiPath}`);
    err.status = res.status;
    throw err;
  }
  return res.json();
}

async function readJsonSafe(filePath) {
  try {
    return JSON.parse(await readFile(filePath, "utf8"));
  } catch {
    return null;
  }
}

async function probeUptime(target) {
  const started = Date.now();
  try {
    const res = await fetch(target.url, {
      method: "GET",
      redirect: "follow",
      signal: AbortSignal.timeout(9000),
      headers: { "User-Agent": "Asladdiin92-Hub-Uptime-Probe" }
    });
    const latencyMs = Date.now() - started;
    const renderRouting = (res.headers.get("x-render-routing") || "").toLowerCase();
    let status = "unreachable";
    let note = null;

    if (res.ok || (res.status >= 300 && res.status < 400)) {
      status = "online";
    } else if (renderRouting === "suspend") {
      status = "unreachable";
      note = "suspended";
    } else if (res.status === 502 || res.status === 503 || res.status === 504) {
      status = "sleeping";
      note = "cold-start or unavailable";
    }

    return {
      id: target.id,
      label: target.label,
      url: target.url,
      status,
      httpStatus: res.status,
      latencyMs,
      ...(note ? { note } : {})
    };
  } catch (err) {
    const latencyMs = Date.now() - started;
    const isTimeout = err && (err.name === "TimeoutError" || err.name === "AbortError");
    return {
      id: target.id,
      label: target.label,
      url: target.url,
      status: isTimeout ? "sleeping" : "unreachable",
      httpStatus: null,
      latencyMs,
      note: isTimeout ? "timeout" : "network-error"
    };
  }
}

function isoWeekStart(dateInput) {
  const d = new Date(dateInput);
  const utc = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
  const day = utc.getUTCDay() || 7;
  utc.setUTCDate(utc.getUTCDate() - day + 1);
  return utc.toISOString().slice(0, 10);
}

export function buildWeekPulse(events, now = new Date()) {
  const buckets = new Map();
  const curStart = new Date(isoWeekStart(now));
  for (let i = 11; i >= 0; i--) {
    const d = new Date(curStart);
    d.setUTCDate(d.getUTCDate() - i * 7);
    buckets.set(d.toISOString().slice(0, 10), { weekStart: d.toISOString().slice(0, 10), events: 0, pushes: 0 });
  }

  for (const ev of events || []) {
    if (!ev || !ev.created_at) continue;
    const wk = isoWeekStart(ev.created_at);
    const bucket = buckets.get(wk);
    if (!bucket) continue;
    bucket.events += 1;
    if (ev.type === "PushEvent") bucket.pushes += 1;
  }
  return Array.from(buckets.values());
}

export function buildLanguages(langMaps) {
  const totals = new Map();
  let sum = 0;
  for (const langMap of langMaps) {
    if (!langMap || typeof langMap !== "object") continue;
    for (const [name, bytes] of Object.entries(langMap)) {
      if (typeof bytes !== "number" || bytes <= 0) continue;
      totals.set(name, (totals.get(name) || 0) + bytes);
      sum += bytes;
    }
  }
  if (sum === 0) return [];
  const sorted = Array.from(totals.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8);
  return sorted.map(([name, bytes]) => ({
    name,
    bytes,
    percent: Number(((bytes / sum) * 100).toFixed(1)),
    color: LANG_COLORS[name] || LANG_COLORS.Other
  }));
}

export function buildAnalyticsPayload({ user, repos, langMaps, events, uptime, nowIso }) {
  const nonForks = (repos || []).filter((r) => !r.fork);
  const totalStars = nonForks.reduce((acc, r) => acc + (r.stargazers_count || 0), 0);
  const totalForks = nonForks.reduce((acc, r) => acc + (r.forks_count || 0), 0);
  const sortedByPush = [...nonForks].sort((a, b) => new Date(b.pushed_at || 0) - new Date(a.pushed_at || 0));
  const lastShipped = sortedByPush[0] || null;

  const topRepos = sortedByPush.slice(0, 6).map((r) => ({
    name: r.name,
    description: r.description || "",
    language: r.language || "Other",
    stars: r.stargazers_count || 0,
    forks: r.forks_count || 0,
    pushedAt: r.pushed_at || null,
    htmlUrl: r.html_url,
    homepage: r.homepage && r.homepage.trim().startsWith("http") ? r.homepage.trim() : null
  }));

  const repoCatalog = sortedByPush.slice(0, 30).map((r) => ({
    name: r.name,
    description: r.description || "",
    language: r.language || "Other",
    stars: r.stargazers_count || 0,
    pushedAt: r.pushed_at || null,
    htmlUrl: r.html_url
  }));

  return {
    generatedAt: nowIso,
    github: {
      username: user.login || USERNAME,
      publicRepos: typeof user.public_repos === "number" ? user.public_repos : nonForks.length,
      nonForkRepos: nonForks.length,
      totalStars,
      totalForks,
      followers: typeof user.followers === "number" ? user.followers : 0,
      languages: buildLanguages(langMaps),
      topRepos,
      repoCatalog,
      activity: {
        weeks: buildWeekPulse(events, new Date(nowIso)),
        lastShippedRepo: lastShipped ? lastShipped.name : null,
        lastShippedUrl: lastShipped ? lastShipped.html_url : null,
        lastPushedAt: lastShipped ? lastShipped.pushed_at : null
      }
    },
    uptime
  };
}

function trimNotes(body) {
  if (!body || typeof body !== "string") return "";
  const line = body
    .split(/\r?\n/)
    .map((l) => l.replace(/^#+\s*/, "").trim())
    .find((l) => l.length > 0);
  if (!line) return "";
  return line.length > 140 ? `${line.slice(0, 137)}...` : line;
}

export function buildReleaseEntry(meta, releasesList) {
  const valid = (Array.isArray(releasesList) ? releasesList : []).filter((r) => !r.draft);
  let totalDownloads = 0;
  const history = valid.slice(0, 12).map((rel) => {
    const assets = Array.isArray(rel.assets) ? rel.assets : [];
    const apk = assets.find((a) => typeof a.name === "string" && a.name.toLowerCase().endsWith(".apk")) || null;
    const relDownloads = assets.reduce((s, a) => s + (typeof a.download_count === "number" ? a.download_count : 0), 0);
    return {
      tag: rel.tag_name || "",
      name: rel.name || rel.tag_name || "",
      publishedAt: rel.published_at || null,
      downloads: relDownloads,
      sizeBytes: apk && typeof apk.size === "number" ? apk.size : 0,
      assetName: apk ? apk.name : null,
      downloadUrl: apk ? apk.browser_download_url : null,
      releaseUrl: rel.html_url || null,
      notes: trimNotes(rel.body)
    };
  });

  for (const rel of valid) {
    const assets = Array.isArray(rel.assets) ? rel.assets : [];
    for (const a of assets) {
      if (typeof a.download_count === "number") totalDownloads += a.download_count;
    }
  }

  const latest = history[0] || null;
  return {
    key: meta.key,
    label: meta.label,
    repo: meta.repo,
    portalUrl: meta.portalUrl,
    releasesPageUrl: `https://github.com/${meta.repo}/releases`,
    available: Boolean(latest && latest.downloadUrl),
    releaseCount: valid.length,
    latestTag: latest ? latest.tag : null,
    latestReleaseDate: latest ? latest.publishedAt : null,
    totalDownloads,
    latestAsset: latest && latest.downloadUrl
      ? {
          name: latest.assetName,
          sizeBytes: latest.sizeBytes,
          downloadCount: latest.downloads,
          downloadUrl: latest.downloadUrl
        }
      : null,
    history
  };
}

function stripVolatile(obj) {
  if (!obj || typeof obj !== "object") return obj;
  if (Array.isArray(obj)) return obj.map(stripVolatile);
  const clean = {};
  for (const [k, v] of Object.entries(obj)) {
    if (k === "generatedAt" || k === "latencyMs" || k === "checkedAt") continue;
    clean[k] = stripVolatile(v);
  }
  return clean;
}

async function writeIfMeaningfulChange(filePath, nextObj) {
  const prevObj = await readJsonSafe(filePath);
  if (prevObj && JSON.stringify(stripVolatile(prevObj)) === JSON.stringify(stripVolatile(nextObj))) {
    console.log(`[skip] No meaningful change in ${path.basename(filePath)}`);
    return false;
  }
  await writeFile(filePath, `${JSON.stringify(nextObj, null, 2)}\n`, "utf8");
  console.log(`[write] Updated ${path.basename(filePath)}`);
  return true;
}

async function fetchAllRepos() {
  const repos = [];
  for (let page = 1; page <= 5; page++) {
    const chunk = await ghGet(`/users/${USERNAME}/repos?per_page=100&sort=pushed&page=${page}`);
    if (!Array.isArray(chunk) || chunk.length === 0) break;
    repos.push(...chunk);
    if (chunk.length < 100) break;
  }
  return repos;
}

async function mapWithConcurrency(items, limit, fn) {
  const results = new Array(items.length);
  let idx = 0;
  async function worker() {
    while (idx < items.length) {
      const current = idx++;
      results[current] = await fn(items[current], current);
    }
  }
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, worker));
  return results;
}

async function main() {
  await mkdir(DATA_DIR, { recursive: true });
  const nowIso = new Date().toISOString();
  const analyticsPath = path.join(DATA_DIR, "analytics.json");
  const releasesPath = path.join(DATA_DIR, "releases.json");

  // 1. Analytics + uptime
  try {
    const [user, repos, events, uptime] = await Promise.all([
      ghGet(`/users/${USERNAME}`),
      fetchAllRepos(),
      ghGet(`/users/${USERNAME}/events/public?per_page=100`).catch(() => []),
      Promise.all(UPTIME_TARGETS.map(probeUptime))
    ]);

    const nonForks = repos.filter((r) => !r.fork);
    const langMaps = await mapWithConcurrency(nonForks, 6, (repo) =>
      ghGet(`/repos/${USERNAME}/${repo.name}/languages`).catch(() => ({}))
    );

    const analytics = buildAnalyticsPayload({ user, repos, langMaps, events, uptime, nowIso });
    await writeIfMeaningfulChange(analyticsPath, analytics);
  } catch (err) {
    console.warn(`[warn] Keeping existing analytics.json (${err.message})`);
  }

  // 2. Releases telemetry
  const prevReleases = await readJsonSafe(releasesPath);
  const apps = {};
  let anyReleaseError = false;

  for (const meta of RELEASE_REPOS) {
    try {
      const list = await ghGet(`/repos/${meta.repo}/releases?per_page=30`);
      apps[meta.key] = buildReleaseEntry(meta, list);
    } catch (err) {
      if (err.status === 404 || err.status === 403) {
        apps[meta.key] = buildReleaseEntry(meta, []);
        apps[meta.key].statusNote = err.status === 404 ? "no-public-releases" : "access-unavailable";
      } else {
        anyReleaseError = true;
        console.warn(`[warn] Release fetch failed for ${meta.repo} (${err.message})`);
        if (prevReleases?.apps?.[meta.key]) apps[meta.key] = prevReleases.apps[meta.key];
      }
    }
  }

  if (Object.keys(apps).length > 0 && (!anyReleaseError || !prevReleases)) {
    const releasesPayload = { generatedAt: nowIso, apps };
    await writeIfMeaningfulChange(releasesPath, releasesPayload);
  }
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  main().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
