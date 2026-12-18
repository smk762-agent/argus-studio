import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

// Compose and README defaults the audit packs check. Each assertion is false on
// dev and true with the fix, so validate_patch can tell the two trees apart.

const repo = join(process.cwd(), "..");
const hasRepo = existsSync(join(repo, "compose.yaml"));
const read = (name: string) => readFileSync(join(repo, name), "utf8");
/** Lines with `#` comments dropped, so a commented example cannot satisfy a default. */
const code = (text: string) =>
  text
    .split("\n")
    .map((line) => line.replace(/(^|\s)#.*$/, ""))
    .join("\n");

describe("handoff defaults", () => {
  it.skipIf(!hasRepo)("an empty ARGUS_ALLOWED_BACKENDS does not widen to every backend", () => {
    const compose = code(read("compose.yaml"));
    expect(compose).toMatch(/ARGUS_ALLOWED_BACKENDS=\$\{ARGUS_ALLOWED_BACKENDS:-\$\{ARGUS_BACKEND:-hybrid\}\}/);
    expect(compose).not.toMatch(/ARGUS_ALLOWED_BACKENDS=\$\{ARGUS_ALLOWED_BACKENDS-\$\{/);
  });

  it.skipIf(!hasRepo)("proof purge does not follow DEVMODE", () => {
    const compose = code(read("compose.yaml"));
    expect(compose).toMatch(/ARGUS_PROOF_DEVMODE:\s*\$\{PROOF_DEVMODE:-0\}/);
    expect(compose).not.toMatch(/ARGUS_PROOF_DEVMODE:[^\n]*\$\{ARGUS_DEVMODE/);
  });

  it.skipIf(!hasRepo)("a blank HOME does not mount lens caches on the host root", () => {
    const compose = code(read("compose.yaml"));
    expect(compose).toMatch(
      /\$\{HF_CACHE_DIR:-\$\{HOME:-\.\}\/\.cache\/huggingface\}:\/home\/lens\/\.cache\/huggingface/,
    );
    expect(compose).toMatch(
      /\$\{WD14_CACHE_DIR:-\$\{HOME:-\.\}\/\.cache\/wd14_tagger\}:\/home\/lens\/\.cache\/wd14_tagger/,
    );
    expect(compose).toMatch(/\$\{RAM_CACHE_DIR:-\$\{HOME:-\.\}\/\.cache\/ram_plus\}:\/home\/lens\/\.cache\/ram_plus/);
  });

  it.skipIf(!hasRepo)("the wire-drift job closes a green sync's blocked issue", () => {
    const yml = read(".github/workflows/wire-drift.yml");
    const start = yml.indexOf("id: pr");
    const end = yml.indexOf("steps.pull.outcome == 'failure'");
    const prStep = yml.slice(start, end);
    expect(prStep).toContain('blocked="Wire schema sync blocked"');
    expect(prStep).toContain("gh issue close");
  });

  it.skipIf(!hasRepo)("the GPU lock directory is created with tmpfiles before the first up", () => {
    const readme = read("README.md");
    expect(readme).toContain("echo 'd /run/argus-gpu 2770 root argus -'");
    expect(readme).toContain("sudo systemd-tmpfiles --create /etc/tmpfiles.d/argus-gpu.conf");
  });

  it.skipIf(!hasRepo)("a trusted LAN leaves delete, move and bake off", () => {
    expect(read("README.md")).toContain(
      "Leave `CURATOR_ALLOW_DELETE`, `CURATOR_ALLOW_MOVE` and `ATLAS_ALLOW_BAKE` off",
    );
  });

  it.skipIf(!hasRepo)("the recorded demo counts ten unaltered photographs and four derived files", () => {
    const prov = read("frontend/public/curator-sample/PROVENANCE.md");
    expect(prov).toContain("10 unaltered photographs");
    expect(prov).toContain("4 derived files");
  });

  it.skipIf(!hasRepo)("CC0 is the image copyright, not a release of the athletes", () => {
    expect(read("frontend/public/curator-sample/PROVENANCE.md")).toMatch(
      /does not release the athletes'\s+likeness/,
    );
  });
});
