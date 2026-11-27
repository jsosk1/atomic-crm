import { useState } from "react";
import { Check } from "lucide-react";
import {
  FieldTitle,
  type Identifier,
  type InputProps,
  useGetList,
  useInput,
  useResourceContext,
  useTranslate,
} from "ra-core";
import {
  FormControl,
  FormError,
  FormField,
  FormLabel,
} from "@/components/admin/form";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

import type { Property } from "../types";
import { filterPropertiesForPicker } from "./propertyUtils";

// Enough for every listing of a single agent; the list is filtered client-side
const MAX_PROPERTIES = 1000;

/**
 * Inline property selector: a search box above a scrollable list, rendered in
 * place rather than in a popover so it scrolls reliably inside dialogs on iOS.
 */
export const PropertyPickerInput = (
  props: InputProps & { excludedIds?: Identifier[] },
) => {
  const { excludedIds = [], label, source } = props;
  const resource = useResourceContext(props);
  const translate = useTranslate();
  const [search, setSearch] = useState("");
  const { id, field, isRequired } = useInput(props);
  const { data: properties = [], isPending } = useGetList<Property>(
    "properties",
    {
      pagination: { page: 1, perPage: MAX_PROPERTIES },
      sort: { field: "title", order: "ASC" },
    },
  );
  const available = filterPropertiesForPicker(properties, excludedIds, search);
  const hasAnyAvailable =
    filterPropertiesForPicker(properties, excludedIds, "").length > 0;
  const listId = `${id}-list`;

  return (
    <FormField id={id} name={field.name}>
      {label !== false && (
        <FormLabel>
          <FieldTitle
            label={label}
            source={source}
            resource={resource}
            isRequired={isRequired}
          />
        </FormLabel>
      )}
      <FormControl>
        <Input
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder={translate("resources.property_shares.picker.search")}
          aria-controls={listId}
          autoComplete="off"
          // 16px avoids the automatic zoom of iOS Safari on focus
          className="text-base md:text-sm"
        />
      </FormControl>
      <div
        id={listId}
        role="listbox"
        aria-label={translate("resources.property_shares.fields.property_id")}
        className="max-h-[40dvh] overflow-y-auto overscroll-contain rounded-md border divide-y [-webkit-overflow-scrolling:touch]"
      >
        {!isPending && available.length === 0 && (
          <p className="p-3 text-sm text-muted-foreground">
            {translate(
              hasAnyAvailable
                ? "resources.property_shares.picker.no_match"
                : "resources.property_shares.picker.none_available",
            )}
          </p>
        )}
        {available.map((property) => (
          <PropertyOption
            key={property.id}
            property={property}
            isSelected={String(field.value) === String(property.id)}
            onSelect={() => field.onChange(property.id)}
          />
        ))}
      </div>
      <FormError />
    </FormField>
  );
};

const PropertyOption = ({
  property,
  isSelected,
  onSelect,
}: {
  property: Property;
  isSelected: boolean;
  onSelect: () => void;
}) => {
  const translate = useTranslate();
  const details = [
    property.property_type
      ? translate(`resources.properties.types.${property.property_type}`)
      : null,
    property.neighborhood,
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <div
      role="option"
      aria-selected={isSelected}
      tabIndex={0}
      onClick={onSelect}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          onSelect();
        }
      }}
      className={cn(
        "flex min-h-11 cursor-pointer items-center gap-2 px-3 py-2 outline-none hover:bg-accent focus-visible:bg-accent",
        isSelected && "bg-accent",
      )}
    >
      <Check
        className={cn(
          "size-4 shrink-0",
          isSelected ? "opacity-100" : "opacity-0",
        )}
      />
      <div className="min-w-0">
        <div className="truncate">{property.title}</div>
        {details && (
          <div className="truncate text-sm text-muted-foreground">
            {details}
          </div>
        )}
      </div>
    </div>
  );
};
