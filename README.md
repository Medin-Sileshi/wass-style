# Wass-Style Barbershop Platform

This is the multi-branch barbershop web application for **Wass-Style**, built on a modern, edge-native technology stack using **Astro** and **Cloudflare**.

## 🚀 Features
- **Public Customer Flow**: Interactive illustrated map, responsive styling, full booking reservation workflows, and branch details.
- **Closest Branch Tracking**: Uses the browser's Geolocation API to find the user's nearest branch natively.
- **Internationalization (i18n)**: Fully supported English (EN) and Amharic (AM) language switching.
- **Admin Dashboard**: Super admin panel to securely manage branches, team members, portfolios, and reservations.
- **Employee Portal**: Dedicated barber panel to view upcoming schedules and upload personal portfolio images.
- **Real-time Notifications**: Automated Telegram bot integration for instantaneous customer booking alerts.

## 🛠️ Technology Stack
- **Framework**: [Astro](https://astro.build/) (Server-Side Rendering enabled)
- **Styling**: Tailwind CSS
- **Edge Runtime**: Cloudflare Pages / Workers
- **Database**: Cloudflare D1 (SQLite)
- **Object Storage**: Cloudflare R2 (for branch and portfolio images)
- **Auth**: Custom edge-native JWT implementation 

## 🧞 Local Development

All commands are run from the root of the project:

| Command                   | Action                                           |
| :------------------------ | :----------------------------------------------- |
| `npm install`             | Installs dependencies                            |
| `npm run dev`             | Starts local dev server at `localhost:4321` with local D1 database simulated. |
| `npm run build`           | Builds the production site.                      |
| `npm run preview`         | Preview your build locally before deploying.     |

> **Note:** The project utilizes the `@astrojs/cloudflare` adapter in `entrypointResolution: "auto"` mode, heavily relying on Cloudflare bindings (`env.DB` and `env.IMAGES_BUCKET`).
