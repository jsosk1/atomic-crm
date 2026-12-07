import type { GetListParams, GetListResult, Identifier } from "ra-core";

/**
 * Virtual deal filter: keeps the deals whose contacts carry the given tag.
 * Deals have no tags of their own (the funnel cards show their contact's tags),
 * so each data provider resolves it into a filter on `contact_ids`.
 */
export const DEAL_TAG_FILTER = "contact_tag";

export const hasDealTagFilter = (params: GetListParams): boolean =>
  params.filter?.[DEAL_TAG_FILTER] != null &&
  params.filter[DEAL_TAG_FILTER] !== "";

export const getDealsByContactTag = async (
  params: GetListParams,
  findContactIdsByTag: (tagId: Identifier) => Promise<Identifier[]>,
  listDeals: (
    filter: Record<string, unknown>,
    contactIds: Identifier[],
  ) => Promise<GetListResult>,
): Promise<GetListResult> => {
  const { [DEAL_TAG_FILTER]: tagId, ...filter } = params.filter;
  const contactIds = await findContactIdsByTag(tagId);
  if (contactIds.length === 0) return { data: [], total: 0 };
  const { data } = await listDeals(filter, contactIds);
  // The card only shows the deal's first contact, so match on that one alone
  // (the backends can only match "any contact", hence this second pass).
  const tagged = new Set(contactIds.map(String));
  const deals = data.filter((deal) =>
    tagged.has(String(deal.contact_ids?.[0])),
  );
  return { data: deals, total: deals.length };
};

export const ALL_CONTACTS = { page: 1, perPage: 10000 };
