-- Per-account day journal. Only the authored text is stored here; the cosmic
-- stamp (kin/tone/nawal/trecena) is recomputed from the date on read.
create table if not exists public.journals (
    account_id  uuid not null references public.accounts (id) on delete cascade,
    date        date not null,
    text        text not null default '',
    updated_at  timestamptz not null default now(),
    primary key (account_id, date)
);

alter table public.journals enable row level security;
create policy journals_owner on public.journals
    for all using (auth.uid() = account_id) with check (auth.uid() = account_id);
