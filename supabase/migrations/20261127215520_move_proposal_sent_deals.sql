-- Deals created in the removed "proposal-sent" stage after the switch to real
-- estate stages go to the closest new stage
update "public"."deals"
set "stage" = 'first-contact'
where "stage" = 'proposal-sent';
