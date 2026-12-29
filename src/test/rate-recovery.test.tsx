import { act, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { useRates } from "@/hooks/use-rates";
class MockEventSource {
  static instances: MockEventSource[] = [];
  onmessage: ((event: { data: string }) => void) | null = null;
  onerror: (() => void) | null = null;
  closed = false;
  constructor(public url: string) {
    MockEventSource.instances.push(this);
  }
  close() {
    this.closed = true;
  }
}
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  MockEventSource.instances = [];
});
describe("SSE recovery", () => {
  it("switches BCV to the backup on an error and keeps the last rate", () => {
    vi.useFakeTimers();
    vi.stubGlobal("EventSource", MockEventSource);
    const { result, unmount } = renderHook(() => useRates());
    const primary = MockEventSource.instances.find((s) => s.url.endsWith("/info1"))!;
    act(() => primary.onmessage?.({ data: "950.05 Bs." }));
    expect(result.current.rates["dolar"]?.value).toBe(950.05);
    act(() => primary.onerror?.());
    expect(result.current.rates["dolar"]?.stale).toBe(true);
    expect(primary.closed).toBe(true);
    act(() => vi.advanceTimersByTime(5000));
    const backup = MockEventSource.instances.find((s) => s.url.endsWith("/info8"))!;
    expect(backup).toBeDefined();
    act(() => backup.onmessage?.({ data: "951 Bs." }));
    expect(result.current.rates["dolar"]?.value).toBe(951);
    unmount();
    expect(backup.closed).toBe(true);
  });
  it("moves to a PayPal backup when no data arrives within the timeout", () => {
    vi.useFakeTimers();
    vi.stubGlobal("EventSource", MockEventSource);
    const { unmount } = renderHook(() => useRates());
    act(() => vi.advanceTimersByTime(23000));
    expect(MockEventSource.instances.some((s) => s.url.endsWith("/info10"))).toBe(true);
    unmount();
    expect(MockEventSource.instances.every((s) => s.closed)).toBe(true);
  });
});
