import { Draggable } from "@hello-pangea/dnd";
import { format } from "date-fns";
import { useGetManyAggregate, useRedirect } from "ra-core";
import { Card, CardContent } from "@/components/ui/card";

import type { Contact, Deal, Tag } from "../types";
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
  const formatAmount = useFormatDealAmount();
  const contactId = deal.contact_ids?.[0];
  const { data: contacts } = useGetManyAggregate<Contact>(
    "contacts",
    { ids: contactId != null ? [contactId] : [] },
    { enabled: contactId != null },
  );
  const contact = contacts?.[0];
  const handleClick = () => {
    redirect(`/deals/${deal.id}/show`, undefined, undefined, undefined, {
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
          <div className="min-w-0">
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
            <p className="text-sm font-medium text-blue-700 dark:text-blue-400 break-words">
              {deal.name}
            </p>
            <div className="flex flex-wrap items-center gap-1 mt-1">
              {deal.amount != null && (
                <span className="text-xs mr-1">
                  {formatAmount(deal.amount)}
                </span>
              )}
              {contact?.tags?.length ? <DealTags ids={contact.tags} /> : null}
            </div>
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
