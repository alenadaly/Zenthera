
# Zenthera · Belief Rewriter

Soft-nature React app for rewriting limiting beliefs. Uses Supabase email magic-link auth and cloud sync.

## Quickstart

```bash
pnpm i    # or npm i / yarn
cp .env.example .env
# paste your Supabase anon key into .env
pnpm dev
```

## Build & Deploy (Vercel)

- Add env vars:
  - `VITE_SUPABASE_URL` (your Supabase URL)
  - `VITE_SUPABASE_ANON_KEY` (anon key)
- `pnpm build` then deploy, or connect repo to Vercel.

## Notes

- Minimal UI components are included under `src/components/ui`.
- Tailwind palette: moss, sage, sand, cream, bark.
