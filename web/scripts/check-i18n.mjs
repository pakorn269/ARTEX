import { duplicateDictionaryKeys, literalTranslationKeys, preservesFormatting } from "./i18n-keys.mjs";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

// English source text is the key. Check every shipped dictionary, including
// dynamic entries, while retaining the existing literal-call coverage check.
const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const localeDir = join(root, "src/i18n/locales");
const errors = [];
const dictionaries = readdirSync(localeDir)
  .filter((name) => name.endsWith(".json"))
  .sort()
  .map((name) => {
    const source = readFileSync(join(localeDir, name), "utf8");
    const dict = JSON.parse(source);
    for (const key of duplicateDictionaryKeys(name, source)) {
      errors.push(`${name}: duplicate key ${JSON.stringify(key)}`);
    }
    return [name, dict];
  });

const files = [];
function walk(dir) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    const st = statSync(p);
    if (st.isDirectory()) walk(p);
    else if (/\.(ts|tsx)$/.test(name)) files.push(p);
  }
}
walk(join(root, "src"));

const calls = new Map();
const thaiRequiredKeys = new Map();
const thaiRequiredPaths = [
  "src/app/(auth)/",
  "src/app/(main)/dashboard/",
  "src/app/(main)/_components/sidebar/",
  "src/components/read-error-notice.tsx",
  "src/lib/finding-report.ts",
];
for (const file of files) {
  const relative = file.slice(root.length + 1).replaceAll("\\", "/");
  for (const key of literalTranslationKeys(file, readFileSync(file, "utf8"))) {
    if (!calls.has(key)) calls.set(key, relative);
    if (thaiRequiredPaths.some((source) => relative.startsWith(source))) thaiRequiredKeys.set(key, relative);
  }
}

function placeholders(s) {
  return [...s.matchAll(/\{(\w+)\}/g)]
    .map((m) => m[1])
    .sort()
    .join(",");
}

const partialLocales = new Set(["th-TH.json"]);
const allKeys = new Set(
  dictionaries.filter(([name]) => !partialLocales.has(name)).flatMap(([, dict]) => Object.keys(dict)),
);
if (!dictionaries.length) errors.push("No locale dictionaries found");
for (const [name, dict] of dictionaries) {
  const isPartial = partialLocales.has(name);
  const keys = isPartial ? new Set([...Object.keys(dict), ...thaiRequiredKeys.keys()]) : new Set([...allKeys, ...calls.keys()]);
  for (const key of keys) {
    if (!Object.hasOwn(dict, key)) {
      const source = (isPartial ? thaiRequiredKeys : calls).get(key) ?? "dictionary parity";
      errors.push(`${name}: missing ${JSON.stringify(key)} (${source})`);
      continue;
    }
    const value = dict[key];
    if (typeof value !== "string" || !value.trim()) {
      errors.push(`${name}: empty or non-string value for ${JSON.stringify(key)}`);
    } else if (placeholders(value) !== placeholders(key)) {
      errors.push(`${name}: placeholder mismatch for ${JSON.stringify(key)}`);
    } else if (!preservesFormatting(key, value)) {
      errors.push(`${name}: formatting tag mismatch for ${JSON.stringify(key)}`);
    }
  }
  console.log(
    isPartial
      ? `i18n: ${Object.keys(dict).length} ${name} entries, including ${thaiRequiredKeys.size} required UI keys and ${[...allKeys].filter((key) => Object.hasOwn(dict, key)).length}/${allKeys.size} shared keys`
      : `i18n: ${calls.size} literal keys checked against ${Object.keys(dict).length} ${name} entries`,
  );
}
if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(1);
}
