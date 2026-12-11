import { describe, expect, test } from "bun:test";
import { CATEGORIES, INTENSITIES, pickExcuse, rollRatings, type Category, type Intensity } from "./excuses";

const EXCUSE_CATEGORIES = CATEGORIES.filter((c) => c.id !== "random").map((c) => c.id) as Exclude<Category, "random">[];
const LEVELS = INTENSITIES.map((i) => i.id) as Intensity[];

describe("excuse content", () => {
  test("every category has at least 15 unique excuses across intensities", () => {
    for (const category of EXCUSE_CATEGORIES) {
      const seen = new Set<string>();
      for (const level of LEVELS) {
        for (let n = 0; n < 300; n++) seen.add(pickExcuse(category, level).id);
      }
      expect(seen.size).toBeGreaterThanOrEqual(15);
    }
  });

  test("picked excuses match the requested category and intensity", () => {
    for (const category of EXCUSE_CATEGORIES) {
      for (const level of LEVELS) {
        const excuse = pickExcuse(category, level);
        expect(excuse.category).toBe(category);
        expect(excuse.intensity).toBe(level);
        expect(excuse.text.length).toBeGreaterThan(0);
      }
    }
  });

  test("random category draws from all categories", () => {
    const categories = new Set<string>();
    for (let n = 0; n < 500; n++) categories.add(pickExcuse("random", "believable").category);
    expect(categories.size).toBe(EXCUSE_CATEGORIES.length);
  });

  test("excuse ids are unique", () => {
    const ids = new Set<string>();
    for (const category of EXCUSE_CATEGORIES) {
      for (const level of LEVELS) {
        for (let n = 0; n < 300; n++) ids.add(pickExcuse(category, level).id);
      }
    }
    // Each pool is 5-6 excuses, so 300 picks per pool reach all of them.
    expect(ids.size).toBe(EXCUSE_CATEGORIES.length * 16);
  });
});

describe("pickExcuse avoids repeats", () => {
  test("never returns the excuse to avoid when the pool has other options", () => {
    for (let n = 0; n < 1000; n++) {
      const first = pickExcuse("random", "ridiculous");
      const second = pickExcuse("random", "ridiculous", first.id);
      expect(second.id).not.toBe(first.id);
    }
  });

  test("never repeats back to back over a long run", () => {
    let last: string | undefined;
    for (let n = 0; n < 2000; n++) {
      const excuse = pickExcuse("meeting", "suspicious", last);
      expect(excuse.id).not.toBe(last);
      last = excuse.id;
    }
  });
});

describe("rollRatings", () => {
  test("all ratings stay between 0 and 100", () => {
    for (const level of LEVELS) {
      for (let n = 0; n < 500; n++) {
        const r = rollRatings(level);
        for (const value of [r.believability, r.creativity, r.bossBelieves]) {
          expect(value).toBeGreaterThanOrEqual(0);
          expect(value).toBeLessThanOrEqual(100);
          expect(Number.isInteger(value)).toBe(true);
        }
      }
    }
  });

  test("ridiculous excuses get lower believability than believable ones on average", () => {
    const average = (level: Intensity) => {
      let total = 0;
      for (let n = 0; n < 500; n++) total += rollRatings(level).believability;
      return total / 500;
    };
    expect(average("ridiculous")).toBeLessThan(average("believable"));
  });
});
