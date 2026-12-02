/** Simulate a viewport width for `matchMedia` min-width queries in jsdom. */
export function setViewportWidth(width: number): void {
  Object.defineProperty(window, "matchMedia", {
    configurable: true,
    writable: true,
    value: (query: string) => {
      const minWidth = /min-width:\s*(\d+)px/.exec(query)?.[1];
      const dark = query.includes("prefers-color-scheme: dark");
      return {
        matches: dark ? false : minWidth !== undefined && width >= Number(minWidth),
        media: query,
        onchange: null,
        addEventListener: () => undefined,
        removeEventListener: () => undefined,
        addListener: () => undefined,
        removeListener: () => undefined,
        dispatchEvent: () => false,
      };
    },
  });
}
