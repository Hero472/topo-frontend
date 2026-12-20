import { describe, expect, it } from "vitest";
import { ICON, ICON_WITH_DOT, turnTab } from "./turnTab";

describe("turnTab", () => {
  it("leaves the tab alone while the opponent plays", () => {
    expect(turnTab(false, false)).toEqual({ icon: ICON });
    expect(turnTab(false, true)).toEqual({ icon: ICON });
  });

  it("names your turn in the title", () => {
    expect(turnTab(true, false).title).toMatch(/^● /);
    expect(turnTab(true, false).icon).toBe(ICON);
  });

  it("puts a dot on the icon when the turn waits in a hidden tab", () => {
    expect(turnTab(true, true).icon).toBe(ICON_WITH_DOT);
  });

  it("draws the dot over the site's own icon", () => {
    const svg = decodeURIComponent(ICON_WITH_DOT.slice("data:image/svg+xml,".length));
    expect(svg).toContain("<circle");
    expect(svg).toContain('fill="#0e3b2c"');
  });
});
