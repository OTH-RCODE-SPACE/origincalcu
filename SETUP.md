# ORIGIN-CODEX — multi-user setup

This turns the app from a single shared vault into per-account vaults behind
social sign-in (Google / Apple / Facebook), using Supabase for auth + database.
Do these steps once; then we verify real sign-in works before building Connect.

Time: ~30–45 min, most of it in the three OAuth consoles.

---

## 1. Create a Supabase project

1. Go to <https://supabase.com> → **New project** (free tier is fine).
2. Pick a name + a strong database password; choose a region near you.
3. Wait for it to finish provisioning (~2 min).

## 2. Grab your API keys → `.env`

In the project: **Settings → API**. Copy three values into a new
`origin-calculator/.env` (copy from `.env.example`):

```
SUPABASE_URL=https://YOUR-PROJECT.supabase.co
SUPABASE_ANON_KEY=...        # "anon public" key
SUPABASE_SERVICE_KEY=...     # "service_role" key — keep secret
APP_URL=http://localhost:8766
```

`.env` is gitignored — these never get committed.

## 3. Create the database schema

Two options:

**A. Dashboard (simplest):** open **SQL Editor → New query**, paste the entire
contents of `supabase/migrations/0001_init.sql`, and **Run**. You should see
"Success".

**B. Supabase CLI:** `supabase link --project-ref <ref>` then
`supabase db push`.

This creates the `accounts / profiles / bonds / connections / messages` tables,
Row-Level Security, and a trigger that auto-creates an `accounts` row on first
sign-in.

## 4. Enable the social providers

In Supabase: **Authentication → Providers**. For each provider below, toggle it
on and paste the Client ID + Secret you get from that provider's console. Set the
**redirect URL** in each console to the value Supabase shows you, which is:

```
https://YOUR-PROJECT.supabase.co/auth/v1/callback
```

### Google
1. <https://console.cloud.google.com> → create/select a project.
2. **APIs & Services → OAuth consent screen** → External → fill the basics.
3. **Credentials → Create Credentials → OAuth client ID → Web application**.
4. Add the Supabase callback URL above under **Authorized redirect URIs**.
5. Copy **Client ID** + **Client secret** → paste into Supabase Google provider.

### Apple
(More involved — needs a paid Apple Developer account.)
1. <https://developer.apple.com> → **Certificates, Identifiers & Profiles**.
2. Create an **App ID** and a **Services ID** (the Services ID is your client id).
3. Enable **Sign in with Apple**; add the Supabase callback URL as the return URL.
4. Create a **Key** for Sign in with Apple; Supabase will turn the key + IDs into
   the client secret for you (paste Services ID, Team ID, Key ID, and the `.p8`).

### Facebook / Meta
1. <https://developers.facebook.com> → **My Apps → Create App** → "Consumer".
2. Add the **Facebook Login** product.
3. **Facebook Login → Settings →** add the Supabase callback under
   **Valid OAuth Redirect URIs**.
4. **App settings → Basic:** copy **App ID** + **App Secret** → Supabase
   Facebook provider.
5. For real friends to log in you must take the app **Live** (top toggle); while
   in Development mode only accounts you add as testers can sign in.

### Redirect back to the app
In Supabase **Authentication → URL Configuration**, set **Site URL** to
`http://localhost:8766` for local testing (and later your deployed URL). Add both
to **Redirect URLs**.

## 5. Run it

```
cd origin-calculator
bun api/server.js
```

Open <http://localhost:8766>. Because Supabase is now configured, you'll get the
**sign-in overlay**. Sign in with Google — you should land in an empty vault with
your account chip in the sidebar.

## 6. (Optional) Seed your account with the existing vault

So your account starts with Alex / Robin / Jordan / … instead of empty:

```
# after you've signed in once (so your account exists), run:
OWNER_EMAIL=you@example.com bun scripts/migrate-vault-to-db.js
```

The script reads the current `ORIGIN-LORE` people, recomputes each blueprint, and
writes them into your account, marking Alex (today's global Self) as your Self.
The markdown vault is left untouched as a backup.

---

## Verify (what "working" looks like)

- Two different Google accounts in two browsers each see **only their own**
  profiles/Self — no leakage (RLS holds).
- The migrated profiles render the same kin/tone/nawal/bonds as before.
- Sign-out returns you to the overlay.

Ping me once this is green and I'll build **Connect** (friend graph + chat) on top.

## Troubleshooting

- **Overlay never appears** → `/api/config` returns `configured:false`; `.env`
  isn't being read. Confirm it's in `origin-calculator/.env` and restart.
- **"Sign in to continue" on every call** → the browser isn't sending the token;
  check that you actually completed the OAuth round-trip (account chip shows).
- **Provider error on the consent screen** → the redirect URL in that provider's
  console doesn't exactly match the Supabase callback URL.
