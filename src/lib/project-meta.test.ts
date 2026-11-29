import { describe, expect, it } from "vitest";
import { getNoteMonth, getNoteYear, getProjectMonthShort, projectMonthStart } from "@/lib/project-meta";

describe("getProjectMonthShort", () => {
  it("formats a YYYY-MM month as the compact row label", () => {
    expect(getProjectMonthShort("2026-05")).toBe("05 / 2026");
  });
});

describe("getNoteMonth", () => {
  it("formats a YYYY-MM-DD day as the short month and year", () => {
    expect(getNoteMonth("2026-11-02")).toBe("Nov 2026");
    expect(getNoteMonth("2026-01-01")).toBe("Jan 2026");
  });
});

describe("getNoteYear", () => {
  it("reads the year of a YYYY-MM-DD day", () => {
    expect(getNoteYear("2026-11-02")).toBe("2026");
  });
});

describe("projectMonthStart", () => {
  it("returns the first day of the month in UTC", () => {
    expect(projectMonthStart("2026-09").toISOString()).toBe("2026-09-01T00:00:00.000Z");
  });
});
