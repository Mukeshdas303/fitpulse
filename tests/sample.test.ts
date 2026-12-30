import { describe, expect, it } from "vitest";
import { buildSampleData } from "../lib/providers/sample";

describe("sample data", () => {
  const end = new Date(2026, 11, 30);
  const data = buildSampleData(end);

  it("has 30 unique days ending on the given date", () => {
    expect(new Set(data.days.map((d) => d.date)).size).toBe(30);
    expect(data.days[29].date).toBe("2026-12-30");
  });

  it("is the same on every run", () => {
    expect(buildSampleData(end)).toEqual(data);
  });
});
