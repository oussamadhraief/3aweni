# Aweni (3aweni)

A crowdfunding platform where users can create fundraising campaigns, discover causes, make donations and manage fundraising activity.

## Features
- Campaign creation, discovery and management
- Donation workflows and payment integrations
- Fundraising dashboards and statistics
- User authentication and account management
- Real-time messaging and donation events

## Repository structure
- `client/` and `server/`: original implementation
- `v2/`: full-stack rewrite with separate frontend and API applications and shared TypeScript types and validation schemas

## Technology stack (v2)
- **Frontend:** Next.js, React, TypeScript, Tailwind CSS, shadcn/ui
- **Backend:** NestJS, MongoDB, Mongoose, Socket.IO
- **Validation:** Zod
- **Infrastructure:** Docker, pnpm workspaces
- **Payments:** Konnect integration and Stripe-ready payment abstraction

## Screenshots

Screenshots from the original implementation, as documented in the [portfolio case study](https://www.oussama-dhraief.com/projects/aweni).

![Aweni landing page](https://www.oussama-dhraief.com/3aweni/homepage-hero.png)

![Aweni fundraising dashboard](https://www.oussama-dhraief.com/art-direction/sources/3aweni-2-png.webp)

## Getting started and verification

For the latest implementation, installation instructions, architecture and development commands, see the [v2 documentation](./v2/README.md).

To check the v2 workspace locally:

```bash
cd v2
pnpm install --frozen-lockfile --ignore-scripts
pnpm run typecheck
pnpm run test
pnpm run build
```

GitHub Actions runs TypeScript checks, unit tests and production builds on pushes and pull requests. These checks do not replace full database, payment and other integration testing.
