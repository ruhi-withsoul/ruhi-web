-- Two more steps between confirmed and delivered, so a customer tracking
-- their order (and the team) can see where it is:
--   new → confirmed → ready → dispatched → delivered   (or cancelled)
-- "ready" is packed and waiting; "dispatched" has left us. An order picked
-- up or handed over in person can go from ready straight to delivered.
--
-- On its own file: a new enum value can't be used in the transaction that
-- adds it, and the next migration uses both.

alter type public.order_status add value if not exists 'ready' after 'confirmed';
alter type public.order_status add value if not exists 'dispatched' after 'ready';
