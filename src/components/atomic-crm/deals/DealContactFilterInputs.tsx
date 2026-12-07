import { useTranslate } from "ra-core";
import { AutocompleteInput } from "@/components/admin/autocomplete-input";
import { ReferenceInput } from "@/components/admin/reference-input";
import { useIsMobile } from "@/hooks/use-mobile";

import {
  DEAL_PROPERTY_FILTER,
  DEAL_TAG_FILTER,
} from "../providers/commons/dealContactFilters";
import type { Property } from "../types";

interface DealContactFilterInputProps {
  source?: string;
  alwaysOn?: boolean;
}

interface ReferenceFilterProps {
  source: string;
  reference: string;
  sortField: string;
  optionText: string | ((choice: Property) => string);
  placeholder: string;
}

const ReferenceFilter = ({
  source,
  reference,
  sortField,
  optionText,
  placeholder,
}: ReferenceFilterProps) => {
  const translate = useTranslate();
  const isMobile = useIsMobile();
  return (
    <ReferenceInput
      source={source}
      reference={reference}
      sort={{ field: sortField, order: "ASC" }}
    >
      <AutocompleteInput
        label={false}
        helperText={false}
        clearable
        modal={isMobile}
        optionText={optionText}
        placeholder={translate(placeholder)}
      />
    </ReferenceInput>
  );
};

/** Funnel filter: only show deals whose contact carries the chosen tag. */
export const DealTagInput = ({
  source = DEAL_TAG_FILTER,
}: DealContactFilterInputProps) => (
  <ReferenceFilter
    source={source}
    reference="tags"
    sortField="name"
    optionText="name"
    placeholder="resources.deals.filters.tag"
  />
);

const propertyOptionText = (property: Property) =>
  `${property.code} · ${property.title}`;

/** Funnel filter: only show deals whose contact was shown the chosen property. */
export const DealPropertyInput = ({
  source = DEAL_PROPERTY_FILTER,
}: DealContactFilterInputProps) => (
  <ReferenceFilter
    source={source}
    reference="properties"
    sortField="title"
    optionText={propertyOptionText}
    placeholder="resources.deals.filters.property"
  />
);
