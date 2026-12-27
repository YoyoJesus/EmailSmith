// @vitest-environment jsdom
import { flushSync, mount, unmount } from "svelte";
import { afterEach, describe, expect, it, vi } from "vitest";
import { MAX_LIST_LENGTH, MAX_TEXT_LENGTH } from "#lib/signature-schema.js";
import { defaultSignatureData } from "#lib/types.js";
import AppHeader from "./AppHeader.svelte";
import TabBar from "./TabBar.svelte";
import InfoForm from "./forms/InfoForm.svelte";
import ContactForm from "./forms/ContactForm.svelte";
import SocialForm from "./forms/SocialForm.svelte";
import LayoutForm from "./forms/LayoutForm.svelte";

let component: Record<string, unknown> | undefined;

afterEach(() => {
  if (component) unmount(component);
  component = undefined;
  document.body.innerHTML = "";
});

function header(props: Partial<Record<string, unknown>> = {}) {
  const handlers = {
    onCopySignature: vi.fn(),
    onCopyHtml: vi.fn(),
    onCopyTypst: vi.fn(),
    onDownload: vi.fn(),
    onClearData: vi.fn(),
  };
  component = mount(AppHeader, {
    target: document.body,
    props: {
      viewMode: "preview",
      copyStatus: "",
      copied: null,
      ...handlers,
      ...props,
    },
  });
  const copyButton = [...document.querySelectorAll("button")].find((b) =>
    /Cop/.test(b.textContent ?? ""),
  )!;
  return { handlers, copyButton };
}

describe("AppHeader copy feedback", () => {
  it("calls the signature copy handler", () => {
    const { handlers, copyButton } = header();
    expect(copyButton.textContent?.trim()).toBe("Copy signature");
    copyButton.click();
    expect(handlers.onCopySignature).toHaveBeenCalledOnce();
  });

  it("only marks the signature button for signature copies", () => {
    expect(
      header({ copied: { action: "html", outcome: "copied" } }).copyButton
        .textContent,
    ).toContain("Copy signature");
  });

  it("distinguishes rich copy, fallback, and failure", () => {
    expect(
      header({ copied: { action: "signature", outcome: "copied" } }).copyButton
        .textContent,
    ).toContain("Copied");
    unmount(component!);
    document.body.innerHTML = "";
    expect(
      header({ copied: { action: "signature", outcome: "fallback" } })
        .copyButton.textContent,
    ).toContain("Copied as HTML");
  });

  it("shows the status message in a live region", () => {
    header({ copyStatus: "HTML copied to clipboard." });
    const status = document.querySelector('[role="status"]');
    expect(status?.getAttribute("aria-live")).toBe("polite");
    expect(status?.textContent?.trim()).toBe("HTML copied to clipboard.");
  });

  it("runs menu copy actions", async () => {
    const { handlers } = header();
    document
      .querySelector<HTMLButtonElement>('[aria-haspopup="menu"]')!
      .click();
    await Promise.resolve();
    flushSync();
    const item = [...document.querySelectorAll('[role="menuitem"]')].find(
      (el) => el.textContent?.includes("Copy Typst"),
    ) as HTMLElement;
    item.click();
    expect(handlers.onCopyTypst).toHaveBeenCalledOnce();
    expect(handlers.onCopySignature).not.toHaveBeenCalled();
  });
});

describe("TabBar", () => {
  const tabs = [
    { id: "info", label: "Info", group: "content" },
    { id: "photo", label: "Photo", group: "content" },
    { id: "colors", label: "Colors", group: "appearance" },
  ] as const;

  it("exposes tabs with selection state and arrow-key navigation", async () => {
    const props = { activeTab: "info" };
    component = mount(TabBar, {
      target: document.body,
      props: {
        tabs: [...tabs],
        idPrefix: "t",
        get activeTab() {
          return props.activeTab;
        },
        set activeTab(value: string) {
          props.activeTab = value;
        },
      },
    });

    const tablist = document.querySelector('[role="tablist"]')!;
    const all = [...document.querySelectorAll('[role="tab"]')];
    expect(all.map((t) => t.getAttribute("aria-selected"))).toEqual([
      "true",
      "false",
      "false",
    ]);
    expect(all[0].getAttribute("aria-controls")).toBe("t-panel");

    tablist.dispatchEvent(
      new KeyboardEvent("keydown", { key: "ArrowLeft", bubbles: true }),
    );
    expect(props.activeTab).toBe("colors");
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
