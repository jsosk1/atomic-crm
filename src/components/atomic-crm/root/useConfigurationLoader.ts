import { useQuery } from "@tanstack/react-query";
import { useEffect } from "react";
import { useDataProvider, useStore } from "ra-core";

import type { CrmDataProvider } from "../providers/types";
import {
  CONFIGURATION_DEFAULTS_STORE_KEY,
  useConfigurationUpdater,
  type ConfigurationContextValue,
} from "./ConfigurationContext";
import { defaultConfiguration } from "./defaultConfiguration";

export const useConfigurationLoader = () => {
  const dataProvider = useDataProvider<CrmDataProvider>();
  const updateConfiguration = useConfigurationUpdater();
  const [defaults] = useStore<ConfigurationContextValue>(
    CONFIGURATION_DEFAULTS_STORE_KEY,
    defaultConfiguration,
  );

  const { data } = useQuery<ConfigurationContextValue>({
    queryKey: ["configuration"],
    queryFn: () => dataProvider.getConfiguration(),
    staleTime: 1000 * 60 * 5, // 5 minutes
    retry: false,
  });

  useEffect(() => {
    if (!data) return;
    // Without a configuration saved in the database, use this version's
    // defaults rather than whatever an older version stored in the browser
    updateConfiguration(Object.keys(data).length > 0 ? data : defaults);
  }, [data, defaults, updateConfiguration]);
};
