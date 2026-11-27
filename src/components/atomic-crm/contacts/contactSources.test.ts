import { describe, expect, it } from "vitest";

import { parseContactSource } from "./contactSources";

describe("parseContactSource", () => {
  it("maps spreadsheet labels to source ids regardless of case and accents", () => {
    expect(parseContactSource("Pauta Meta")).toBe("meta_ads");
    expect(parseContactSource("InfoCasas")).toBe("infocasas");
    expect(parseContactSource("CARTEL")).toBe("sign");
    expect(parseContactSource(" WhatsApp directo ")).toBe("whatsapp");
    expect(parseContactSource("Referido")).toBe("referral");
    expect(parseContactSource("Otro")).toBe("other");
  });

  it("keeps values that are already source ids", () => {
    expect(parseContactSource("meta_ads")).toBe("meta_ads");
    expect(parseContactSource("whatsapp")).toBe("whatsapp");
  });

  it("returns null for empty values", () => {
    expect(parseContactSource("")).toBeNull();
    expect(parseContactSource("   ")).toBeNull();
    expect(parseContactSource(undefined)).toBeNull();
  });

  it("falls back to other for unknown values", () => {
    expect(parseContactSource("Feria inmobiliaria")).toBe("other");
  });
});
