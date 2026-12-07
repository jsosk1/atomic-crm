import { describe, expect, it } from "vitest";

import type { Db } from "./dataGenerator/types";
import { createDataProvider } from "./dataProvider";

describe("fakerest dataProvider", () => {
  it("removes a deleted tag from contacts without touching other fields", async () => {
    const lastSeen = "2020-01-01T00:00:00.000Z";
    const dataProvider = createDataProvider({
      db: {
        tags: [
          { id: 1, name: "vip", color: "#fff" },
          { id: 2, name: "lead", color: "#000" },
        ],
        contacts: [
          { id: 1, first_name: "Ann", tags: [1, 2], last_seen: lastSeen },
          { id: 2, first_name: "Bob", tags: [2], last_seen: lastSeen },
        ],
      } as unknown as Db,
      latency: 0,
      silent: true,
    });

    await dataProvider.delete("tags", { id: 1 });

    const { data: contacts } = await dataProvider.getMany("contacts", {
      ids: [1, 2],
    });
    expect(contacts.map((c) => c.tags)).toEqual([[2], [2]]);
    expect(contacts.map((c) => c.last_seen)).toEqual([lastSeen, lastSeen]);
  });

  describe("funnel filters on the deal's displayed contact", () => {
    // Ann and Cleo are tagged "vip"; property 10 was shown to Ann and Bob.
    // A deal is matched on its first contact, the one shown on its card.
    const buildDealLister = () => {
      const dataProvider = createDataProvider({
        db: {
          tags: [
            { id: 1, name: "vip", color: "#fff" },
            { id: 2, name: "lead", color: "#000" },
          ],
          contacts: [
            { id: 1, first_name: "Ann", tags: [1] },
            { id: 2, first_name: "Bob", tags: [2] },
            { id: 3, first_name: "Cleo", tags: [1] },
          ],
          property_shares: [
            { id: 1, property_id: 10, contact_id: 1 },
            { id: 2, property_id: 10, contact_id: 2 },
            { id: 3, property_id: 20, contact_id: 3 },
          ],
          deals: [
            { id: 1, name: "Ann deal", contact_ids: [1], archived_at: null },
            { id: 2, name: "Bob deal", contact_ids: [2], archived_at: null },
            {
              id: 3,
              name: "Ann first",
              contact_ids: [1, 2],
              archived_at: null,
            },
            {
              id: 4,
              name: "Bob first",
              contact_ids: [2, 1],
              archived_at: null,
            },
            { id: 5, name: "Cleo deal", contact_ids: [3], archived_at: null },
            { id: 6, name: "Archived", contact_ids: [1], archived_at: "2024" },
          ],
        } as unknown as Db,
        latency: 0,
        silent: true,
      });
      return async (filter: Record<string, unknown>) => {
        const { data, total } = await dataProvider.getList("deals", {
          filter: { "archived_at@is": null, ...filter },
          pagination: { page: 1, perPage: 100 },
          sort: { field: "id", order: "ASC" },
        });
        return { names: data.map((deal) => deal.name), total };
      };
    };

    it("lists only the deals whose contact carries the tag", async () => {
      const listDeals = buildDealLister();

      const result = await listDeals({ contact_tag: 1 });

      expect(result).toEqual({
        names: ["Ann deal", "Ann first", "Cleo deal"],
        total: 3,
      });
    });

    it("lists only the deals whose contact was shown the property", async () => {
      const listDeals = buildDealLister();

      const result = await listDeals({ contact_property: 10 });

      expect(result).toEqual({
        names: ["Ann deal", "Bob deal", "Ann first", "Bob first"],
        total: 4,
      });
    });

    it("requires both the tag and the property when both are chosen", async () => {
      const listDeals = buildDealLister();

      const result = await listDeals({ contact_tag: 1, contact_property: 10 });

      expect(result).toEqual({ names: ["Ann deal", "Ann first"], total: 2 });
    });

    it("lists no deals when no contact matches", async () => {
      const listDeals = buildDealLister();

      const unusedTag = await listDeals({ contact_tag: 99 });
      const unsharedProperty = await listDeals({ contact_property: 99 });

      expect(unusedTag).toEqual({ names: [], total: 0 });
      expect(unsharedProperty).toEqual({ names: [], total: 0 });
    });
  });

  it("ignores unknown ids when getting many tags", async () => {
    const dataProvider = createDataProvider({
      db: { tags: [{ id: 2, name: "lead", color: "#000" }] } as unknown as Db,
      latency: 0,
      silent: true,
    });

    const { data: tags } = await dataProvider.getMany("tags", { ids: [1, 2] });

    expect(tags.map((tag) => tag.id)).toEqual([2]);
  });
});
