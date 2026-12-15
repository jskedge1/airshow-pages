// Wix only lets page code call a backend function when the .web.js file
// exports it as "export const name = webMethod(Permissions.X, (input) => ...)"
// with the function written in place.
// This checks every function the page code imports from backend/*.web.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const velo = join(dirname(fileURLToPath(import.meta.url)), "..");
const pages = join(velo, "page-code");

test("every backend function a page imports is a direct webMethod export", () => {
  const missing = [];
  for (const file of readdirSync(pages).filter((f) => f.endsWith(".js"))) {
    const src = readFileSync(join(pages, file), "utf8");
    for (const m of src.matchAll(/import\s*\{([^}]+)\}\s*from\s*['"]backend\/([\w.-]+\.web)['"]/g)) {
      const path = join(velo, "backend", m[2] + ".js");
      if (!existsSync(path)) continue; // some backend files live only in Wix
      const backend = readFileSync(path, "utf8");
      for (const name of m[1].split(",").map((s) => s.trim()).filter(Boolean)) {
        const ok = new RegExp(`^export const ${name} = webMethod\\(Permissions\\.\\w+, (async )?\\([\\w, ]*\\) =>`, "m").test(backend);
        if (!ok) missing.push(`${file} imports ${name} from ${m[2]}`);
      }
    }
  }
  assert.deepEqual(missing, []);
});
