import { act, renderHook } from "@testing-library/react";

import { useCountdown } from "@/hooks/useCountdown";
import { useDebounce } from "@/hooks/useDebounce";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { setViewportWidth } from "@/test/matchMedia";

describe("generic hooks", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it("useDebounce waits for the value to settle", () => {
    const { result, rerender } = renderHook(({ value }) => useDebounce(value, 400), {
      initialProps: { value: "a" },
    });

    rerender({ value: "ab" });
    act(() => {
      vi.advanceTimersByTime(399);
    });
    expect(result.current).toBe("a");
    act(() => {
      vi.advanceTimersByTime(1);
    });
    expect(result.current).toBe("ab");
  });

  it("useCountdown ticks down once per second and restarts on a new key", () => {
    const { result, rerender } = renderHook(({ key }) => useCountdown(2, key), {
      initialProps: { key: "first" },
    });

    expect(result.current).toBe(2);
    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(result.current).toBe(1);
    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(result.current).toBe(0);
    rerender({ key: "second" });
    expect(result.current).toBe(2);
  });

  it("useMediaQuery reflects matchMedia", () => {
    setViewportWidth(1000);

    expect(renderHook(() => useMediaQuery("(min-width: 900px)")).result.current).toBe(true);
    expect(renderHook(() => useMediaQuery("(min-width: 1200px)")).result.current).toBe(false);
  });
});
