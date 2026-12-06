-- Saving a profile is an upsert (insert, or update on conflict). PostgREST's
-- upsert sets every column it was given, id included, so the update needs
-- the id column too. Still safe: the update policy's USING and WITH CHECK
-- both require id = auth.uid(), so a customer can never touch, or move a
-- row to, another account.
grant update (id) on public.profiles to authenticated;
