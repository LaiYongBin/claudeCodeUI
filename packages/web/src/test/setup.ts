// Mock window.matchMedia（仅在浏览器环境下）
if (typeof window === 'undefined') {
  // Node 环境不需要 mock
} else
Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: (query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => false,
  }),
})
