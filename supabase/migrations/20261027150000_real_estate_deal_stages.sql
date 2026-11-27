-- The deal pipeline now uses real estate stages: move existing deals whose
-- stage no longer exists to the first stage
update "public"."deals"
set "stage" = 'incoming-leads'
where "stage" not in (
    'incoming-leads', 'first-contact', 'conversation-1', 'more-options-1',
    'conversation-2', 'more-options-2', 'visit', 'follow-up',
    'more-options-3', 'negotiation', 'cooling', 'closed'
)
