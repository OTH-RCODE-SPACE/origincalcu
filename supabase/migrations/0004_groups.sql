-- Custom, user-defined groups for people (arbitrary tags like "Band", "Work",
-- "Retreat 2026"). Separate from the fixed `relation` taxonomy. A person can be
-- in many groups. Stored as a text[] so it mirrors the `systems` column shape.
alter table public.profiles
    add column if not exists groups text[] not null default '{}';
