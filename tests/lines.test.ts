import { describe, expect, it } from "vitest";
import { buildLines, joinLineItems } from "../src/core/lines";
import type { PdfTextItem } from "../src/core/types";

function item(partial: Partial<PdfTextItem> & Pick<PdfTextItem, "text" | "x" | "y">): PdfTextItem {
  return {
    width: Math.max(partial.text.length * 6, 1),
    height: 12,
    ...partial,
  };
}

describe("joinLineItems", () => {
  it("keeps adjacent fragments attached and inserts a space for a real gap", () => {
    const result = joinLineItems([
      item({ text: "Hel", x: 72, y: 100, width: 18 }),
      item({ text: "lo", x: 90, y: 100, width: 12 }),
      item({ text: "world", x: 107, y: 100, width: 30 }),
    ]);

    expect(result.text).toBe("Hello world");
    expect(result.x).toBe(72);
    expect(result.xEnd).toBe(137);
  });

  it("does not add a second space when PDF.js already supplied one", () => {
    const result = joinLineItems([
      item({ text: "Hello ", x: 72, y: 100, width: 36 }),
      item({ text: "world", x: 110, y: 100, width: 30 }),
    ]);

    expect(result.text).toBe("Hello world");
  });

  it("ignores empty text items and normalizes whitespace", () => {
    const result = joinLineItems([
      item({ text: "", x: 70, y: 100 }),
      item({ text: "  Hello   there  ", x: 72, y: 100, width: 60 }),
      item({ text: "  ", x: 140, y: 100 }),
    ]);

    expect(result.text).toBe("Hello there");
  });
});

describe("buildLines", () => {
  it("groups by baseline and sorts lines and items top-to-bottom, left-to-right", () => {
    const lines = buildLines({
      pageNumber: 1,
      width: 612,
      height: 792,
      items: [
        item({ text: "second", x: 72, y: 120 }),
        item({ text: "world", x: 110, y: 100, width: 30 }),
        item({ text: "Hello", x: 72, y: 100, width: 36 }),
        item({ text: "line", x: 72, y: 140, width: 24 }),
      ],
    });

    expect(lines.map((line) => line.text)).toEqual(["Hello world", "second", "line"]);
    expect(lines[0].items.map((part) => part.text)).toEqual(["Hello", "world"]);
  });

  it("treats small baseline differences as one visual line", () => {
    const lines = buildLines({
      pageNumber: 1,
      width: 612,
      height: 792,
      items: [
        item({ text: "first", x: 72, y: 100 }),
        item({ text: "second", x: 120, y: 102 }),
        item({ text: "third", x: 72, y: 130 }),
      ],
    });

    expect(lines.map((line) => line.text)).toEqual(["first second", "third"]);
  });

  it("returns no lines for a page without text", () => {
    expect(
      buildLines({
        pageNumber: 2,
        width: 612,
        height: 792,
        items: [],
      }),
    ).toEqual([]);
  });

  it("splits a shared baseline at a wide column gap", () => {
    const lines = buildLines({
      pageNumber: 1,
      width: 612,
      height: 792,
      items: [
        item({ text: "Left column", x: 72, y: 100, width: 72 }),
        item({ text: "Right column", x: 332, y: 100, width: 78 }),
        item({ text: "Next line", x: 72, y: 130, width: 60 }),
      ],
    });

    expect(lines.map((line) => line.text)).toEqual([
      "Left column",
      "Right column",
      "Next line",
    ]);
  });
});
