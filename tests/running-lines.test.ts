import { describe, expect, it } from "vitest";
import { removeRepeatedRunningLines } from "../src/core/running-lines";
import type { PageLines, TextLine } from "../src/core/types";

const PAGE_WIDTH = 612;
const PAGE_HEIGHT = 792;

function line(text: string, y: number, height = 12): TextLine {
  return {
    items: [],
    text,
    x: 72,
    xEnd: 500,
    y,
    height,
  };
}

function page(pageNumber: number, lines: TextLine[]): PageLines {
  return {
    pageNumber,
    width: PAGE_WIDTH,
    height: PAGE_HEIGHT,
    lines,
  };
}

describe("removeRepeatedRunningLines", () => {
  it("removes a repeated header from three pages", () => {
    const pages = [
      page(1, [line("Annual Report 2026", 20), line("First body line", 200)]),
      page(2, [line("Annual Report 2026", 20), line("Second body line", 200)]),
      page(3, [line("Annual Report 2026", 20), line("Third body line", 200)]),
    ];

    const result = removeRepeatedRunningLines(pages);

    expect(result.removedCount).toBe(3);
    expect(result.pages.map((item) => item.lines.map((entry) => entry.text))).toEqual([
      ["First body line"],
      ["Second body line"],
      ["Third body line"],
    ]);
  });

  it("removes page numbers after normalizing digits", () => {
    const pages = [
      page(1, [line("Page 1 of 3", 20), line("Body one", 300), line("1", 760)]),
      page(2, [line("Page 2 of 3", 20), line("Body two", 300), line("2", 760)]),
      page(3, [line("Page 3 of 3", 20), line("Body three", 300), line("3", 760)]),
    ];

    const result = removeRepeatedRunningLines(pages);

    expect(result.removedCount).toBe(6);
    expect(result.pages.every((item) => item.lines.length === 1)).toBe(true);
  });

  it("recognizes page numbers with more than one digit", () => {
    const pages = [
      page(9, [line("Page 9 of 10", 20), line("Body nine", 300)]),
      page(10, [line("Page 10 of 10", 20), line("Body ten", 300)]),
    ];

    const result = removeRepeatedRunningLines(pages);

    expect(result.removedCount).toBe(2);
    expect(result.pages.map((item) => item.lines.map((entry) => entry.text))).toEqual([
      ["Body nine"],
      ["Body ten"],
    ]);
  });

  it("keeps a line that only appears once", () => {
    const pages = [
      page(1, [line("A one-off notice", 20), line("Body one", 300)]),
      page(2, [line("Body two", 300)]),
      page(3, [line("Body three", 300)]),
    ];

    const result = removeRepeatedRunningLines(pages);

    expect(result.removedCount).toBe(0);
    expect(result.pages[0].lines[0].text).toBe("A one-off notice");
  });

  it("does not remove anything from a one-page PDF", () => {
    const pages = [page(1, [line("A one-off header", 20), line("Body", 300)])];

    const result = removeRepeatedRunningLines(pages);

    expect(result.removedCount).toBe(0);
    expect(result.pages[0].lines).toHaveLength(2);
  });

  it("keeps body text that happens to contain the header words", () => {
    const pages = [
      page(1, [line("Confidential", 20), line("Confidential", 300)]),
      page(2, [line("Confidential", 20), line("Confidential", 300)]),
      page(3, [line("Confidential", 20), line("Confidential", 300)]),
    ];

    const result = removeRepeatedRunningLines(pages);

    expect(result.removedCount).toBe(3);
    expect(result.pages.map((item) => item.lines.map((entry) => entry.text))).toEqual([
      ["Confidential"],
      ["Confidential"],
      ["Confidential"],
    ]);
  });
});
