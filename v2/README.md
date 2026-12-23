# 3aweni v2

Crowdfunding platform rewrite in NestJS + Next.js 15 (App Router) + TypeScript.

## Stack

- **API**: NestJS 10, Mongoose 8, Passport JWT (httpOnly cookies), Socket.IO, Cloudinary, Nodemailer, Stripe-ready donations, Swagger
- **Web**: Next.js 15 App Router, React 19, Tailwind CSS, shadcn/ui components, React Hook Form + Zod 4, Chart.js
- **Shared**: Zod schemas and TypeScript types consumed by both apps
- **Tooling**: pnpm workspaces, TypeScript 5, ESLint, Prettier

## Structure

```
v2/
├── apps/
│   ├── api/          # NestJS backend
│   └── web/          # Next.js frontend
├── packages/
│   └── shared/       # Shared types & Zod schemas
├── docker-compose.yml
├── pnpm-workspace.yaml
└── package.json
```

## Quick start

Use Node.js 24 (minimum 22.13) and pnpm 11.25.0.

```bash
# Install dependencies (from v2/)
pnpm install --frozen-lockfile --ignore-scripts

# Start MongoDB locally
docker compose up -d

# Copy env files and fill values
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env.local

# Run everything in dev mode
pnpm dev
```

The API runs on `http://localhost:5000` and the web app on `http://localhost:3000`. Swagger docs live at `http://localhost:5000/docs`.

## Scripts

| Command | What it does |
| --- | --- |
| `pnpm dev` | Run API and web in parallel |
| `pnpm build` | Build all packages |
| `pnpm lint` | Lint all packages |
| `pnpm typecheck` | Run `tsc --noEmit` in every package |
| `pnpm test` | Run backend validation, cookie and schema tests plus frontend utility tests |

## Phases delivered

1. Monorepo foundation
2. Shared Zod schemas and domain types
3. NestJS API: auth, users, fundraisers, donations, messages, uploads, stats, email
4. Next.js web: marketing pages, auth pages, create-fundraiser wizard, discover, single fundraiser, donate, dashboard (stats / fundraisers / edit / messages / donations sent+received / settings)
5. Real-time donation + message events via Socket.IO
6. Payments abstraction (Konnect legacy + Stripe-ready) behind a single interface
