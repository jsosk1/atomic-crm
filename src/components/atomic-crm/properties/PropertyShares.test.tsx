import { useDataProvider, type DataProvider } from "ra-core";
import { render } from "vitest-browser-react";

import { buildContact, StoryWrapper } from "@/test/StoryWrapper";
import type { Property, PropertyShare } from "../types";
import { filterPropertiesForPicker } from "./propertyUtils";
import { PropertySharesList } from "./PropertyShares";

const buildProperty = (overrides: Partial<Property>): Property => ({
  id: 1,
  title: "Property",
  code: "AAAAAA",
  created_at: "2026-01-01T00:00:00.000Z",
  updated_at: "2026-01-01T00:00:00.000Z",
  ...overrides,
});

const contact = buildContact({ id: 1, first_name: "Ana", last_name: "Lopez" });

const properties = [
  buildProperty({
    id: 1,
    title: "Casa Zeta",
    property_type: "house",
    neighborhood: "Villa Morra",
  }),
  buildProperty({
    id: 2,
    title: "Depto Alfa",
    property_type: "apartment",
    neighborhood: "Carmelitas",
  }),
  buildProperty({
    id: 3,
    title: "Ático Beta",
    property_type: "apartment",
    neighborhood: "Recoleta",
  }),
  buildProperty({
    id: 4,
    title: "Already shared",
    property_type: "house",
    neighborhood: "Villa Morra",
  }),
  // More than the 25 records a default reference input loads
  ...Array.from({ length: 30 }, (_, index) =>
    buildProperty({ id: 100 + index, title: `Lote ${100 + index}` }),
  ),
];

const shares: PropertyShare[] = [
  {
    id: 1,
    property_id: 4,
    contact_id: contact.id,
    shared_at: "2026-10-01",
    created_at: "2026-10-01T00:00:00.000Z",
  },
];

const renderShareDialog = async () => {
  let dataProvider: DataProvider | null = null;
  const DataProviderListener = () => {
    dataProvider = useDataProvider();
    return null;
  };
  const screen = await render(
    <StoryWrapper
      data={{
        contacts: [contact],
        properties,
        property_shares: shares,
      }}
    >
      <DataProviderListener />
      <PropertySharesList contact_id={contact.id} />
    </StoryWrapper>,
  );
  await screen.getByRole("button", { name: "Share a property" }).click();
  return { screen, getDataProvider: () => dataProvider! };
};

const optionTitles = async (
  screen: Awaited<ReturnType<typeof render>>,
): Promise<string[]> =>
  screen
    .getByRole("option")
    .elements()
    .map(
      (option) =>
        option.querySelector(":scope > div > div:first-child")?.textContent ??
        "",
    );

describe("PropertySharesList share dialog", () => {
  it("offers every property not yet shared with the contact, sorted by title", async () => {
    const { screen } = await renderShareDialog();

    await expect.element(screen.getByText("Casa Zeta")).toBeVisible();
    const titles = await optionTitles(screen);

    expect(titles).toHaveLength(33);
    expect(titles.slice(0, 3)).toEqual([
      "Ático Beta",
      "Casa Zeta",
      "Depto Alfa",
    ]);
    expect(titles).not.toContain("Already shared");
    expect(titles).toContain("Lote 129");
  });

  it("shows the type and neighborhood under each title", async () => {
    const { screen } = await renderShareDialog();

    await expect
      .element(screen.getByRole("option", { name: /Depto Alfa/ }))
      .toHaveTextContent("Depto AlfaApartment · Carmelitas");
  });

  it("filters by any part of the title or the neighborhood", async () => {
    const { screen } = await renderShareDialog();
    const search = screen.getByPlaceholder("Search by name or neighborhood");

    await search.fill("eta");
    await expect
      .poll(() => optionTitles(screen))
      .toEqual(["Ático Beta", "Casa Zeta"]);

    await search.fill("carmel");
    await expect.poll(() => optionTitles(screen)).toEqual(["Depto Alfa"]);

    await search.fill("nothing like this");
    await expect
      .element(screen.getByText("No property matches the search"))
      .toBeVisible();
  });

  it("shares the selected property with the contact", async () => {
    const { screen, getDataProvider } = await renderShareDialog();

    await screen.getByRole("option", { name: /Depto Alfa/ }).click();
    await expect
      .element(screen.getByRole("option", { name: /Depto Alfa/ }))
      .toHaveAttribute("aria-selected", "true");
    await screen.getByRole("button", { name: "Share", exact: true }).click();

    await expect
      .poll(async () => {
        const { data } = await getDataProvider().getList<PropertyShare>(
          "property_shares",
          {
            filter: { contact_id: contact.id },
            pagination: { page: 1, perPage: 10 },
            sort: { field: "id", order: "ASC" },
          },
        );
        return data.map((share) => share.property_id);
      })
      .toEqual([4, 2]);
  });
});

describe("filterPropertiesForPicker", () => {
  it("ignores case and accents in the search", () => {
    const result = filterPropertiesForPicker(properties, [], "ATICO");

    expect(result.map((property) => property.title)).toEqual(["Ático Beta"]);
  });

  it("returns nothing when every property is already shared", () => {
    const result = filterPropertiesForPicker(
      properties.slice(0, 2),
      [1, 2],
      "",
    );

    expect(result).toEqual([]);
  });
});
