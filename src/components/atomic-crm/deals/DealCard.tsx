import { Draggable } from "@hello-pangea/dnd";
import { format } from "date-fns";
import { useGetManyAggregate, useRedirect, useTranslate } from "ra-core";
import { Card, CardContent } from "@/components/ui/card";

import type { Contact, Deal, Tag } from "../types";
import { EditableDealTitle } from "./EditableDealTitle";
import { useFormatDealAmount } from "./useFormatDealAmount";

export const DealCard = ({ deal, index }: { deal: Deal; index: number }) => {
  if (!deal) return null;

  return (
    <Draggable draggableId={String(deal.id)} index={index}>
      {(provided, snapshot) => (
        <DealCardContent provided={provided} snapshot={snapshot} deal={deal} />
      )}
    </Draggable>
  );
};

export const DealCardContent = ({
  provided,
  snapshot,
  deal,
}: {
  provided?: any;
  snapshot?: any;
  deal: Deal;
}) => {
  const redirect = useRedirect();
  const translate = useTranslate();
  const formatAmount = useFormatDealAmount();
  const contactId = deal.contact_ids?.[0];
  const { data: contacts } = useGetManyAggregate<Contact>(
    "contacts",
    { ids: contactId != null ? [contactId] : [] },
    { enabled: contactId != null },
  );
  const contact = contacts?.[0];
  const handleClick = () => {
    // Open the deal straight in its edit form
    redirect(`/deals/${deal.id}`, undefined, undefined, undefined, {
      _scrollToTop: false,
    });
  };

  return (
    <div
      className="cursor-pointer"
      {...provided?.draggableProps}
      {...provided?.dragHandleProps}
      ref={provided?.innerRef}
      onClick={handleClick}
    >
      <Card
        className={`py-3 transition-all duration-200 ${
          snapshot?.isDragging
            ? "opacity-90 transform rotate-1 shadow-lg"
            : "shadow-sm hover:shadow-md"
        }`}
      >
        <CardContent className="px-3">
          <div className="min-w-0 flex flex-col gap-1">
            <EditableDealTitle deal={deal} />
            {contact && (
              <div className="flex items-baseline justify-between gap-2 text-xs text-muted-foreground">
                <span className="truncate">
                  {contact.first_name} {contact.last_name}
                </span>
                {contact.last_seen && (
                  <span className="shrink-0">
                    {format(new Date(contact.last_seen), "dd/MM/yyyy")}
                  </span>
                )}
              </div>
            )}
            {contact?.tags?.length ? (
              <div className="flex flex-wrap items-center gap-1">
                <DealTags ids={contact.tags} />
              </div>
            ) : null}
            <span
              className={
                deal.amount != null
                  ? "text-sm font-semibold"
                  : "text-xs text-muted-foreground"
              }
            >
              {deal.amount != null
                ? formatAmount(deal.amount)
                : translate("resources.deals.no_amount")}
            </span>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

/** Compact contact tags that wrap inside the card instead of overflowing it. */
const DealTags = ({ ids }: { ids: Tag["id"][] }) => {
  const { data: tags } = useGetManyAggregate<Tag>("tags", { ids });
  return (
    <>
      {tags?.map((tag) => (
        <span
          key={tag.id}
          className="rounded px-1.5 text-[11px] leading-4 text-black"
          style={{ backgroundColor: tag.color }}
        >
          {tag.name}
        </span>
      ))}
    </>
  );
};
