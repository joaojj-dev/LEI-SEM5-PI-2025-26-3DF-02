// Extend JQuery typings for test helpers that call `.setUsers(...)`
// This prevents TS2339 in Cypress tests when tests use a helper that
// attaches `setUsers` to DOM elements.

export {};

declare global {
  interface JQuery<TElement = HTMLElement> {
    setUsers?: (users: any[]) => void;
  }
}

