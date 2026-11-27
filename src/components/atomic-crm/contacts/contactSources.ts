import { useTranslate } from "ra-core";

/** How a lead reached us. Stored as these ids in contacts.source. */
export const CONTACT_SOURCES = [
  "meta_ads",
  "infocasas",
  "sign",
  "whatsapp",
  "referral",
  "other",
];

/** Translated { id, name } choices for the source select and filters. */
export const useContactSourceChoices = () => {
  const translate = useTranslate();
  return CONTACT_SOURCES.map((id) => ({
    id,
    name: translate(`resources.contacts.sources.${id}`),
  }));
};

const normalize = (value: string) =>
  value
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

// Spreadsheet values (labels as typed by the user) mapped to source ids
const SOURCE_ALIASES: Record<string, string> = {
  "pauta meta": "meta_ads",
  meta: "meta_ads",
  "meta ads": "meta_ads",
  facebook: "meta_ads",
  instagram: "meta_ads",
  cartel: "sign",
  letrero: "sign",
  "whatsapp directo": "whatsapp",
  wpp: "whatsapp",
  referido: "referral",
  referida: "referral",
  otro: "other",
  otra: "other",
};

/**
 * Turns an imported value ("Pauta Meta", "WhatsApp directo", "meta_ads"...)
 * into a source id. Unknown non-empty values become "other".
 */
export const parseContactSource = (
  value: string | null | undefined,
): string | null => {
  if (!value?.trim()) return null;
  const key = normalize(value);
  const asId = key.replace(/ /g, "_");
  if (CONTACT_SOURCES.includes(asId)) return asId;
  return SOURCE_ALIASES[key] ?? "other";
};
