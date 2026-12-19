import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { sampleThumb } from "./curatorSample";

const publicDir = fileURLToPath(new URL("../../public", import.meta.url));
const scan = JSON.parse(readFileSync(`${publicDir}/curator-sample/scan.json`, "utf8")) as {
  total: number;
  results: { rel_path: string }[];
  face_clusters?: { representative_rel_path: string }[];
};

describe("sampleThumb", () => {
  it("maps a scanned path to its bundled WebP and size", () => {
    expect(sampleThumb("synthetic/personA/A_cafe.jpg")).toEqual({
      src: "/curator-sample/thumbs/synthetic/personA/A_cafe.webp",
      width: 263,
      height: 384,
    });
  });

  it("returns null for a path outside the sample", () => {
    expect(sampleThumb("elsewhere/x.jpg")).toBeNull();
    expect(sampleThumb("constructor")).toBeNull();
  });

  it("ships no photograph of a real athlete", () => {
    for (const row of scan.results) {
      expect(row.rel_path.startsWith("synthetic/"), row.rel_path).toBe(true);
    }
    for (const cluster of scan.face_clusters ?? []) {
      expect(cluster.representative_rel_path.startsWith("synthetic/")).toBe(true);
    }
  });

  it("has a bundled thumbnail for every image in the recorded scan", () => {
    expect(scan.results).toHaveLength(scan.total);
    for (const row of scan.results) {
      const thumb = sampleThumb(row.rel_path);
      expect(thumb, row.rel_path).not.toBeNull();
      expect(existsSync(`${publicDir}${decodeURIComponent(thumb!.src)}`), row.rel_path).toBe(true);
    }
  });
});
