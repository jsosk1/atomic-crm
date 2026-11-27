import { CoreAdminContext, memoryStore, testDataProvider } from "ra-core";
import { render } from "vitest-browser-react";

import {
  CONFIGURATION_DEFAULTS_STORE_KEY,
  CONFIGURATION_STORE_KEY,
  useConfigurationContext,
} from "./ConfigurationContext";
import { defaultConfiguration } from "./defaultConfiguration";
import { useConfigurationLoader } from "./useConfigurationLoader";

const staleConfiguration = {
  ...defaultConfiguration,
  dealStages: [
    { value: "opportunity", label: "Opportunity" },
    { value: "won", label: "Won" },
  ],
};

const currentDefaults = {
  ...defaultConfiguration,
  dealStages: [
    { value: "incoming-leads", label: "Incoming leads" },
    { value: "closed", label: "Closed" },
  ],
};

const StageLabels = () => {
  useConfigurationLoader();
  const { dealStages } = useConfigurationContext();
  return <p>{dealStages.map((stage) => stage.label).join(", ")}</p>;
};

const renderWithSavedConfiguration = (savedInDatabase: object) =>
  render(
    <CoreAdminContext
      store={memoryStore({
        [CONFIGURATION_STORE_KEY]: staleConfiguration,
        [CONFIGURATION_DEFAULTS_STORE_KEY]: currentDefaults,
      })}
      dataProvider={testDataProvider({
        getConfiguration: async () => savedInDatabase,
      } as never)}
    >
      <StageLabels />
    </CoreAdminContext>,
  );

describe("useConfigurationLoader", () => {
  it("replaces a configuration an older version left in the browser with the current defaults", async () => {
    const screen = await renderWithSavedConfiguration({});

    await expect
      .element(screen.getByText("Incoming leads, Closed"))
      .toBeVisible();
  });

  it("keeps using the configuration saved in the database", async () => {
    const screen = await renderWithSavedConfiguration({
      ...defaultConfiguration,
      dealStages: [{ value: "custom", label: "Custom stage" }],
    });

    await expect.element(screen.getByText("Custom stage")).toBeVisible();
  });
});
