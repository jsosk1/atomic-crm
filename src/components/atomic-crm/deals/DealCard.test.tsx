import {
  ResourceContextProvider,
  useDataProvider,
  type DataProvider,
} from "ra-core";
import { render } from "vitest-browser-react";

import { buildContact, buildDeal, StoryWrapper } from "@/test/StoryWrapper";
import type { Deal } from "../types";
import { DealCardContent } from "./DealCard";
import { DealEdit } from "./DealEdit";

const contact = buildContact({ id: 1, first_name: "Ana", last_name: "Lopez" });
// Like the imported deals: only a name, a stage and a contact
const deal = buildDeal({
  id: 1,
  name: "Ana Lopez",
  stage: "incoming-leads",
  contact_ids: [contact.id],
  amount: null as unknown as number,
  category: null as unknown as string,
  company_id: null,
  description: null as unknown as string,
  expected_closing_date: null as unknown as string,
});

const renderCard = async () => {
  let dataProvider: DataProvider | null = null;
  const DataProviderListener = () => {
    dataProvider = useDataProvider();
    return null;
  };
  const screen = await render(
    <StoryWrapper data={{ contacts: [contact], deals: [deal] }}>
      <DataProviderListener />
      <DealCardContent deal={deal} />
    </StoryWrapper>,
  );
  return { screen, getDataProvider: () => dataProvider! };
};

describe("DealCardContent", () => {
  it("shows the title, the client and a placeholder for a missing amount", async () => {
    const { screen } = await renderCard();

    await expect.element(screen.getByText("No amount")).toBeVisible();
    await expect
      .element(screen.getByText("Ana Lopez", { exact: true }).first())
      .toBeVisible();
  });

  it("renames the deal in place", async () => {
    const { screen, getDataProvider } = await renderCard();

    await screen.getByRole("button", { name: "Rename" }).click();
    const input = screen.getByRole("textbox", { name: "Name" });
    await input.fill("House in Villa Morra");
    await input
      .element()
      .dispatchEvent(
        new KeyboardEvent("keydown", { key: "Enter", bubbles: true }),
      );

    await expect
      .poll(async () => {
        const { data } = await getDataProvider().getOne<Deal>("deals", {
          id: deal.id,
        });
        return data.name;
      })
      .toBe("House in Villa Morra");
  });

  it("keeps the old title when the edit is cancelled", async () => {
    const { screen, getDataProvider } = await renderCard();

    await screen.getByRole("button", { name: "Rename" }).click();
    const input = screen.getByRole("textbox", { name: "Name" });
    await input.fill("Discarded title");
    await input
      .element()
      .dispatchEvent(
        new KeyboardEvent("keydown", { key: "Escape", bubbles: true }),
      );

    await expect
      .element(screen.getByRole("textbox", { name: "Name" }))
      .not.toBeInTheDocument();
    const { data } = await getDataProvider().getOne<Deal>("deals", {
      id: deal.id,
    });
    expect(data.name).toBe("Ana Lopez");
  });
});

describe("DealEdit", () => {
  it("opens the edit form for a deal saved with only a name, stage and contact", async () => {
    const screen = await render(
      <StoryWrapper data={{ contacts: [contact], deals: [deal] }}>
        <ResourceContextProvider value="deals">
          <DealEdit open id="1" />
        </ResourceContextProvider>
      </StoryWrapper>,
    );

    await expect
      .element(screen.getByRole("textbox", { name: "Name" }))
      .toHaveValue("Ana Lopez");
  });
});
