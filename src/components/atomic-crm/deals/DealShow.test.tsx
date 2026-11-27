import { ResourceContextProvider } from "ra-core";
import { render } from "vitest-browser-react";

import { buildContact, buildDeal, StoryWrapper } from "@/test/StoryWrapper";
import { DealShow } from "./DealShow";

describe("DealShow", () => {
  it("opens a deal saved without amount, category, company or closing date", async () => {
    const contact = buildContact({
      id: 1,
      first_name: "Ana",
      last_name: "Lopez",
    });
    const deal = buildDeal({
      id: 1,
      name: "Lead from Meta ads",
      stage: "incoming-leads",
      contact_ids: [contact.id],
      amount: null as unknown as number,
      category: null as unknown as string,
      company_id: null,
      description: null as unknown as string,
      expected_closing_date: null as unknown as string,
    });

    const screen = await render(
      <StoryWrapper data={{ contacts: [contact], deals: [deal] }}>
        <ResourceContextProvider value="deals">
          <DealShow open id="1" />
        </ResourceContextProvider>
      </StoryWrapper>,
    );

    await expect
      .element(screen.getByRole("heading", { name: "Lead from Meta ads" }))
      .toBeVisible();
    await expect.element(screen.getByText("Amount")).not.toBeInTheDocument();
  });
});
