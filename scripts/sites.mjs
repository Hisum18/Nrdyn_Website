// Shared by the scripts in this folder: the site list, file walking, and a
// reader for the small part of TOML that netlify.toml files use.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
export const SITES = JSON.parse(fs.readFileSync(path.join(ROOT, "lib", "sites.json"), "utf8")).sites;

export function siteById(id) {
  const site = SITES.find((s) => s.id === id);
  if (!site) {
    throw new Error(`unknown site "${id}". Sites: ${SITES.map((s) => s.id).join(", ")} (lib/sites.json)`);
  }
  return site;
}

/** The folder of a site, checked against the list so an id can never point anywhere else. */
export function siteDir(id) {
  return path.join(ROOT, "sites", siteById(id).id);
}

/** The netlify.toml Netlify reads for a site: the root one for nrdyn.com, sites/<id>/netlify.toml otherwise. */
export function netlifyTomlPath(id) {
  return id === "apex" ? path.join(ROOT, "netlify.toml") : path.join(siteDir(id), "netlify.toml");
}

/** Every file below dir, as paths relative to it with "/" separators. */
export function listFiles(dir) {
  const found = [];
  const walk = (sub) => {
    for (const entry of fs.readdirSync(path.join(dir, sub), { withFileTypes: true })) {
      const rel = sub ? `${sub}/${entry.name}` : entry.name;
      if (entry.isDirectory()) walk(rel);
      else if (entry.isFile()) found.push(rel);
    }
  };
  if (fs.existsSync(dir)) walk("");
  return found.sort();
}

/** The build-skip rule, with the folders whose changes rebuild the site as its last part. */
export function ignoreRule(folders) {
  return (
    `[ "$CACHED_COMMIT_REF" != "$COMMIT_REF" ] && git diff --quiet "$CACHED_COMMIT_REF" "$COMMIT_REF" -- . ` +
    `':(exclude)sites' ':(exclude).github' ':(exclude).claude' ':(exclude)*.md' && ` +
    `git diff --quiet "$CACHED_COMMIT_REF" "$COMMIT_REF" -- ${folders.join(" ")} || false`
  );
}

/* netlify.toml uses tables, arrays of tables, and string, integer and boolean
   values. This reads exactly that and throws on anything else, so a construct
   it does not understand stops the checks instead of being skipped. */
export function readToml(file) {
  return parseToml(fs.readFileSync(file, "utf8"), file);
}

export function parseToml(text, name = "netlify.toml") {
  const root = {};
  let current = root;
  const descend = (keys, { createArrayItem = false } = {}) => {
    let node = root;
    keys.forEach((key, i) => {
      const last = i === keys.length - 1;
      if (last && createArrayItem) {
        if (node[key] === undefined) node[key] = [];
        if (!Array.isArray(node[key])) throw new Error(`${name}: [[${keys.join(".")}]] is not an array`);
        const item = {};
        node[key].push(item);
        node = item;
        return;
      }
      if (node[key] === undefined) node[key] = {};
      node = Array.isArray(node[key]) ? node[key][node[key].length - 1] : node[key];
    });
    return node;
  };
  text.split("\n").forEach((raw, i) => {
    const line = stripComment(raw).trim();
    if (!line) return;
    let m;
    if ((m = line.match(/^\[\[\s*([A-Za-z0-9_.-]+)\s*\]\]$/))) {
      current = descend(m[1].split("."), { createArrayItem: true });
    } else if ((m = line.match(/^\[\s*([A-Za-z0-9_.-]+)\s*\]$/))) {
      current = descend(m[1].split("."));
    } else if ((m = line.match(/^([A-Za-z0-9_-]+)\s*=\s*(.+)$/))) {
      current[m[1]] = parseValue(m[2], `${name}:${i + 1}`);
    } else {
      throw new Error(`${name}:${i + 1}: cannot read this line: ${raw}`);
    }
  });
  return root;
}

function stripComment(line) {
  let inString = false;
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (inString && c === "\\") i++;
    else if (c === '"') inString = !inString;
    else if (c === "#" && !inString) return line.slice(0, i);
  }
  return line;
}

function parseValue(raw, where) {
  const v = raw.trim();
  if (v === "true" || v === "false") return v === "true";
  if (/^-?\d+$/.test(v)) return Number(v);
  if (v.startsWith('"') && v.endsWith('"') && v.length >= 2) {
    return v.slice(1, -1).replace(/\\(u[0-9A-Fa-f]{4}|["\\nt])/g, (_, e) =>
      e[0] === "u" ? String.fromCharCode(parseInt(e.slice(1), 16)) : { '"': '"', "\\": "\\", n: "\n", t: "\t" }[e],
    );
  }
  throw new Error(`${where}: unsupported value ${v}`);
}
