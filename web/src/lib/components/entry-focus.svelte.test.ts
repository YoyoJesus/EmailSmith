// @vitest-environment jsdom
import { flushSync, mount, tick, unmount } from "svelte";
import { afterEach, describe, expect, it } from "vitest";
import { defaultSignatureData } from "#lib/types.js";
import InfoForm from "./forms/InfoForm.svelte";
import SocialForm from "./forms/SocialForm.svelte";

let component: Record<string, unknown>;

afterEach(() => {
  unmount(component);
  document.body.innerHTML = "";
});

function buttons(prefix: string) {
  return [
    ...document.querySelectorAll<HTMLButtonElement>(
      `button[aria-label^="${prefix}"]`,
    ),
  ];
}

async function activate(button: HTMLButtonElement) {
  button.focus();
  button.click();
  await tick();
}

for (const [list, Form, addLabel] of [
  ["titles", InfoForm, "+ Add title"],
  ["social links", SocialForm, "+ Add link"],
] as const) {
  describe(`Keyboard focus for ${list}`, () => {
    function render(count: number) {
      const data = $state(structuredClone(defaultSignatureData));
      data.titles = Array.from({ length: count }, () => ({
        title: "",
        organization: "",
        url: "",
      }));
      data.socialLinks = Array.from({ length: count }, () => ({
        platform: "linkedin",
        url: "",
      }));
      component = mount(Form, { target: document.body, props: { data } });
      flushSync();
    }

    for (const [position, index, target] of [
      ["first", 0, 1],
      ["middle", 1, 2],
      ["last", 3, 2],
    ] as const) {
      it(`focuses the adjacent Remove button after removing the ${position} entry`, async () => {
        render(4);
        const remove = buttons("Remove ");
        await activate(remove[index]);
        expect(buttons("Remove ")).toHaveLength(3);
        expect(document.activeElement).toBe(remove[target]);
      });
    }

    it("focuses the list's Add button after removing its only entry", async () => {
      render(1);
      const add = [...document.querySelectorAll("button")].find(
        (button) => button.textContent?.trim() === addLabel,
      );
      await activate(buttons("Remove ")[0]);
      expect(buttons("Remove ")).toHaveLength(0);
      expect(document.activeElement).toBe(add);
    });

    it("keeps focus on the moved entry and switches direction at the boundary", async () => {
      render(3);
      const [up, down] = buttons("Move ");
      await activate(down);
      expect(buttons("Move ")[3]).toBe(down);
      expect(document.activeElement).toBe(down);
      await activate(down);
      expect(buttons("Move ")[4]).toBe(up);
      expect(document.activeElement).toBe(up);
    });
  });
}
