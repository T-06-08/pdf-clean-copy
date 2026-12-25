import { describe, expect, it } from "vitest";
import { detectGutter, orderPageBlocks } from "../src/core/layout";
import type { Gutter, TextBlock, TextLine } from "../src/core/types";

const PAGE_WIDTH = 612;

function line(text: string, x: number, xEnd: number, y: number, height = 12): TextLine {
  return {
    items: [],
    text,
    x,
    xEnd,
    y,
    height,
  };
}

function linesOf(blocks: TextBlock[]): string[] {
  return blocks.flatMap((block) => block.lines.map((entry) => entry.text));
}

describe("detectGutter", () => {
  it("detects a gutter between two columns", () => {
    const gutter = detectGutter(
      [
        line("left one", 72, 280, 100),
        line("right one", 332, 540, 100),
        line("left two", 72, 278, 120),
        line("right two", 332, 538, 120),
      ],
      PAGE_WIDTH,
    );

    expect(gutter).not.toBeNull();
    expect(gutter?.start).toBeCloseTo(280, 0);
    expect(gutter?.end).toBeCloseTo(332, 0);
    expect(gutter?.center).toBeCloseTo(306, 0);
  });

  it("returns null for full-width single-column lines", () => {
    const gutter = detectGutter(
      [
        line("One long line", 72, 540, 100),
        line("Another long line", 72, 538, 120),
        line("A third long line", 72, 536, 140),
      ],
      PAGE_WIDTH,
    );

    expect(gutter).toBeNull();
  });

  it("ignores full-width lines when searching for the gutter", () => {
    const gutter = detectGutter(
      [
        line("A full-width title that crosses the middle", 72, 540, 50),
        line("left one", 72, 280, 100),
        line("right one", 332, 540, 100),
        line("left two", 72, 278, 120),
        line("right two", 332, 538, 120),
      ],
      PAGE_WIDTH,
    );

    expect(gutter).not.toBeNull();
    expect(gutter?.center).toBeGreaterThan(250);
    expect(gutter?.center).toBeLessThan(360);
  });
});

describe("orderPageBlocks", () => {
  const gutter: Gutter = { start: 280, end: 332, center: 306 };

  it("orders the left column before the right column", () => {
    const blocks = orderPageBlocks(
      [
        line("right one", 332, 540, 100),
        line("left one", 72, 280, 100),
        line("left two", 72, 278, 120),
        line("right two", 332, 538, 120),
      ],
      gutter,
    );

    expect(linesOf(blocks)).toEqual(["left one", "left two", "right one", "right two"]);
    expect(blocks.map((block) => block.kind)).toEqual(["left", "right"]);
  });

  it("emits a full-width title before both columns", () => {
    const blocks = orderPageBlocks(
      [
        line("A full-width title", 72, 540, 50),
        line("left one", 72, 280, 100),
        line("right one", 332, 540, 100),
        line("left two", 72, 278, 120),
        line("right two", 332, 538, 120),
      ],
      gutter,
    );

    expect(blocks.map((block) => block.kind)).toEqual(["full", "left", "right"]);
    expect(linesOf(blocks)).toEqual([
      "A full-width title",
      "left one",
      "left two",
      "right one",
      "right two",
    ]);
  });

  it("keeps a mid-page full-width heading between its bands", () => {
    const blocks = orderPageBlocks(
      [
        line("left one", 72, 280, 100),
        line("right one", 332, 540, 100),
        line("A full-width section heading", 72, 540, 130),
        line("right two", 332, 538, 160),
        line("left two", 72, 278, 160),
      ],
      gutter,
    );

    expect(linesOf(blocks)).toEqual([
      "left one",
      "right one",
      "A full-width section heading",
      "left two",
      "right two",
    ]);
    expect(blocks.map((block) => block.kind)).toEqual(["left", "right", "full", "left", "right"]);
  });

  it("returns one top-to-bottom block when no gutter is supplied", () => {
    const blocks = orderPageBlocks(
      [
        line("second", 72, 280, 120),
        line("first", 72, 280, 100),
      ],
      null,
    );

    expect(blocks).toHaveLength(1);
    expect(blocks[0].kind).toBe("full");
    expect(linesOf(blocks)).toEqual(["first", "second"]);
  });
});
