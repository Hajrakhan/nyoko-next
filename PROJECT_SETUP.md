# Nyoko Frontend – Project Setup & Getting Started

This document explains how to set up the Nyoko (QAP) frontend project on your machine and understand its structure. It is written for developers joining the project or setting up a new environment.

---

## Table of Contents

1. [What This Project Is](#what-this-project-is)
2. [Prerequisites](#prerequisites)
3. [Initial Setup](#initial-setup)
4. [Environment & Configuration](#environment--configuration)
5. [Available Scripts](#available-scripts)
6. [Project Structure Overview](#project-structure-overview)
7. [Key Configuration Files](#key-configuration-files)
8. [Where to Find More Detail](#where-to-find-more-detail)

---

## What This Project Is

**Nyoko** (branded as **QAP – Qatar's Map App**) is a Next.js web application that helps users:

- Explore locations on a map
- Create and manage itineraries
- View feeds of content (photos, locations)
- Manage profile, account, and saved locations

The app uses:

- **Next.js 15** (App Router) with **React 19**
- **TypeScript**
- **Tailwind CSS** for styling
- **Material-UI (MUI)** and **Radix UI** for some components
- **Google Maps** and **Google OAuth**
- **NextAuth** for authentication
- **SWR** for data fetching in places

Backend is a separate API (Django); this repo is the frontend only.

---

## Prerequisites

Before you start, ensure you have:

| Requirement | Purpose |
|------------|---------|
| **Node.js** | v18+ (LTS recommended). Check with `node -v`. |
| **npm** or **yarn** or **pnpm** | To install dependencies. The project uses npm by default. |
| **Git** | To clone the repository. |

Optional but useful:

- A code editor (e.g. VS Code / Cursor) with ESLint and Tailwind support
- Basic familiarity with Next.js App Router and React

---

## Initial Setup

### 1. Clone the repository

```bash
git clone <repository-url>
cd frontend-next
```

(Replace `<repository-url>` with the actual Git URL.)

### 2. Install dependencies

```bash
npm install
```

This installs all dependencies listed in `package.json`, including Next.js, React, Tailwind, MUI, and API/Google-related packages.

### 3. Configure environment (see next section)

You will need to point the app at the correct API and, if needed, set Google keys. See [Environment & Configuration](#environment--configuration).

### 4. Run the development server

```bash
npm run dev
```

The app will usually be at **http://localhost:3000**.  
You can now open the app in the browser and log in or browse (depending on backend availability).

---

## Environment & Configuration

The app reads configuration from **`src/lib/utils/constants/env.tsx`** (not `.env` files by default). Important fields:

| Constant | What it does |
|----------|----------------|
| `BASE_URL` | Backend API base URL (e.g. `https://stage.nyoko.com/api/`). |
| `API_VERSION` | API version path segment (e.g. `v1`). |
| `GOOGLE_MAP_API_KEY` | Key for Google Maps (map, places, etc.). |
| `client_id` | Google OAuth client ID for sign-in. |
| `GOOGLE_CLIENT_SECRET` | Google OAuth client secret (server-side). |
| `APP_NAME` | App name (e.g. `QAP`). |

**For local development:**

- Set `BASE_URL` to your backend (e.g. local Django server or staging).
- Ensure `GOOGLE_MAP_API_KEY` and Google OAuth credentials are valid for your domain (e.g. `localhost`).

**Security note:** Do not commit real production secrets. Prefer environment variables or a separate config that is not in Git, and override the values in `env.tsx` or via a build-time layer if your team uses one.

---

## Available Scripts

From the project root:

| Command | What it does |
|--------|----------------|
| `npm run dev` | Starts the Next.js dev server (with Turbopack). Use this for day-to-day development. |
| `npm run build` | Builds the app for production (`next build`). |
| `npm run start` | Runs the production build locally (`next start`). |
| `npm run lint` | Runs ESLint (`next lint`). |

---

## Project Structure Overview

```
frontend-next/
├── public/                 # Static files (images, icons, etc.)
├── src/
│   ├── app/                # Next.js App Router: pages, layouts, API routes
│   │   ├── layout.tsx      # Root layout (fonts, providers, scripts)
│   │   ├── page.tsx        # Home route (/)
│   │   ├── api/            # API route handlers (e.g. Google proxies)
│   │   ├── auth/           # Auth routes (e.g. Google OAuth callback)
│   │   ├── feed/           # Feed page
│   │   ├── home/            # Home + map-view components
│   │   ├── map-view/       # Full map view page
│   │   ├── user-profile/   # User profile and settings
│   │   ├── account/        # Account management pages
│   │   ├── location/       # Location detail pages
│   │   ├── create-itinerary/
│   │   ├── edit-itinerary/
│   │   ├── view-itinerary/
│   │   ├── my-itineraries/
│   │   ├── saved-locations/
│   │   ├── login/, signup/, forgot-password/, etc.
│   │   └── ... other routes
│   │
│   ├── lib/                # Core application code (not route-specific)
│   │   ├── components/     # Reusable UI and feature components
│   │   │   ├── auth/       # Login, signup, OTP, etc.
│   │   │   ├── navigation/ # Navbar, bottom bar, footer, app bar
│   │   │   ├── feed/       # Feed container, items, pagination
│   │   │   ├── location/   # Location cards, reviews, map components
│   │   │   ├── common-components/ # Shared inputs, modals, etc.
│   │   │   └── ui/         # Base UI primitives (buttons, tabs, dialogs)
│   │   ├── services/       # API calls and business logic (auth, user, feed, location, etc.)
│   │   ├── models/         # Data shape definitions (user, booking, itinerary, etc.)
│   │   ├── hooks/          # Custom hooks (e.g. useGeolocation, useInfiniteScroll)
│   │   └── utils/          # Constants, helpers, validation, API manager
│   │
│   └── types/              # Shared TypeScript types (e.g. location, map categories)
│
├── package.json
├── tsconfig.json           # TypeScript config (paths: @/* -> src/*)
├── next.config.js         # Next.js config (images, headers)
├── tailwind / postcss     # Styling config
├── PROJECT_SETUP.md       # This file
├── CODE_DOCUMENTATION.md  # High-level code overview
└── docs/                  # Module-by-module documentation
    ├── README.md          # Index of all module docs
    └── modules/           # One detailed doc per module
```

**Path alias:** `@/*` in imports points to `src/*` (e.g. `@/lib/components/...`, `@/app/...`).

---

## Key Configuration Files

| File | Purpose |
|------|---------|
| **package.json** | Dependencies and scripts. Main stack: Next.js 15, React 19, Tailwind, MUI, Radix, Google Maps, NextAuth, SWR, etc. |
| **tsconfig.json** | TypeScript: strict mode, path alias `@/*` → `src/*`, JSX preserved for Next.js. |
| **next.config.js** | Next.js: allowed `remotePatterns` for images, CORS and custom headers. |
| **Tailwind / PostCSS** | Global styles and Tailwind theme. |
| **eslint.config.mjs** | Linting rules (Next.js recommended + project rules). |
| **src/app/globals.css** | Global CSS variables (e.g. `--kBackgroundColor`, `--kCardsColor`) used across the app. |
| **src/app/layout.tsx** | Root layout: fonts (Lato, Inter), Toaster, Google Maps script, Google OAuth script, analytics, providers. |

---

## Where to Find More Detail

- **CODE_DOCUMENTATION.md** – High-level overview of pages, components, services, and features.
- **docs/README.md** – Index of all module documentation.
- **docs/modules/** – One detailed document per module (Authentication, Navigation, Feed, Locations & Map, User Profile, Itineraries, Account & Settings, UI Components, Common Components, Services & API, Models & Types, Utils & Hooks).

For a specific feature (e.g. “How does login work?” or “How does the map get locations?”), start with the relevant module doc in `docs/modules/`.

---

## Quick Troubleshooting

- **Port 3000 in use:** Run on another port: `npm run dev -- -p 3001`.
- **Map or places not loading:** Check `GOOGLE_MAP_API_KEY` and that the Maps script loads in `layout.tsx`; ensure key allows your domain.
- **Login redirect or callback errors:** Verify `client_id` and callback URL in Google Cloud Console and in your auth config.
- **API 401 or CORS errors:** Confirm `BASE_URL` and that the backend allows your frontend origin; check token handling in `auth_service` and `api_manager`.

If you need step-by-step instructions for your team’s deployment (e.g. staging vs production), add a separate **DEPLOYMENT.md** or “Environment setup” section and link it from here.
