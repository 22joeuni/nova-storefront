# Turning on the shop database

The storefront runs without any of this: with no configuration it reads the
bundled catalogue in `src/data/products.ts`, exactly as the original demo did.
This guide adds the part that makes it editable — a Supabase project (free
tier), a seller login, and a `/admin` page.

You only do this once. Budget 15 minutes.

---

## 1. Create the project

1. Go to [supabase.com](https://supabase.com) and sign in (GitHub or email).
2. **New project**. Name it `nova-storefront`. Pick the region closest to you
   (`eu-central-1` for Egypt/Europe is fine).
3. Let Supabase generate the database password and **save it** — you will not
   need it for this app, but you will want it later.
4. Wait for the project to finish provisioning (about a minute).

## 2. Create the tables

1. In the left sidebar, open **SQL Editor** → **New query**.
2. Paste the whole of [`schema.sql`](./schema.sql) and press **Run**. It creates
   `products`, `site_content` and `editors`, turns on row-level security, and
   makes the public `product-images` storage bucket.
3. New query again: paste the whole of [`seed.sql`](./seed.sql) and **Run**. That
   inserts the 14 pieces and the 9 text blocks.

Both files are safe to run twice; they skip rows that already exist.

## 3. Create the seller's login

1. **Authentication** → **Users** → **Add user** → **Create new user**.
2. Enter the email and a password you choose. Tick **Auto Confirm User** (there
   is no confirmation email to click through).
3. Copy the user's UUID from the list.

## 4. Allow that account to edit

Row-level security only lets accounts listed in `editors` write anything. In the
SQL editor:

```sql
insert into public.editors (user_id, email)
select id, email from auth.users where email = 'seller@example.com'
on conflict (user_id) do nothing;
```

Replace the email with the one from step 3. To check it worked:

```sql
select * from public.editors;
```

## 5. Close the door behind you

**Authentication** → **Sign In / Providers** → **Email** → turn **Allow new
users to sign up** off.

This matters. Without it, anyone who finds the site could create an account.
They still could not edit (they would not be in `editors`), but there is no
reason to leave sign-up open.

## 6. Point the site at the project

**Project Settings** → **API** → copy two values:

- **Project URL** — looks like `https://abcdefgh.supabase.co`
- **anon public** key — a long `eyJ...` string

Put them in `.env.local` in the project root (copy `.env.example`):

```
VITE_SUPABASE_URL=https://abcdefgh.supabase.co
VITE_SUPABASE_ANON_KEY=eyJ...
```

The anon key is designed to be public. It can read the catalogue and nothing
else: every insert, update and delete is checked against `editors` by the
database, not by the browser.

**Never** put the `service_role` key anywhere in this project. It bypasses
row-level security.

## 7. Build and deploy

```bash
npm run build                      # type-check + production build
npm run seed                       # regenerates supabase/seed.sql from the bundled data

# the single-file build that GitHub Pages serves from docs/index.html
SINGLE_FILE=1 VITE_HASH_ROUTER=1 npx vite build --outDir dist-single
node scripts/build-single.mjs
cp /downloads/nova-storefront.html docs/index.html
```

Then commit `docs/index.html` and push. The admin lives at `/#/admin` on the
deployed site and at `/admin` in local development.

---

## Day-to-day

- **The seller** opens `/admin`, signs in, edits products or site text. Every
  save writes straight to the database, so visitors see it on their next page
  load. Photos upload to the `product-images` bucket and are shrunk to 1600 px
  in the browser first.
- **Forgotten password** — reset it in **Authentication** → **Users** → the
  user's row → **Reset password**. There is deliberately no reset link on the
  login page.
- **Adding a second editor** — create the user, then repeat step 4.
- **Removing an editor** — `delete from public.editors where email = '...';`
  Their login still works, but it can no longer change anything.

## Free tier, honestly

The free plan gives 500 MB of database, 1 GB of file storage, 5 GB of egress a
month, and pauses a project after a week without traffic (it wakes on the next
request). For a shop with 14 products and a handful of photos, this is far more
than enough. If the shop gets real traffic, watch egress: every visitor's page
load reads the catalogue.

## If something goes wrong

| Symptom | Cause |
|---|---|
| `/admin` says "Not connected yet" | `.env.local` missing, or the build ran before you created it |
| "That email and password do not match an account" | Wrong credentials, or the user was never confirmed |
| "No editing rights" | The account is not in `editors` (step 4) |
| "The database refused the change" | Same as above, or row-level security is off |
| Photos upload but do not appear | The `product-images` bucket is not public — check **Storage** → the bucket → **Public** |
| The site shows the old catalogue | The fetch failed and it fell back to the last copy it had; check the URL and key |
