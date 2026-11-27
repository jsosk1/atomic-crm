import { format } from "date-fns";
import { type Identifier, useTranslate } from "ra-core";

import type { Property } from "../types";

export const PROPERTY_TYPES = [
  "house",
  "apartment",
  "land",
  "commercial",
  "office",
  "warehouse",
  "farm",
  "subdivision",
  "country_house",
  "duplex",
  "other",
];
export const PROPERTY_OPERATIONS = ["sale", "rent"];
export const LISTING_AGENCIES = [
  "c21",
  "remax",
  "independent_agency",
  "independent_colleague",
  "several_colleagues",
];
export const PROPERTY_CURRENCIES = [
  { id: "PYG", name: "₲ (PYG)" },
  { id: "USD", name: "US$ (USD)" },
];
export const DEFAULT_CURRENCY = "PYG";

/** Translated { id, name } choices for the property selects. */
export const usePropertyChoices = () => {
  const translate = useTranslate();
  return {
    typeChoices: PROPERTY_TYPES.map((id) => ({
      id,
      name: translate(`resources.properties.types.${id}`),
    })),
    operationChoices: PROPERTY_OPERATIONS.map((id) => ({
      id,
      name: translate(`resources.properties.operations.${id}`),
    })),
    listingAgencyChoices: LISTING_AGENCIES.map((id) => ({
      id,
      name: translate(`resources.properties.listing_agencies.${id}`),
    })),
  };
};

/** Price in Paraguayan format, e.g. "₲ 850.000.000" or "US$ 120.000". */
export const formatPrice = (
  price: number | null | undefined,
  currency: string | null | undefined,
) =>
  price == null
    ? ""
    : price.toLocaleString("es-PY", {
        style: "currency",
        currency: currency || DEFAULT_CURRENCY,
        maximumFractionDigits: 0,
      });

/** Today's date as YYYY-MM-DD in the user's local timezone. */
export const getTodayISODate = () => format(new Date(), "yyyy-MM-dd");

/** "2026-10-27" -> "27/10/2026" */
export const formatShareDate = (date: string | null | undefined) => {
  if (!date) return "";
  const [year, month, day] = date.slice(0, 10).split("-");
  return `${day}/${month}/${year}`;
};

/** Six random uppercase letters, e.g. "KQTBZM" (same rule as the database default). */
export const generatePropertyCode = () =>
  Array.from({ length: 6 }, () =>
    String.fromCharCode(65 + Math.floor(Math.random() * 26)),
  ).join("");

const normalize = (value: string | null | undefined) =>
  (value ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();

/**
 * Properties that can still be offered, sorted by title, keeping those whose
 * title or neighborhood contains the search text (ignoring case and accents).
 */
export const filterPropertiesForPicker = (
  properties: Property[],
  excludedIds: Identifier[],
  search: string,
): Property[] => {
  const excluded = new Set(excludedIds.map(String));
  const needle = normalize(search.trim());
  return properties
    .filter((property) => !excluded.has(String(property.id)))
    .filter(
      (property) =>
        !needle ||
        normalize(property.title).includes(needle) ||
        normalize(property.neighborhood).includes(needle),
    )
    .sort((a, b) =>
      a.title.localeCompare(b.title, "es", { sensitivity: "base" }),
    );
};
