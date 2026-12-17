import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import tokens from "@/design-tokens.json";

const css = readFileSync("app/globals.css", "utf8");

describe("design tokens parity (design-tokens.json is canonical)", () => {
  it.each(Object.entries(tokens.color))("color %s matches", (name, hex) => {
    expect(css).toMatch(new RegExp(`--color-${name}:\\s*${hex};`, "i"));
  });
  it.each(Object.entries(tokens.breakpoints))("breakpoint %s matches", (name, px) => {
    expect(css).toContain(`--breakpoint-${name}: ${px}px;`);
  });
  it("radius, shadow, motion and layout match", () => {
    expect(css).toContain(`--radius-control: ${tokens.radius.control}px;`);
    expect(css).toContain(`--radius-panel: ${tokens.radius.panel}px;`);
    expect(css).toContain(`--shadow-raised: ${tokens.shadow};`);
    expect(css).toContain(`--duration-micro: ${tokens.motion.micro}ms;`);
    expect(css).toContain(`--duration-reveal: ${tokens.motion.reveal}ms;`);
    expect(css).toContain(`--duration-hero: ${tokens.motion.hero}ms;`);
    expect(css).toContain(`--duration-page: ${tokens.motion.page}ms;`);
    expect(css).toContain(`cubic-bezier(${tokens.motion.ease.join(", ")})`);
    expect(css).toContain(`--container-site: ${tokens.layout.maxWidth}px;`);
    expect(css).toContain(`--gutter: ${tokens.layout.gutterMobile}px;`);
    expect(css).toContain(`--gutter: ${tokens.layout.gutterTablet}px;`);
    expect(css).toContain(`--gutter: ${tokens.layout.gutterDesktop}px;`);
    expect(css).toContain(`--grid-gap: ${tokens.layout.gridGap}px;`);
  });
});
