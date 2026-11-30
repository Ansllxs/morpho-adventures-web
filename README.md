# Morpho Adventures

Public website and administration panel for Morpho Adventures, a tourism and concierge practice in La Fortuna, Costa Rica.

The public site is in English. The administration panel is in Spanish. Tour reservations are arranged through WhatsApp. Online payments and automated booking are out of scope.

This phase establishes the application architecture, design tokens, and route map. Screens are placeholders until the approved Figma designs are implemented. No tour catalogue, database, or authentication is included yet.

## Technology stack

- React
- Vite
- TypeScript, strict mode
- Tailwind CSS
- React Router
- Framer Motion
- Lucide React
- Supabase JS SDK
- ESLint
- Prettier
- npm

TypeScript is pinned to 6.0.x. The current Vite template defaults to TypeScript 7, and `typescript-eslint` 8 does not support that release yet (`peer typescript@>=4.8.4 <6.1.0`). Strict mode is enabled. Move to TypeScript 7 when the linter declares support.

## Requirements

- Node.js 22.22 or newer
- npm

## Installation

```bash
npm install
```

The app starts without Supabase credentials. Copy the environment template when a project is ready to connect:

```bash
cp .env.example .env
```

## Environment variables

| Variable                 | Required to run | Purpose                     |
| ------------------------ | --------------- | --------------------------- |
| `VITE_SUPABASE_URL`      | No              | Public Supabase project URL |
| `VITE_SUPABASE_ANON_KEY` | No              | Public anonymous key        |

Variables prefixed with `VITE_` are exposed to the browser. Use the anonymous key only. Never put the service role key, or any other secret, in frontend environment variables.

`.env` and other local environment files are ignored by Git. `.env.example` is the committed template.

`src/lib/supabase.ts` creates a browser client only when both values are valid URLs and a non-empty anon key. Until then the client is `null`.

## Development commands

```bash
npm run dev           # start the dev server
npm run typecheck     # TypeScript project build
npm run lint          # ESLint
npm run format        # write Prettier formatting
npm run format:check  # check Prettier formatting
npm run build         # typecheck and production build
npm run preview       # preview the production build
```

## Routes

Public, in English:

- `/`
- `/tours`
- `/tours/:slug`
- `/travel-planning`
- `/about`
- `/contact`

Administration, in Spanish:

- `/admin/login`
- `/admin`
- `/admin/tours`
- `/admin/tours/new`
- `/admin/tours/:id/edit`
- `/admin/categories`
- `/admin/settings`

## Folder structure

```text
src/
  assets/             images, logos, and self-hosted fonts
  components/
    ui/               shared interface primitives
    layout/           public and admin shells
    public/           future public sections
    admin/            future admin sections
  pages/
    public/
    admin/
  features/           tours, categories, auth, settings, media
  hooks/
  services/           data access, kept separate from UI
  lib/                Supabase browser client
  types/
  utils/
  constants/          brand, routes, navigation
  styles/             Tailwind entry and design tokens
  routes/             route tree
public/
supabase/
  migrations/         SQL migrations, added with the schema
```

Business logic belongs in `features/` and `services/`. Pages and layout components should stay presentational. UI code should call services rather than Supabase directly once data access exists.

## Design tokens

Configured in `src/styles/index.css`:

| Token        | Value     |
| ------------ | --------- |
| Forest Green | `#143B2B` |
| Olive Green  | `#66743C` |
| Natural Gold | `#AD9345` |
| Warm Ivory   | `#F7F3EA` |
| Charcoal     | `#202923` |

Headings use Cormorant Garamond. Body text uses Manrope. Both are loaded from Google Fonts for this phase and can move into `src/assets/fonts` later.

Tailwind utilities follow the token names: `bg-forest`, `text-olive`, `text-gold`, `bg-ivory`, `text-charcoal`, `font-heading`, and `font-sans`.

## Supabase

Database tables, authentication, and CRUD are not part of this phase. `supabase/migrations/` is reserved for the schema. The frontend reads only the public anon key.
