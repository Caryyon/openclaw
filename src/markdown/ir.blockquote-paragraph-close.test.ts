import { describe, expect, it } from "vitest";
import { buildMarkdownIR } from "./ir.js";

describe("buildMarkdownIR blockquote paragraph_close (#79646)", () => {
  it("does not include trailing paragraph separator inside blockquote span", () => {
    // markdown-it token order for this input:
    //   blockquote_open → paragraph_open → inline → paragraph_close
    //   → blockquote_close → paragraph_open → inline → paragraph_close
    // paragraph_close calls appendParagraphSeparator before blockquote_close
    // calls closeStyle, so the old code would include \"\\n\\n\" in the span.
    const ir = buildMarkdownIR("\u003e `gpt`\n\nbody", {
      blockquotePrefix: "\u003e ",
    });

    const blockquoteSpans = ir.styles.filter((s) => s.style === "blockquote");
    expect(blockquoteSpans.length).toBe(1);

    const span = blockquoteSpans[0];
    const spanText = ir.text.slice(span.start, span.end);

    // The span should NOT end with \"\\n\\n\" — those are paragraph separators
    // that belong outside the quote block.
    expect(spanText).not.toMatch(/\n\n$/);
    expect(spanText.trimEnd()).toBe(spanText);
  });

  it("preserves paragraph separator after blockquote close", () => {
    const ir = buildMarkdownIR("\u003e quote\n\nnext paragraph", {
      blockquotePrefix: "\u003e ",
    });

    // Full text should still have the separator between the two paragraphs
    expect(ir.text).toContain("\n\n");
  });

  it("still includes inline content inside the blockquote span", () => {
    const ir = buildMarkdownIR("\u003e `code`\n\nbody", {
      blockquotePrefix: "\u003e ",
    });

    const blockquoteSpans = ir.styles.filter((s) => s.style === "blockquote");
    expect(blockquoteSpans.length).toBe(1);

    // The span should include the inline code
    const spanText = ir.text.slice(blockquoteSpans[0].start, blockquoteSpans[0].end);
    expect(spanText).toContain("code");
  });
});
