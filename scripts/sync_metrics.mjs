#!/usr/bin/env node
/**
 * Fetch live GitHub repository stats and upstream PR status.
 * Non-GitHub hosts (GitCode, etc.) are skipped without failing the run.
 */
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import YAML from "yaml";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const YAML_PATH = resolve(ROOT, "data/projects.yaml");
const METRICS_PATH = resolve(ROOT, "data/metrics.json");

const token = process.env.GITHUB_TOKEN || process.env.GH_TOKEN || "";

function githubHeaders() {
  const headers = {
    Accept: "application/vnd.github+json",
    "User-Agent": "awesome-ai-infer-rsi-metrics",
    "X-GitHub-Api-Version": "2022-11-28",
  };
  if (token) headers.Authorization = `Bearer ${token}`;
  return headers;
}

function parseGithubRepo(url) {
  try {
    const u = new URL(url);
    if (u.hostname !== "github.com" && u.hostname !== "www.github.com") return null;
    const parts = u.pathname.split("/").filter(Boolean);
    if (parts.length < 2) return null;
    return { owner: parts[0], repo: parts[1].replace(/\.git$/, "") };
  } catch {
    return null;
  }
}

function parseGithubPr(url) {
  try {
    const u = new URL(url);
    if (u.hostname !== "github.com" && u.hostname !== "www.github.com") return null;
    const parts = u.pathname.split("/").filter(Boolean);
    if (parts.length < 4 || parts[2] !== "pull") return null;
    const number = Number(parts[3]);
    if (!Number.isInteger(number)) return null;
    return { owner: parts[0], repo: parts[1], number };
  } catch {
    return null;
  }
}

function hostOf(url) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return "unknown";
  }
}

async function readJsonIfExists(path) {
  try {
    return JSON.parse(await readFile(path, "utf8"));
  } catch {
    return null;
  }
}

async function githubGet(path) {
  const res = await fetch(`https://api.github.com${path}`, { headers: githubHeaders() });
  const remaining = res.headers.get("x-ratelimit-remaining");
  if (res.status === 403 || res.status === 429) {
    const body = await res.text();
    const err = new Error(`GitHub rate limited (${res.status}): ${body.slice(0, 200)}`);
    err.rateLimited = true;
    err.remaining = remaining;
    throw err;
  }
  if (res.status === 404) {
    return { ok: false, status: 404, data: null };
  }
  if (!res.ok) {
    const body = await res.text();
    return { ok: false, status: res.status, data: null, error: body.slice(0, 300) };
  }
  return { ok: true, status: res.status, data: await res.json() };
}

function prStatusFromPayload(data) {
  if (!data) return "UNKNOWN";
  if (data.merged === true || data.merged_at) return "MERGED";
  if (data.state === "open") return "OPEN";
  if (data.state === "closed") return "CLOSED";
  return String(data.state || "UNKNOWN").toUpperCase();
}

async function main() {
  const raw = await readFile(YAML_PATH, "utf8");
  const doc = YAML.parse(raw);
  const projects = Array.isArray(doc?.projects) ? doc.projects : [];
  const previous = (await readJsonIfExists(METRICS_PATH)) || { projects: {}, upstreamPrs: {} };

  const metrics = {
    generatedAt: new Date().toISOString(),
    source: "github-rest",
    authenticated: Boolean(token),
    projects: { ...(previous.projects || {}) },
    upstreamPrs: { ...(previous.upstreamPrs || {}) },
    skipped: [],
    errors: [],
  };

  for (const project of projects) {
    const id = project.id;
    const repoUrl = project.repoUrl;
    const host = hostOf(repoUrl);
    const gh = parseGithubRepo(repoUrl);

    if (!gh) {
      metrics.projects[id] = {
        ...(previous.projects?.[id] || {}),
        id,
        host,
        skipped: true,
        reason: "non-github-host",
        repoUrl,
        fetchedAt: previous.projects?.[id]?.fetchedAt || null,
      };
      metrics.skipped.push({ id, host, repoUrl, reason: "non-github-host" });
      console.log(`skip  ${id}  (${host})`);
      continue;
    }

    try {
      const result = await githubGet(`/repos/${gh.owner}/${gh.repo}`);
      if (!result.ok) {
        metrics.errors.push({ id, repoUrl, status: result.status, error: result.error || "not found" });
        metrics.projects[id] = {
          ...(previous.projects?.[id] || {}),
          id,
          host: "github.com",
          owner: gh.owner,
          repo: gh.repo,
          repoUrl,
          ok: false,
          httpStatus: result.status,
          fetchedAt: new Date().toISOString(),
        };
        console.warn(`warn  ${id}  HTTP ${result.status}`);
        continue;
      }
      const data = result.data;
      metrics.projects[id] = {
        id,
        host: "github.com",
        owner: gh.owner,
        repo: gh.repo,
        repoUrl,
        htmlUrl: data.html_url || repoUrl,
        fullName: data.full_name || `${gh.owner}/${gh.repo}`,
        stars: data.stargazers_count ?? null,
        pushedAt: data.pushed_at ?? null,
        archived: Boolean(data.archived),
        license: data.license?.spdx_id ?? null,
        defaultBranch: data.default_branch ?? null,
        description: data.description ?? null,
        ok: true,
        skipped: false,
        fetchedAt: new Date().toISOString(),
      };
      console.log(`ok    ${id}  ★${data.stargazers_count}  ${data.pushed_at}`);
    } catch (err) {
      if (err.rateLimited) {
        console.error(err.message);
        metrics.errors.push({ id, repoUrl, error: "rate-limited" });
        if (!metrics.projects[id] && previous.projects?.[id]) {
          metrics.projects[id] = previous.projects[id];
        }
        // Preserve remaining previous entries and stop further GitHub calls.
        for (const rest of projects) {
          if (!metrics.projects[rest.id] && previous.projects?.[rest.id]) {
            metrics.projects[rest.id] = previous.projects[rest.id];
          }
        }
        break;
      }
      metrics.errors.push({ id, repoUrl, error: String(err.message || err) });
      if (previous.projects?.[id]) metrics.projects[id] = previous.projects[id];
      console.warn(`warn  ${id}  ${err.message || err}`);
    }
  }

  const prUrls = new Set();
  for (const project of projects) {
    for (const pr of project.upstreamPrs || []) {
      if (pr?.url) prUrls.add(pr.url);
    }
  }

  for (const url of prUrls) {
    const parsed = parseGithubPr(url);
    if (!parsed) {
      metrics.upstreamPrs[url] = {
        ...(previous.upstreamPrs?.[url] || {}),
        url,
        skipped: true,
        reason: "non-github-pr",
      };
      metrics.skipped.push({ url, reason: "non-github-pr" });
      console.log(`skip  PR ${url}`);
      continue;
    }
    try {
      const result = await githubGet(`/repos/${parsed.owner}/${parsed.repo}/pulls/${parsed.number}`);
      if (!result.ok) {
        metrics.errors.push({ url, status: result.status, error: result.error || "not found" });
        metrics.upstreamPrs[url] = {
          ...(previous.upstreamPrs?.[url] || {}),
          url,
          ok: false,
          httpStatus: result.status,
          fetchedAt: new Date().toISOString(),
        };
        console.warn(`warn  PR ${url}  HTTP ${result.status}`);
        continue;
      }
      const data = result.data;
      const status = prStatusFromPayload(data);
      metrics.upstreamPrs[url] = {
        url,
        labelHint: `${parsed.repo}#${parsed.number}`,
        status,
        state: data.state,
        merged: Boolean(data.merged),
        mergedAt: data.merged_at ?? null,
        title: data.title ?? null,
        htmlUrl: data.html_url || url,
        ok: true,
        skipped: false,
        fetchedAt: new Date().toISOString(),
      };
      console.log(`ok    PR ${url}  ${status}`);
    } catch (err) {
      if (err.rateLimited) {
        console.error(err.message);
        metrics.errors.push({ url, error: "rate-limited" });
        if (previous.upstreamPrs?.[url]) metrics.upstreamPrs[url] = previous.upstreamPrs[url];
        break;
      }
      metrics.errors.push({ url, error: String(err.message || err) });
      if (previous.upstreamPrs?.[url]) metrics.upstreamPrs[url] = previous.upstreamPrs[url];
      console.warn(`warn  PR ${url}  ${err.message || err}`);
    }
  }

  await mkdir(dirname(METRICS_PATH), { recursive: true });
  await writeFile(METRICS_PATH, `${JSON.stringify(metrics, null, 2)}\n`, "utf8");
  console.log(`wrote ${METRICS_PATH}`);
  if (metrics.errors.length) {
    console.warn(`completed with ${metrics.errors.length} non-fatal error(s)`);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
