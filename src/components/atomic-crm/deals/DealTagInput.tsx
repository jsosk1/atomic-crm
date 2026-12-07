import { useTranslate } from "ra-core";
import { AutocompleteInput } from "@/components/admin/autocomplete-input";
import { ReferenceInput } from "@/components/admin/reference-input";
import { useIsMobile } from "@/hooks/use-mobile";

import { DEAL_TAG_FILTER } from "../providers/commons/dealTagFilter";

interface DealTagInputProps {
  source?: string;
  alwaysOn?: boolean;
}

/** Funnel filter: only show deals whose contacts carry the chosen tag. */
export const DealTagInput = ({
  source = DEAL_TAG_FILTER,
}: DealTagInputProps) => {
  const translate = useTranslate();
  const isMobile = useIsMobile();
  return (
    <ReferenceInput
      source={source}
      reference="tags"
      sort={{ field: "name", order: "ASC" }}
    >
      <AutocompleteInput
        label={false}
        helperText={false}
        clearable
        modal={isMobile}
        optionText="name"
        placeholder={translate("resources.deals.filters.tag")}
      />
    </ReferenceInput>
  );
};
