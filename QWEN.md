# Berita - Project Context

## Project Overview

**Berita** is a web application built with **SvelteKit** (Svelte 5 with runes syntax), **TypeScript**, **Tailwind CSS v4**, and **Vite**. The project name "berita" means "news" in Indonesian/Malay, suggesting this may be intended as a news or content platform.

### Technology Stack

| Category | Technology |
|----------|------------|
| Framework | SvelteKit 2.57+ |
| UI Library | Svelte 5.55+ (runes mode enabled) |
| Styling | Tailwind CSS v4.2+ |
| Language | TypeScript 6+ |
| Build Tool | Vite 8+ |
| Package Manager | Bun (lockfile present) |
| Adapter | @sveltejs/adapter-auto (auto-detects deployment target) |
| Database ORM | Drizzle ORM 0.45+ with Bun SQL |
| UI Libraries | @lottiefiles/dotlottie-svelte, svelte-easy-crop, svelte-lexical |

### Project Structure

```
berita/
├── src/
│   ├── lib/              # Shared utilities, components, assets
│   │   ├── assets/       # Static assets (favicon.svg)
│   │   └── index.ts      # Library entry point
│   ├── routes/           # SvelteKit file-based routing
│   │   ├── (dashboard)/  # Route group (layout isolation)
│   │   │   └── home/     # Dashboard home route
│   │   ├── +layout.svelte  # Root layout
│   │   ├── +page.svelte    # Home page
│   │   └── layout.css      # Global styles (Tailwind import)
│   ├── app.d.ts          # TypeScript type declarations
│   └── app.html          # HTML template
├── static/               # Static assets served at root
│   └── robots.txt
├── .svelte-kit/          # Generated SvelteKit types (auto-generated)
├── node_modules/         # Dependencies
├── package.json          # Dependencies and scripts
├── svelte.config.js      # SvelteKit configuration
├── vite.config.ts        # Vite configuration
├── tsconfig.json         # TypeScript configuration
└── bun.lock              # Bun lockfile
```

## Building and Running

### Prerequisites

- **Node.js** or **Bun** runtime
- Dependencies installed via `bun install` (recommended) or `npm install`

### Development

```bash
# Start development server
bun run dev

# Or with auto-open in browser
bun run dev -- --open
```

### Type Checking

```bash
# One-time type check
bun run check

# Watch mode for continuous checking
bun run check:watch
```

### Production Build

```bash
# Build for production
bun run build

# Preview production build locally
bun run preview
```

### Notes

- The `prepare` script runs `svelte-kit sync` automatically before builds to regenerate types
- Tailwind CSS v4 uses the new Vite plugin (`@tailwindcss/vite`) for faster builds
- The project uses **runes mode** (Svelte 5's new reactivity system) for all source files outside `node_modules`

## Development Conventions

### TypeScript

- **Strict mode** enabled (`strict: true`)
- **Module resolution**: `bundler` strategy
- **Path aliases**: `$lib` alias configured for `src/lib`
- Generated types in `.svelte-kit/` are extended via `tsconfig.json`

### Svelte 5 Runes

The project enforces runes mode for all components. Use modern Svelte 5 syntax:

```svelte
<script lang="ts">
  let { count = 0 } = $props();
  let doubled = $derived(count * 2);
  
  function increment() {
    count += 1;
  }
</script>
```

### Styling

- Tailwind CSS v4 with `@import 'tailwindcss'` syntax
- Global styles defined in `src/routes/layout.css`
- Recommended VS Code extension: `bradlc.vscode-tailwindcss`

### File Naming Conventions

- SvelteKit route files: `+page.svelte`, `+layout.svelte`, `+error.svelte`
- TypeScript files: `.ts` extension
- Svelte components: `.svelte` extension with `lang="ts"` for TypeScript

### Recommended VS Code Extensions

See `.vscode/extensions.json`:
- `svelte.svelte-vscode` - Svelte language support
- `bradlc.vscode-tailwindcss` - Tailwind CSS IntelliSense

## Deployment

The project uses `@sveltejs/adapter-auto` which auto-detects the deployment environment. Supported targets include:

- Vercel
- Netlify
- Cloudflare Pages
- AWS Amplify

For custom deployment targets, replace the adapter in `svelte.config.js` with a specific adapter (e.g., `@sveltejs/adapter-node`, `@sveltejs/adapter-static`).

## Key Configuration Files

| File | Purpose |
|------|---------|
| `svelte.config.js` | SvelteKit config, adapter selection, compiler options (runes mode) |
| `vite.config.ts` | Vite plugins (Tailwind, SvelteKit) |
| `tsconfig.json` | TypeScript strict mode, bundler resolution |
| `.npmrc` | Engine strict mode enabled |
| `bun.lock` | Bun package lockfile |
| `drizzle.config.ts` | Drizzle ORM configuration |
