import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

describe("App shell and sidebar join radius", () => {
  it("keeps the touching shell/sidebar edges square", () => {
    const css = readFileSync(join(process.cwd(), "app/globals.css"), "utf8");

    expect(css).toContain("border-top-left-radius: 0");
    expect(css).toContain("border-bottom-left-radius: 0");
    expect(css).toContain("border-top-right-radius: 0");
    expect(css).toContain("border-bottom-right-radius: 0");
  });
});
