// @vitest-environment jsdom
import { flushSync, mount, unmount } from "svelte";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import Page from "../../routes/+page.svelte";
import { JOBSMITH_BRIDGE_URL, JOBSMITH_ORIGIN } from "../jobsmith";
import {
  addSignature,
  canAddSignature,
  createLibrary,
  exportSignature,
  importSignature,
  loadLibrary,
  saveLibrary,
} from "../store";
import { defaultSignatureData } from "../types";

// Newer Node versions define their own localStorage, which hides the jsdom one.
function memoryStorage() {
  const values = new Map<string, string>();
  return {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => void values.set(key, value),
    removeItem: (key: string) => void values.delete(key),
  };
}

const named = (name: string) => ({
  ...structuredClone(defaultSignatureData),
  name,
});
const content = exportSignature({
  id: "x",
  name: "From job",
  data: named("Job Person"),
});

let page: Record<string, unknown>;
let send: ReturnType<typeof vi.fn>;

const frame = () => document.querySelector("iframe");
const button = (label: string) =>
  [...document.querySelectorAll("button")].find(
    (b) => b.textContent?.trim() === label,
  )!;
const saved = () => loadLibrary(localStorage).library.signatures;
const alertText = () => document.querySelector('[role="alert"]')?.textContent;

function open(hash: string, library = createLibrary(named("Work"), "Work")) {
  saveLibrary(localStorage, library);
  history.replaceState(null, "", hash || location.pathname);
  page = mount(Page, { target: document.body });
  flushSync();
}

async function receive(data: unknown) {
  window.dispatchEvent(
    new MessageEvent("message", {
      data,
      origin: JOBSMITH_ORIGIN,
      source: frame()!.contentWindow,
    }),
  );
  await new Promise((resolve) => setTimeout(resolve));
  flushSync();
}

/** Opens a linked job and answers the first load. */
async function link(signature: unknown, library?: typeof empty) {
  open("#job=job-1", library);
  send = vi.fn();
  frame()!.contentWindow!.postMessage = send as typeof window.postMessage;
  await receive({ type: "ready" });
  await reply({
    job: { company: "Example Inc", role: "Developer", signature },
  });
}

const empty = createLibrary(named("Work"), "Work");

async function reply(result: Record<string, unknown>) {
  await vi.waitFor(() => expect(send).toHaveBeenCalled());
  const { id } = send.mock.lastCall![0] as { id: number };
  await receive({ id, ok: true, ...result });
}

async function loadFromJob(signature: unknown) {
  button("Load from job").click();
  await new Promise((resolve) => setTimeout(resolve));
  await reply({
    job: { company: "Example Inc", role: "Developer", signature },
  });
  await vi.waitFor(() =>
    expect(button("Load from job").getAttribute("aria-disabled")).toBe("false"),
  );
}

beforeEach(() => vi.stubGlobal("localStorage", memoryStorage()));
afterEach(() => {
  unmount(page);
  document.body.innerHTML = "";
  vi.unstubAllGlobals();
});

it("loads the JobSmith page only when the address has a job ID", () => {
  open("");
  expect(frame()).toBeNull();
  history.replaceState(null, "", "#job=job-1");
  window.dispatchEvent(new Event("hashchange"));
  flushSync();
  expect(frame()?.getAttribute("src")).toBe(JOBSMITH_BRIDGE_URL);
});

it("opens the signature guide without losing the linked JobSmith job", async () => {
  await link(null);
  const guide = document.getElementById("signature-guide")!;
  const scroll = vi.fn();
  guide.scrollIntoView = scroll;
  const jump = document.querySelector<HTMLAnchorElement>(
    'a[href="#signature-guide"]',
  )!;

  jump.click();
  await new Promise((resolve) => setTimeout(resolve));
  flushSync();

  expect(document.activeElement).toBe(guide);
  expect(scroll).toHaveBeenCalledOnce();
  expect(location.hash).toBe("#job=job-1");
  expect(button("Load from job")).toBeDefined();
  expect(button("Save to job")).toBeDefined();
});

it("names the job and adds its signature without replacing one", async () => {
  await link({ name: "a.json", content });
  expect(document.body.textContent).toContain("Developer at Example Inc");
  expect(saved().map((s) => s.name)).toEqual(["Work"]);

  await loadFromJob({ name: "a.json", content });
  expect(saved().map((s) => [s.name, s.data.name])).toEqual([
    ["Work", "Work"],
    ["From job", "Job Person"],
  ]);
  expect(document.body.textContent).toContain("Imported From job.");
});

it("changes nothing when the list is full or the file is damaged", async () => {
  let library = empty;
  while (canAddSignature(library))
    library = addSignature(library, "", named("Other"));
  await link({ name: "a.json", content }, library);
  await loadFromJob({ name: "a.json", content });
  expect(alertText()).toContain("list of signatures is full");
  expect(saved()).toEqual(library.signatures);

  await loadFromJob({ name: "a.json", content: "{}" });
  expect(alertText()).toContain("not an EmailSmith signature export");
  expect(saved()).toEqual(library.signatures);
});

it("saves the live editor data as an export file", async () => {
  await link(null);
  const input = document.querySelector<HTMLInputElement>(
    '[placeholder="Jane Doe"]',
  )!;
  input.value = "Edited";
  input.dispatchEvent(new Event("input", { bubbles: true }));
  button("Save to job").click();
  await new Promise((resolve) => setTimeout(resolve));

  const [message, origin] = send.mock.lastCall!;
  expect(origin).toBe(JOBSMITH_ORIGIN);
  expect(message).toMatchObject({
    type: "save",
    jobId: "job-1",
    name: "Work.emailsmith.json",
  });
  expect(importSignature(message.content)).toMatchObject({
    ok: true,
    name: "Work",
    data: { name: "Edited" },
  });
  await reply({});
  expect(document.body.textContent).toContain("Signature saved to the job.");
});

it("points to Export when JobSmith cannot find the job", async () => {
  await link(null);
  button("Save to job").click();
  await new Promise((resolve) => setTimeout(resolve));
  await reply({ ok: false, error: "No <b>such</b> job." });
  expect(alertText()).toContain("No <b>such</b> job.");
  expect(alertText()).toContain("use Export");
});
