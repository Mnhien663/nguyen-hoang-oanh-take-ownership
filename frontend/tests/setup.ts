// Extend expect with jest-dom matchers only in jsdom (component tests).
// Pure unit tests (money, shipping) run in jsdom too but don't need this explicitly.
import "@testing-library/jest-dom/vitest";
