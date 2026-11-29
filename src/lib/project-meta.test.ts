import { describe, expect, it } from "vitest";
import { getNoteDateShort, getProjectMonthShort, projectMonthStart } from "@/lib/project-meta";

describe("getProjectMonthShort", () => {
  it("formats a YYYY-MM month as the compact row label", () => {
    expect(getProjectMonthShort("2026-05")).toBe("05 / 2026");
  });
});

describe("getNoteDateShort", () => {
  it("formats a YYYY-MM-DD day in the same style as the month label", () => {
    expect(getNoteDateShort("2026-11-02")).toBe("02 / 11 / 2026");
  });
});

describe("projectMonthStart", () => {
  it("returns the first day of the month in UTC", () => {
    expect(projectMonthStart("2026-09").toISOString()).toBe("2026-09-01T00:00:00.000Z");
  });
});
