import { describe, expect, it } from "vitest";
import { fileStem, htmlDocument } from "./download";

describe("fileStem", () => {
  it("keeps safe characters and falls back when empty", () => {
    expect(fileStem("Work signature")).toBe("Work-signature");
    expect(fileStem("../../etc/passwd")).toBe("etc-passwd");
    expect(fileStem("a\u0000b/c\\d:e*f?g")).toBe("a-b-c-d-e-f-g");
    expect(fileStem("Café")).toBe("Café");
    expect(fileStem("Cafe\u0301")).toBe("Café");
    expect(fileStem("Jörg Müller")).toBe("Jörg-Müller");
    expect(fileStem("Jo\u0308rg Mu\u0308ller")).toBe("Jörg-Müller");
    expect(fileStem("日本語")).toBe("日本語");
    expect(fileStem("Работа")).toBe("Работа");
    expect(fileStem("東京か\u3099す")).toBe("東京がす");
    expect(fileStem("العربية ١٢٣")).toBe("العربية-١٢٣");
    expect(fileStem("***")).toBe("signature");
    expect(fileStem("\u0301")).toBe("signature");
    expect(fileStem(".\u0301")).toBe("signature");
    expect(fileStem("a/\u0301b")).toBe("a-b");
  });

  it("limits to 60 characters without splitting characters", () => {
    expect(fileStem("a".repeat(65))).toBe("a".repeat(60));
    expect(fileStem("a".repeat(59) + "𠮷b")).toBe("a".repeat(59) + "𠮷");
    expect(fileStem("a".repeat(59) + "किb")).toBe("a".repeat(59) + "कि");
    expect(fileStem("𠮷".repeat(65))).toBe("𠮷".repeat(60));
    expect(fileStem("a".repeat(59) + "-b")).toBe("a".repeat(59));
  });
});

describe("htmlDocument", () => {
  it("wraps the signature in a UTF-8 document", () => {
    const doc = htmlDocument("<table></table>");
    expect(doc.startsWith("<!DOCTYPE html>")).toBe(true);
    expect(doc).toContain('<meta charset="utf-8">');
    expect(doc).toContain("<body>\n<table></table>\n</body>");
  });
});
