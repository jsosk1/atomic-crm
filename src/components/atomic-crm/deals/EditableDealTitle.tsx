import { useState } from "react";
import type { KeyboardEvent, MouseEvent } from "react";
import { Pencil } from "lucide-react";
import { useNotify, useTranslate, useUpdate } from "ra-core";

import type { Deal } from "../types";

const stopPropagation = (event: MouseEvent) => event.stopPropagation();

/**
 * Deal name that can be renamed in place from the Kanban card: the pencil
 * turns it into a text box, Enter or leaving the box saves, Escape cancels.
 */
export const EditableDealTitle = ({ deal }: { deal: Deal }) => {
  const translate = useTranslate();
  const notify = useNotify();
  const [update] = useUpdate<Deal>();
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState(deal.name);

  const startEditing = (event: MouseEvent) => {
    event.stopPropagation();
    setDraft(deal.name);
    setIsEditing(true);
  };

  const save = () => {
    setIsEditing(false);
    const name = draft.trim();
    if (!name || name === deal.name) return;
    update(
      "deals",
      { id: deal.id, data: { name }, previousData: deal },
      {
        mutationMode: "optimistic",
        onError: () => notify("ra.notification.http_error", { type: "error" }),
      },
    );
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    // Keep keys such as space from reaching the drag-and-drop handle
    event.stopPropagation();
    if (event.key === "Enter") save();
    if (event.key === "Escape") setIsEditing(false);
  };

  if (isEditing) {
    return (
      <input
        autoFocus
        value={draft}
        onChange={(event) => setDraft(event.target.value)}
        onBlur={save}
        onKeyDown={handleKeyDown}
        onClick={stopPropagation}
        aria-label={translate("resources.deals.fields.name")}
        className="w-full rounded border bg-background px-1 text-base md:text-sm font-medium outline-none focus-visible:ring-2 focus-visible:ring-ring"
      />
    );
  }

  return (
    <div className="flex items-start gap-1">
      <p className="flex-1 min-w-0 text-sm font-medium text-blue-700 dark:text-blue-400 break-words">
        {deal.name}
      </p>
      <button
        type="button"
        onClick={startEditing}
        aria-label={translate("resources.deals.action.rename")}
        title={translate("resources.deals.action.rename")}
        className="shrink-0 rounded p-0.5 text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <Pencil className="size-3.5" />
      </button>
    </div>
  );
};
