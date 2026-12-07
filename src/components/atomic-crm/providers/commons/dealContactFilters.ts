import type { GetListParams, GetListResult, Identifier } from "ra-core";

/**
 * Virtual deal filters that match on the deal's contact rather than the deal:
 * - DEAL_TAG_FILTER: the contact carries the given tag
 * - DEAL_PROPERTY_FILTER: the given property was shared with the contact
 * Deals store neither, so each data provider resolves them into contact ids.
 */
export const DEAL_TAG_FILTER = "contact_tag";
export const DEAL_PROPERTY_FILTER = "contact_property";

const DEAL_CONTACT_FILTERS = [DEAL_TAG_FILTER, DEAL_PROPERTY_FILTER] as const;

type DealContactFilter = (typeof DEAL_CONTACT_FILTERS)[number];

export type ContactIdFinders = Record<
  DealContactFilter,
  (value: Identifier) => Promise<Identifier[]>
>;

const isSet = (value: unknown): value is Identifier =>
  value != null && value !== "";

export const hasDealContactFilter = (params: GetListParams): boolean =>
  DEAL_CONTACT_FILTERS.some((key) => isSet(params.filter?.[key]));

const findMatchingContactIds = async (
  filter: Record<string, unknown>,
  finders: ContactIdFinders,
): Promise<Identifier[]> => {
  const activeFilters = DEAL_CONTACT_FILTERS.filter((key) =>
    isSet(filter[key]),
  );
  const idLists = await Promise.all(
    activeFilters.map((key) => finders[key](filter[key] as Identifier)),
  );
  // A contact must match every active filter
  return idLists.reduce((matching, ids) => {
    const allowed = new Set(ids.map(String));
    return matching.filter((id) => allowed.has(String(id)));
  });
};

export const getDealsByContact = async (
  params: GetListParams,
  finders: ContactIdFinders,
  listDeals: (
    filter: Record<string, unknown>,
    contactIds: Identifier[],
  ) => Promise<GetListResult>,
): Promise<GetListResult> => {
  const contactIds = await findMatchingContactIds(params.filter, finders);
  if (contactIds.length === 0) return { data: [], total: 0 };
  const filter = Object.fromEntries(
    Object.entries(params.filter).filter(
      ([key]) => !(DEAL_CONTACT_FILTERS as readonly string[]).includes(key),
    ),
  );
  const { data } = await listDeals(filter, contactIds);
  // The card only shows the deal's first contact, so match on that one alone
  // (the backends can only match "any contact", hence this second pass).
  const matching = new Set(contactIds.map(String));
  const deals = data.filter((deal) =>
    matching.has(String(deal.contact_ids?.[0])),
  );
  return { data: deals, total: deals.length };
};

export const ALL_RECORDS = { page: 1, perPage: 10000 };
