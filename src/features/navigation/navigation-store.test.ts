// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from "vitest";
import { navigationStore, startNavigation } from "./navigation-store";

describe("navigationStore", () => {
  beforeEach(() => navigationStore.getState().done());

  it("is pending from start until done", () => {
    expect(navigationStore.getState().pending).toBe(false);
    startNavigation("/collections");
    expect(navigationStore.getState().pending).toBe(true);
    navigationStore.getState().done();
    expect(navigationStore.getState().pending).toBe(false);
  });

  it("doesn't start for the page you are on", () => {
    startNavigation(window.location.pathname + window.location.search);
    expect(navigationStore.getState().pending).toBe(false);
  });
});
