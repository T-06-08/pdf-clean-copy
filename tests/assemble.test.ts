import { describe, expect, it } from "vitest";
import { assembleText, joinTextLines } from "../src/core/assemble";
import type { PageBlocks, TextBlock, TextLine } from "../src/core/types";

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

function block(kind: TextBlock["kind"], lines: TextLine[]): TextBlock {
  return { kind, lines };
}

function page(
  pageNumber: number,
  blocks: TextBlock[],
  warnings: string[] = [],
): PageBlocks {
  return {
    pageNumber,
    width: 612,
    height: 792,
    blocks,
    gutter: null,
    warnings,
  };
}

describe("joinTextLines", () => {
  it("removes a soft hyphen and joins the word", () => {
    expect(joinTextLines("inter\u00AD", "national")).toBe("international");
  });

  it("removes a hyphen before a lowercase continuation", () => {
    expect(joinTextLines("analy-", "sis")).toBe("analysis");
  });

  it("keeps a hyphen before a digit or uppercase letter", () => {
    expect(joinTextLines("COVID-", "19")).toBe("COVID-19");
    expect(joinTextLines("non-", "English")).toBe("non-English");
  });

  it("can preserve a hyphen when hyphen joining is disabled", () => {
    expect(joinTextLines("analy-", "sis", { joinHyphenatedWords: false })).toBe(
      "analy-sis",
    );
  });

  it("joins CJK lines without adding spaces", () => {
    expect(joinTextLines("人工", "智能")).toBe("人工智能");
    expect(joinTextLines("第一行", "第二行")).toBe("第一行第二行");
  });

  it("uses one space between ordinary line wraps", () => {
    expect(joinTextLines("A paragraph that", "wraps across")).toBe(
      "A paragraph that wraps across",
    );
  });
});

describe("assembleText", () => {
  it("merges line wraps inside a paragraph", () => {
    const result = assembleText([
      page(1, [
        block("full", [
          line("A paragraph that", 100),
          line("wraps across", 115),
          line("several lines.", 130),
        ]),
      ]),
    ]);

    expect(result.text).toBe("A paragraph that wraps across several lines.");
    expect(result.layoutWarnings).toEqual([]);
  });

  it("starts a new paragraph when the vertical gap is clearly larger", () => {
    const result = assembleText([
      page(1, [
        block("full", [
          line("First line", 100),
          line("continues", 115),
          line("still first", 130),
          line("New paragraph starts", 170),
          line("and wraps", 185),
        ]),
      ]),
    ]);

    expect(result.text).toBe("First line continues still first\n\nNew paragraph starts and wraps");
  });

  it("separates blocks and pages with blank lines", () => {
    const result = assembleText([
      page(1, [
        block("left", [line("Left block", 100)]),
        block("right", [line("Right block", 100)]),
      ]),
      page(2, [block("full", [line("Page two", 100)])]),
    ]);

    expect(result.text).toBe("Left block\n\nRight block\n\nPage two");
  });

  it("returns empty text for a document with no text blocks", () => {
    expect(assembleText([page(1, [])])).toEqual({ text: "", layoutWarnings: [] });
  });

  it("passes page layout warnings through", () => {
    const result = assembleText([
      page(1, [block("full", [line("Body", 100)])], ["Check the column order."]),
      page(2, [block("full", [line("More body", 100)])], ["Check the column order."]),
    ]);

    expect(result.layoutWarnings).toEqual(["Check the column order."]);
  });
});
