import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { extractPages } from "../src/core/extract";
import { cleanPages } from "../src/core/pipeline";
import { loadPdf } from "./pdf-loader";

const fixtures = [
  "single-column",
  "two-column",
  "headers-footers",
  "mixed-layout",
  "edge-cases",
] as const;

function readFixture(name: string): Uint8Array {
  return new Uint8Array(
    fs.readFileSync(path.join(process.cwd(), "public", "samples", `${name}.pdf`)),
  );
}

function expectedText(name: string): string {
  return fs
    .readFileSync(
      path.join(process.cwd(), "tests", "fixtures", "expected", `${name}.txt`),
      "utf8",
    )
    .trim();
}

describe.each(fixtures)("PDF fixture: %s", (name) => {
  it("extracts and cleans to the expected text", async () => {
    const pages = await extractPages(loadPdf, readFixture(name));
    const result = cleanPages(pages);

    expect(result.text).toBe(expectedText(name));
    expect(result.pageCount).toBe(pages.length);
  });
});

it("reports page progress while extracting", async () => {
  const progress: Array<[number, number]> = [];
  const pages = await extractPages(loadPdf, readFixture("headers-footers"), (done, total) => {
    progress.push([done, total]);
  });

  expect(pages).toHaveLength(3);
  expect(progress).toEqual([
    [1, 3],
    [2, 3],
    [3, 3],
  ]);
});

it("counts only pages that contain selectable text", async () => {
  const pages = await extractPages(loadPdf, readFixture("edge-cases"));
  const result = cleanPages(pages);

  expect(result.pageCount).toBe(2);
  expect(result.pagesWithText).toBe(1);
});

it("reports running lines that were removed", async () => {
  const pages = await extractPages(loadPdf, readFixture("headers-footers"));
  const result = cleanPages(pages);

  expect(result.removedRepeatedLines).toBe(6);
});
