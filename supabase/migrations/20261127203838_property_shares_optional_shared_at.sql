-- The share date becomes optional, with no default value

alter table "public"."property_shares" alter column "shared_at" drop not null;

alter table "public"."property_shares" alter column "shared_at" drop default;
