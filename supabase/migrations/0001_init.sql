-- ORIGIN-CODEX multi-tenant schema.
--
-- Everyone signs in through Supabase Auth (Google / Apple / Facebook). Each
-- account owns its own vault of profiles ("people"), bonds, journal, and can
-- Connect with other accounts (friend graph + chat). Row Level Security is the
-- security backbone: an account can only touch its own rows, plus rows shared
-- through an accepted connection.

-- ── accounts ────────────────────────────────────────────────────────────────
-- One row per signed-in user, mirroring auth.users with display fields.
create table if not exists public.accounts (
    id            uuid primary key references auth.users (id) on delete cascade,
    display_name  text,
    avatar_url    text,
    provider      text,
    created_at    timestamptz not null default now()
);

-- ── profiles (the "people" — was the per-person .md files) ───────────────────
create table if not exists public.profiles (
    id            uuid primary key default gen_random_uuid(),
    account_id    uuid not null references public.accounts (id) on delete cascade,
    -- when this profile IS a connected real account (not a custom-entered person)
    linked_account_id uuid references public.accounts (id) on delete set null,
    name          text not null,
    title         text,
    -- birth data — enough to recompute the coordinate at any time
    birth_date    date,
    birth_time    text,
    birthplace    text,
    anchor_city   text,
    anchor_tz     numeric default 0,
    anchored      text,
    -- engine-computed blueprint (denormalized for fast listing)
    kin           int,
    tone          int,
    nawal         text,
    hd_type       text,
    authority     text,
    sun_gate      int,
    moon_phase    text,
    systems       text[] default '{}',
    resonances    int,
    dissonances   int,
    -- full cosmicCoordinate cache so we don't recompute on every read
    computed      jsonb,
    relation      text,        -- relative to this account's Self
    is_self       boolean not null default false,
    created_at    timestamptz not null default now(),
    updated_at    timestamptz not null default now()
);
create index if not exists profiles_account_idx on public.profiles (account_id);
-- a person's name is unique within an account (lets us upsert by name)
create unique index if not exists profiles_account_name
    on public.profiles (account_id, name);
-- exactly one Self per account
create unique index if not exists profiles_one_self_per_account
    on public.profiles (account_id) where is_self;

-- ── bonds (Void Bonds between two profiles in the same vault) ────────────────
create table if not exists public.bonds (
    id            uuid primary key default gen_random_uuid(),
    account_id    uuid not null references public.accounts (id) on delete cascade,
    profile_a     uuid not null references public.profiles (id) on delete cascade,
    profile_b     uuid not null references public.profiles (id) on delete cascade,
    bond_group    text,        -- Blood / Heart / Road
    score         numeric,
    summary       text,
    created_at    timestamptz not null default now(),
    unique (profile_a, profile_b)
);
create index if not exists bonds_account_idx on public.bonds (account_id);

-- ── connections (the Connect friend graph between real accounts) ─────────────
create table if not exists public.connections (
    id                 uuid primary key default gen_random_uuid(),
    requester_account  uuid not null references public.accounts (id) on delete cascade,
    target_account     uuid not null references public.accounts (id) on delete cascade,
    status             text not null default 'pending'
                       check (status in ('pending', 'accepted', 'blocked')),
    created_at         timestamptz not null default now(),
    updated_at         timestamptz not null default now(),
    unique (requester_account, target_account),
    check (requester_account <> target_account)
);

-- ── messages (Connect 1:1 chat) ─────────────────────────────────────────────
create table if not exists public.messages (
    id             uuid primary key default gen_random_uuid(),
    connection_id  uuid not null references public.connections (id) on delete cascade,
    sender_account uuid not null references public.accounts (id) on delete cascade,
    body           text not null,
    created_at     timestamptz not null default now(),
    read_at        timestamptz
);
create index if not exists messages_connection_idx on public.messages (connection_id, created_at);

-- ── helper: are two accounts connected (accepted)? ──────────────────────────
create or replace function public.are_connected(a uuid, b uuid)
returns boolean language sql stable security definer set search_path = public as $$
    select exists (
        select 1 from public.connections c
        where c.status = 'accepted'
          and ((c.requester_account = a and c.target_account = b)
            or (c.requester_account = b and c.target_account = a))
    );
$$;

-- ── Row Level Security ──────────────────────────────────────────────────────
alter table public.accounts    enable row level security;
alter table public.profiles    enable row level security;
alter table public.bonds       enable row level security;
alter table public.connections enable row level security;
alter table public.messages    enable row level security;

-- accounts: you can see/update your own; anyone authenticated can see others'
-- public card (display_name/avatar) so Connect search works.
create policy accounts_self_rw on public.accounts
    for all using (auth.uid() = id) with check (auth.uid() = id);
create policy accounts_read_others on public.accounts
    for select using (auth.role() = 'authenticated');

-- profiles: own everything in your vault; also read a connected friend's Self.
create policy profiles_owner on public.profiles
    for all using (auth.uid() = account_id) with check (auth.uid() = account_id);
create policy profiles_connected_self on public.profiles
    for select using (is_self and public.are_connected(auth.uid(), account_id));

-- bonds: scoped to your vault.
create policy bonds_owner on public.bonds
    for all using (auth.uid() = account_id) with check (auth.uid() = account_id);

-- connections: either party can see; only the requester can create.
create policy connections_party_read on public.connections
    for select using (auth.uid() in (requester_account, target_account));
create policy connections_request on public.connections
    for insert with check (auth.uid() = requester_account);
create policy connections_party_update on public.connections
    for update using (auth.uid() in (requester_account, target_account));

-- messages: visible to either party of the connection; sender must be you.
create policy messages_party_read on public.messages
    for select using (exists (
        select 1 from public.connections c
        where c.id = connection_id
          and auth.uid() in (c.requester_account, c.target_account)));
create policy messages_send on public.messages
    for insert with check (
        auth.uid() = sender_account
        and exists (
            select 1 from public.connections c
            where c.id = connection_id and c.status = 'accepted'
              and auth.uid() in (c.requester_account, c.target_account)));

-- ── auto-provision an accounts row when a new auth user signs up ─────────────
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
    insert into public.accounts (id, display_name, avatar_url, provider)
    values (
        new.id,
        coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name', new.email),
        new.raw_user_meta_data ->> 'avatar_url',
        new.raw_app_meta_data ->> 'provider'
    )
    on conflict (id) do nothing;
    return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
    after insert on auth.users
    for each row execute function public.handle_new_user();

-- ── Realtime: broadcast chat inserts (the UI also polls, so this is a bonus) ──
do $$ begin
    alter publication supabase_realtime add table public.messages;
exception when duplicate_object then null; end $$;
