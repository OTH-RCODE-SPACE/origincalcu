-- Connect privacy: whether an account shows up in Connect search.
alter table public.accounts
    add column if not exists discoverable boolean not null default true;
