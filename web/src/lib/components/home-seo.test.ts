// @vitest-environment jsdom
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { mount, unmount } from "svelte";
import { expect, it } from "vitest";
import HomeMetadata from "./HomeMetadata.svelte";
import SignatureGuide from "./SignatureGuide.svelte";

const origin = "https://email.toolsmith.online/";

it("uses the canonical home URL and one shared social image", async () => {
  const metadata = mount(HomeMetadata, { target: document.body });
  try {
    const canonical = document.querySelector('link[rel="canonical"]');
    expect(canonical?.getAttribute("href")).toBe(origin);
    const image = document.querySelector('meta[property="og:image"]');
    expect(image?.getAttribute("content")).toBe(
      `${origin}emailsmith-social.png`,
    );
    const twitterImage = document.querySelector('meta[name="twitter:image"]');
    expect(twitterImage?.getAttribute("content")).toBe(
      image?.getAttribute("content"),
    );
    const png = readFileSync(join("static", "emailsmith-social.png"));
    expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([1200, 630]);
  } finally {
    await unmount(metadata);
  }
});

it("lists the canonical URL in the sitemap advertised by robots.txt", () => {
  const robots = readFileSync(join("static", "robots.txt"), "utf8");
  expect(robots).toContain(`Sitemap: ${origin}sitemap.xml`);
  const sitemap = readFileSync(join("static", "sitemap.xml"), "utf8");
  const xml = new DOMParser().parseFromString(sitemap, "application/xml");
  expect(xml.documentElement.localName).toBe("urlset");
  expect(xml.querySelector("loc")?.textContent).toBe(origin);
});

it("offers a sample signature and a Toolsmith link outside the optional footer", async () => {
  const guide = mount(SignatureGuide, { target: document.body });
  try {
    const link = document.querySelector(
      'a[href="https://www.toolsmith.online/"]',
    );
    expect(link?.textContent?.trim()).toBe("More free tools");
    expect(link?.closest("footer")).toBeNull();
    const sample = document.querySelector("figure img");
    expect(sample?.getAttribute("src")).toBe("/signature-example.png");
    expect(sample?.getAttribute("alt")).toContain("Jordan Lee");
  } finally {
    await unmount(guide);
  }
});
