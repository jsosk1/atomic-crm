import { address, datatype, lorem, random } from "faker/locale/en_US";

import type { Property, PropertyShare } from "../../../types";
import type { Db } from "./types";
import { generatePropertyCode } from "../../../properties/propertyUtils";
import { randomDate } from "./utils";

const PROPERTY_TYPES = ["house", "apartment", "land", "commercial", "office"];
const NEIGHBORHOODS = [
  "Villa Morra",
  "Carmelitas",
  "Recoleta",
  "Mburucuyá",
  "Las Lomas",
  "Sajonia",
];

export const generateProperties = (db: Db): Property[] =>
  Array.from(Array(20).keys()).map((id) => {
    const propertyType = random.arrayElement(PROPERTY_TYPES);
    const operation = random.arrayElement(["sale", "rent"]);
    const currency = random.arrayElement(["PYG", "USD"]);
    const created_at = randomDate().toISOString();
    const price =
      currency === "USD"
        ? datatype.number({ min: 300, max: 900 }) *
          (operation === "sale" ? 500 : 2)
        : datatype.number({ min: 30, max: 900 }) *
          (operation === "sale" ? 5_000_000 : 50_000);
    return {
      id,
      title: `${propertyType[0].toUpperCase()}${propertyType.slice(1)} ${lorem.word()}`,
      property_type: propertyType,
      operation,
      price,
      currency,
      address: address.streetAddress(),
      neighborhood: random.arrayElement(NEIGHBORHOODS),
      city: "Asunción",
      bedrooms:
        propertyType === "land" ? null : datatype.number({ min: 1, max: 5 }),
      bathrooms:
        propertyType === "land" ? null : datatype.number({ min: 1, max: 4 }),
      built_area:
        propertyType === "land" ? null : datatype.number({ min: 40, max: 400 }),
      land_area: datatype.number({ min: 200, max: 1500 }),
      parking_spaces: datatype.number({ min: 0, max: 3 }),
      agency: datatype.boolean() ? null : `${lorem.word()} Propiedades`,
      description: lorem.paragraph(),
      sales_id: random.arrayElement(db.sales).id,
      created_at,
      updated_at: created_at,
      code: generatePropertyCode(),
      listing_agency: random.arrayElement([
        null,
        "c21",
        "remax",
        "independent_agency",
        "independent_colleague",
        "several_colleagues",
      ]),
      listed_at: created_at.slice(0, 10),
      status_updated_at: randomDate(new Date(created_at))
        .toISOString()
        .slice(0, 10),
    };
  });

export const generatePropertyShares = (db: Db): PropertyShare[] =>
  Array.from(Array(40).keys()).map((id) => {
    const shared_at = randomDate().toISOString();
    return {
      id,
      property_id: random.arrayElement(db.properties).id,
      contact_id: random.arrayElement(db.contacts).id,
      shared_at: datatype.boolean() ? shared_at.split("T")[0] : null,
      comment: datatype.boolean() ? lorem.sentence() : null,
      sales_id: random.arrayElement(db.sales).id,
      created_at: shared_at,
      visited_at: datatype.boolean() ? shared_at.split("T")[0] : null,
    };
  });
