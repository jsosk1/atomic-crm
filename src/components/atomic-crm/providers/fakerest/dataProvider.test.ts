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

  it("lists only the deals whose displayed contact carries the filtered tag", async () => {
    // Arrange
    const dataProvider = createDataProvider({
      db: {
        tags: [
          { id: 1, name: "vip", color: "#fff" },
          { id: 2, name: "lead", color: "#000" },
        ],
        contacts: [
          { id: 1, first_name: "Ann", tags: [1] },
          { id: 2, first_name: "Bob", tags: [2] },
        ],
        deals: [
          { id: 1, name: "Ann deal", contact_ids: [1], archived_at: null },
          { id: 2, name: "Bob deal", contact_ids: [2], archived_at: null },
          { id: 3, name: "Ann first", contact_ids: [1, 2], archived_at: null },
          { id: 5, name: "Bob first", contact_ids: [2, 1], archived_at: null },
          { id: 4, name: "Archived", contact_ids: [1], archived_at: "2024" },
        ],
      } as unknown as Db,
      latency: 0,
      silent: true,
    });
    const listDeals = (filter: Record<string, unknown>) =>
      dataProvider.getList("deals", {
        filter: { "archived_at@is": null, ...filter },
        pagination: { page: 1, perPage: 100 },
        sort: { field: "id", order: "ASC" },
      });

    // Act
    const vipDeals = await listDeals({ contact_tag: 1 });
    const unusedTagDeals = await listDeals({ contact_tag: 99 });

    // Assert
    expect(vipDeals.data.map((deal) => deal.name)).toEqual([
      "Ann deal",
      "Ann first",
    ]);
    expect(vipDeals.total).toBe(2);
    expect(unusedTagDeals).toEqual({ data: [], total: 0 });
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
