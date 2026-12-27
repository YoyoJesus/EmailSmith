// @vitest-environment jsdom
import { flushSync, mount, unmount } from "svelte";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import Page from "../routes/+page.svelte";
import {
  STORAGE_KEY,
  addSignature,
  createLibrary,
  loadLibrary,
  saveLibrary,
} from "./store";
import { defaultSignatureData } from "./types";

// Newer Node versions define their own localStorage, which hides the jsdom one.
function memoryStorage() {
  const values = new Map<string, string>();
  return {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => void values.set(key, value),
    removeItem: (key: string) => void values.delete(key),
    clear: () => values.clear(),
  };
}

let page: Record<string, unknown>;

function named(name: string) {
  return { ...structuredClone(defaultSignatureData), name };
}

function savedNames() {
  return loadLibrary(localStorage).library.signatures.map((s) => s.data.name);
}

function nameInput() {
  return document.querySelector<HTMLInputElement>('[placeholder="Jane Doe"]')!;
}

function type(value: string) {
  nameInput().value = value;
  nameInput().dispatchEvent(new Event("input", { bubbles: true }));
  flushSync();
}

// Browsers send this event only to the other tabs on the same origin.
function notifyFromOtherTab(key: string | null) {
  window.dispatchEvent(new StorageEvent("storage", { key }));
  flushSync();
}

const original = createLibrary(named("Work"), "Work");

beforeEach(() => {
  vi.stubGlobal("localStorage", memoryStorage());
  saveLibrary(localStorage, original);
  page = mount(Page, { target: document.body });
  flushSync();
});

afterEach(() => {
  unmount(page);
  document.body.innerHTML = "";
  vi.unstubAllGlobals();
});

describe("changes from another tab", () => {
  it("keeps a signature added in another tab when this tab is edited", () => {
    saveLibrary(localStorage, addSignature(original, "New", named("School")));
    notifyFromOtherTab(STORAGE_KEY);

    expect(nameInput().value).toBe("Work");
    type("Office");
    expect(savedNames()).toEqual(["Office", "School"]);
  });

  it("does not write back, so two tabs cannot trigger each other forever", () => {
    saveLibrary(localStorage, addSignature(original, "New", named("School")));
    const before = localStorage.getItem(STORAGE_KEY);
    notifyFromOtherTab(STORAGE_KEY);

    expect(localStorage.getItem(STORAGE_KEY)).toBe(before);
  });

  it("resets without saving when another tab deletes the data", () => {
    for (const key of [STORAGE_KEY, null]) {
      localStorage.clear();
      notifyFromOtherTab(key);

      expect(nameInput().value).toBe("");
      expect(localStorage.getItem(STORAGE_KEY)).toBeNull();
    }
  });
});

describe("typing before saved data loads", () => {
  function remountAndType(value: string) {
    unmount(page);
    page = mount(Page, { target: document.body });
    type(value);
  }

  it("keeps and saves the text on a first visit", () => {
    localStorage.clear();
    remountAndType("Early");

    expect(nameInput().value).toBe("Early");
    expect(savedNames()).toEqual(["Early"]);
  });

  it("does not replace existing saved data", () => {
    remountAndType("Early");

    expect(nameInput().value).toBe("Work");
    expect(savedNames()).toEqual(["Work"]);
  });
});
