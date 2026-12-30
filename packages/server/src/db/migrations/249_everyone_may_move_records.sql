-- Owner's request, 30 December 2026: every agent may move a record between Contacts, Inventories and
-- Associates themselves, without asking an admin. The right is still a per-profile switch (Roles & Profiles),
-- so an admin can take it away again later; this only gives it to every profile that lacked it
-- (on 30 Dec that was Sales Executive and Telecaller). They already had view, create and edit on all three
-- modules; moving a record still needs edit access to that record, so an agent can only move their own.
UPDATE ipy_profile
   SET capabilities = capabilities || '"records.move_between_modules"'::jsonb
 WHERE NOT (capabilities @> '"records.move_between_modules"'::jsonb);
