// @vitest-environment jsdom
import { flushSync, mount, unmount } from "svelte";
import { afterEach, describe, expect, it, vi } from "vitest";
import { MAX_LIST_LENGTH, MAX_TEXT_LENGTH } from "#lib/signature-schema.js";
import { defaultSignatureData } from "#lib/types.js";
import Page from "../../routes/+page.svelte";
import InfoForm from "./forms/InfoForm.svelte";
import ContactForm from "./forms/ContactForm.svelte";
import SocialForm from "./forms/SocialForm.svelte";
import LayoutForm from "./forms/LayoutForm.svelte";

let component: Record<string, unknown> | undefined;

afterEach(() => {
  if (component) unmount(component);
  component = undefined;
  document.body.innerHTML = "";
  vi.unstubAllGlobals();
});

function button(label: string) {
  return [...document.querySelectorAll("button")].find((b) =>
    b.textContent?.trim().startsWith(label),
  )!;
}

function openPage(clipboard: Partial<Clipboard>) {
  vi.stubGlobal("navigator", { clipboard });
  document.execCommand = () => false;
  component = mount(Page, { target: document.body });
  flushSync();
}

describe("Copy feedback", () => {
  const status = () => document.querySelector('header [role="status"]')!;

  it("marks the signature button and announces a rich copy", async () => {
    vi.stubGlobal("ClipboardItem", class {});
    openPage({ write: async () => {} });
    expect(status().getAttribute("aria-live")).toBe("polite");
    button("Copy signature").click();
    await vi.waitFor(() => expect(button("Copied")).toBeDefined());
    expect(status().textContent?.trim()).toBe("Signature copied to clipboard.");
  });

  it("distinguishes the plain-text fallback and failure", async () => {
    const writeText = vi.fn(async () => {});
    openPage({ writeText });
    button("Copy signature").click();
    await vi.waitFor(() => expect(button("Copied as HTML")).toBeDefined());
    writeText.mockRejectedValue(new Error("blocked"));
    button("Copied as HTML").click();
    await vi.waitFor(() => expect(button("Copy failed")).toBeDefined());
  });

  it("copies Typst from the menu without marking the signature button", async () => {
    const writeText = vi.fn(async (_text: string) => {});
    openPage({ writeText });
    button("More").click();
    flushSync();
    button("Copy Typst").click();
    await vi.waitFor(() =>
      expect(status().textContent?.trim()).toBe("Typst copied to clipboard."),
    );
    expect(writeText.mock.lastCall![0]).toContain("#set page");
    expect(button("Copy signature")).toBeDefined();
  });
});

describe("Page wiring", () => {
  it("labels the editor panel with the tab chosen by keyboard", () => {
    openPage({});
    const info = document.querySelector('[role="tab"]')!;
    info.dispatchEvent(
      new KeyboardEvent("keydown", { key: "ArrowLeft", bubbles: true }),
    );
    flushSync();
    const panel = document.getElementById("editor-panel")!;
    const tab = document.getElementById(panel.getAttribute("aria-labelledby")!);
    expect(tab?.textContent?.trim()).toBe("Colors");
    expect(tab?.getAttribute("aria-controls")).toBe(panel.id);
    expect(panel.querySelector("h2")?.textContent).toBe("Color Settings");
  });

  it("moves focus to the menu button when the footer hides", () => {
    openPage({});
    button("Hide footer").click();
    flushSync();
    expect(document.querySelector("footer")).toBeNull();
    expect(document.activeElement).toBe(button("More"));
  });
});

describe("Editor form input limits", () => {
  it("applies MAX_TEXT_LENGTH to all limited text inputs and caps titles at MAX_LIST_LENGTH", () => {
    const data = structuredClone(defaultSignatureData);
    data.titles = [{ title: "", organization: "", url: "" }];
    component = mount(InfoForm, { target: document.body, props: { data } });

    const expectedMax = String(MAX_TEXT_LENGTH);
    for (const selector of [
      'input[placeholder="Jane Doe"]',
      'input[placeholder="she/her"]',
      'input[placeholder="Computer Science Student"]',
      'input[placeholder="Example University"]',
      'input[placeholder="President"]',
      'input[placeholder="Example Club"]',
    ]) {
      const input = document.querySelector<HTMLInputElement>(selector)!;
      expect(input.getAttribute("maxlength")).toBe(expectedMax);
    }

    const addButton = [...document.querySelectorAll("button")].find((b) =>
      b.textContent?.includes("Add title"),
    )!;
    expect(addButton.disabled).toBe(false);

    unmount(component);
    document.body.innerHTML = "";

    const fullData = structuredClone(defaultSignatureData);
    fullData.titles = Array.from({ length: MAX_LIST_LENGTH }, () => ({
      title: "",
      organization: "",
      url: "",
    }));
    component = mount(InfoForm, {
      target: document.body,
      props: { data: fullData },
    });
    const fullAddButton = [...document.querySelectorAll("button")].find((b) =>
      b.textContent?.includes("Add title"),
    )!;
    expect(fullAddButton.disabled).toBe(true);
    fullAddButton.click();
    flushSync();
    expect(fullData.titles).toHaveLength(MAX_LIST_LENGTH);
  });

  it("applies MAX_TEXT_LENGTH to ContactForm email and phone inputs", () => {
    const data = structuredClone(defaultSignatureData);
    component = mount(ContactForm, { target: document.body, props: { data } });

    const expectedMax = String(MAX_TEXT_LENGTH);
    expect(
      document.querySelector('input[type="email"]')?.getAttribute("maxlength"),
    ).toBe(expectedMax);
    expect(
      document.querySelector('input[type="tel"]')?.getAttribute("maxlength"),
    ).toBe(expectedMax);
  });

  it("applies MAX_TEXT_LENGTH to CTA text and caps social links at MAX_LIST_LENGTH", () => {
    const data = structuredClone(defaultSignatureData);
    component = mount(SocialForm, { target: document.body, props: { data } });

    expect(
      document
        .querySelector('input[placeholder="Book a meeting"]')
        ?.getAttribute("maxlength"),
    ).toBe(String(MAX_TEXT_LENGTH));

    const addButton = [...document.querySelectorAll("button")].find((b) =>
      b.textContent?.includes("Add link"),
    )!;
    expect(addButton.disabled).toBe(false);

    unmount(component);
    document.body.innerHTML = "";

    const fullData = structuredClone(defaultSignatureData);
    fullData.socialLinks = Array.from({ length: MAX_LIST_LENGTH }, () => ({
      platform: "linkedin",
      url: "",
    }));
    component = mount(SocialForm, {
      target: document.body,
      props: { data: fullData },
    });
    const fullAddButton = [...document.querySelectorAll("button")].find((b) =>
      b.textContent?.includes("Add link"),
    )!;
    expect(fullAddButton.disabled).toBe(true);
    fullAddButton.click();
    flushSync();
    expect(fullData.socialLinks).toHaveLength(MAX_LIST_LENGTH);
  });

  it("applies MAX_TEXT_LENGTH to LayoutForm sign-off text input", () => {
    const data = structuredClone(defaultSignatureData);
    data.layout.showSignoff = true;
    component = mount(LayoutForm, { target: document.body, props: { data } });

    expect(
      document
        .querySelector('input[placeholder="Best regards,"]')
        ?.getAttribute("maxlength"),
    ).toBe(String(MAX_TEXT_LENGTH));
  });
});
