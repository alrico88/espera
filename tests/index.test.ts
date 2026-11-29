import { afterEach, beforeEach, describe, expect, it, vi } from "vite-plus/test";
import { convertToMilliseconds, sleep, Unit } from "../src/index.ts";

describe("Test time conversion", () => {
  it("Should return the correct amount of milliseconds in 2 minutes", () => {
    expect(convertToMilliseconds(2, Unit.minutes)).toBe(120000);
  });

  it("Should return the correct amount of milliseconds in 2 hours", () => {
    expect(convertToMilliseconds(2, Unit.hours)).toBe(7200000);
  });

  it.each([
    [Unit.milliseconds, 1],
    [Unit.seconds, 1000],
    [Unit.minutes, 60_000],
    [Unit.hours, 3_600_000],
    [Unit.days, 86_400_000],
  ])("Should convert one unit %i to %i milliseconds", (unit, expected) => {
    expect(convertToMilliseconds(1, unit)).toBe(expected);
  });

  it("Should support fractional amounts", () => {
    expect(convertToMilliseconds(1.5, Unit.seconds)).toBe(1500);
  });

  it("Should return zero for zero", () => {
    expect(convertToMilliseconds(0, Unit.days)).toBe(0);
  });
});

describe("Unit enum", () => {
  it("Should keep the published numeric values", () => {
    expect(Unit.milliseconds).toBe(0);
    expect(Unit.seconds).toBe(1);
    expect(Unit.minutes).toBe(2);
    expect(Unit.hours).toBe(3);
    expect(Unit.days).toBe(4);
    expect(Unit[Unit.days]).toBe("days");
  });
});

describe("Test waiting time", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("Should not resolve a promise before the timeout has passed", async () => {
    const resolved = vi.fn();
    const promise = sleep(4, Unit.seconds).then(resolved);

    await vi.advanceTimersByTimeAsync(3999);
    expect(resolved).not.toHaveBeenCalled();

    await vi.advanceTimersByTimeAsync(1);
    await promise;
    expect(resolved).toHaveBeenCalledOnce();
  });

  it("Should resolve with undefined", async () => {
    const promise = sleep(2, Unit.minutes);
    await vi.advanceTimersByTimeAsync(120_000);
    await expect(promise).resolves.toBeUndefined();
  });

  it("Should schedule a timer with the converted delay", () => {
    const spy = vi.spyOn(globalThis, "setTimeout");
    void sleep(1, Unit.hours);
    expect(spy).toHaveBeenCalledWith(expect.any(Function), 3_600_000);
  });
});

describe("Test waiting time with real timers", () => {
  it("Should wait at least the requested time", async () => {
    const start = performance.now();
    await sleep(50, Unit.milliseconds);
    expect(performance.now() - start).toBeGreaterThanOrEqual(45);
  });
});
