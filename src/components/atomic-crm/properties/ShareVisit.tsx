import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { CalendarCheck, CalendarPlus } from "lucide-react";
import { Form, required, useNotify, useTranslate, useUpdate } from "ra-core";
import { SaveButton } from "@/components/admin/form";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

import { DateTextInput } from "../misc/DateTextInput";
import type { PropertyShare } from "../types";
import { formatShareDate, getTodayISODate } from "./propertyUtils";

/**
 * Shows whether the contact visited the shared property, with a dialog to
 * record, change or clear the visit date.
 */
export const ShareVisit = ({ share }: { share: PropertyShare }) => {
  const translate = useTranslate();
  const notify = useNotify();
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [update, { isPending }] = useUpdate<PropertyShare>();

  const saveVisit = (visited_at: string | null) =>
    update(
      "property_shares",
      { id: share.id, data: { visited_at }, previousData: share },
      {
        mutationMode: "pessimistic",
        onSuccess: () => {
          notify("resources.property_shares.visit_saved", { type: "info" });
          queryClient.invalidateQueries({ queryKey: ["property_shares"] });
          setOpen(false);
        },
        onError: () => notify("ra.notification.http_error", { type: "error" }),
      },
    );

  return (
    <>
      <Button
        type="button"
        variant="ghost"
        size="sm"
        className={
          share.visited_at
            ? "h-8 px-2 -ml-2 text-green-700 dark:text-green-400"
            : "h-8 px-2 -ml-2 text-muted-foreground"
        }
        onClick={() => setOpen(true)}
      >
        {share.visited_at ? (
          <CalendarCheck className="size-4" />
        ) : (
          <CalendarPlus className="size-4" />
        )}
        {share.visited_at
          ? translate("resources.property_shares.visited", {
              date: formatShareDate(share.visited_at),
            })
          : translate("resources.property_shares.mark_visit")}
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {translate(
                share.visited_at
                  ? "resources.property_shares.edit_visit"
                  : "resources.property_shares.mark_visit",
              )}
            </DialogTitle>
          </DialogHeader>
          {open && (
            <Form
              record={{
                visited_at: share.visited_at ?? getTodayISODate(),
              }}
              onSubmit={(values: { visited_at?: string }) =>
                saveVisit(values.visited_at ?? null)
              }
              className="flex flex-col gap-4"
            >
              <DateTextInput
                source="visited_at"
                label="resources.property_shares.fields.visited_at"
                validate={required()}
                helperText={false}
              />
              <SaveButton className="h-12 text-base" />
              {share.visited_at && (
                <Button
                  type="button"
                  variant="outline"
                  className="h-12 text-base"
                  disabled={isPending}
                  onClick={() => saveVisit(null)}
                >
                  {translate("resources.property_shares.clear_visit")}
                </Button>
              )}
            </Form>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
};
