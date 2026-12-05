<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="./assets/compile-logo-dark.svg" />
  <source media="(prefers-color-scheme: light)" srcset="./assets/compile-logo-light.svg" />
  <img alt="Compile" src="./assets/compile-logo-dark.svg" width="280" />
</picture>

A modern developer social network, interactive portfolio platform, and career hub built for software engineers and tech companies.

[![Live Demo](https://img.shields.io/badge/Live_Demo-Compile-10b981?style=for-the-badge&logo=vercel&logoColor=white)](https://test-app-xi-murex.vercel.app)
[![Next.js](https://img.shields.io/badge/Next.js_16-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React_19-18181b?style=for-the-badge&logo=react&logoColor=61DAFB)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-18181b?style=for-the-badge&logo=typescript&logoColor=3178C6)](https://www.typescriptlang.org/)
[![.NET 10](https://img.shields.io/badge/.NET_10-18181b?style=for-the-badge&logo=dotnet&logoColor=512BD4)](https://dotnet.microsoft.com/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-18181b?style=for-the-badge&logo=postgresql&logoColor=4169E1)](https://www.postgresql.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS_4-18181b?style=for-the-badge&logo=tailwindcss&logoColor=06B6D4)](https://tailwindcss.com/)

[Live Demo](https://test-app-xi-murex.vercel.app) · [Key Features](#-key-features) · [Screenshots](#-screenshots) · [Tech Stack](#-tech-stack) · [Getting Started](#-getting-started)

</div>

---

<p align="center">
  <img src="docs/screenshots/landing.jpg" alt="Compile — Landing Page" width="100%" />
</p>

## Overview

**Compile** combines real-world project showcases, transparent devlogs, and career discovery into a single engineering ecosystem. Instead of maintaining static resumes, developers publish technical updates with syntax-highlighted code, curate their work in the **Project Hub**, and discover tailored job opportunities ranked by stack compatibility (`% Match`).

---

## ✨ Key Features

### 📰 Smart Feed & Technical Devlogs
- **Rich Markdown editor** supporting GitHub Flavored Markdown (GFM), code syntax highlighting (`rehype-highlight`), LaTeX math (`rehype-katex`), GitHub alerts, and media attachments (images & videos via Vercel Blob).
- **Personalized ranking** (`FeedRecommendationScorer`): scores posts based on your tech stack, followed authors and communities, engagement, and recency.
- **Trending topics** (`TrendingTopicExtractor`): automatically surfaces active engineering tags and discussions.
- Full social interactions including likes, reposts, threaded comments, and following feeds.

### 👨‍💻 Engineering Profile & Project Hub
- Comprehensive developer profiles featuring tech stack tags, work experience, primary focus, job-search status, and external links (GitHub, Telegram, personal portfolio).
- **Project Hub**: showcase repositories with lifecycle statuses (`In Development`, `Beta`, `Released`, `Archived`), stars, GitHub/live links, and linked devlog posts.
- Built-in avatar and banner image cropping (`react-easy-crop`).

### 💼 Career Hub & Vacancy Matching (`% Match`)
- Verified company pages with team directories, company info, and open engineering roles.
- **Intelligent job matching** (`VacancyRecommendationScorer`): calculates a real-time compatibility score based on stack overlap, seniority level (`Intern` → `Lead`), work format (`Remote` / `Hybrid` / `Office`), location, and watched companies.

### 🏛️ Communities & Companies (`c/<slug>`)
- Dedicated hubs for both developer communities and tech companies.
- Configurable visibility (`Public`, `Restricted`, `Private`), posting policies, and role-based permissions (`Owner`, `Admin`, `Moderator`, `Member`).

### 💬 Real-Time Messaging
- Direct messaging powered by **ASP.NET Core SignalR** (`/chathub`).
- Live online presence (with privacy controls) and real-time typing indicators.

### 🎨 Personalization & Localization
- Bilingual UI with instant **EN / RU** language switching.
- Dark, light, and system themes, customizable code block font sizes, and toggleable progressive blur effects.
---

## 📸 Screenshots
| Developer Feed & Devlogs | Engineering Profile |
| :---: | :---: |
| <img src="docs/screenshots/feed.jpg" alt="Compile Feed" width="100%" /> | <img src="docs/screenshots/profile.jpg" alt="Developer Profile" width="100%" /> |
| Company Page & Vacancies | Real-Time Messaging (SignalR) |
| :---: | :---: |
| <img src="docs/screenshots/company.jpg" alt="Company and Vacancies" width="100%" /> | <img src="docs/screenshots/messages.png" alt="Real-Time Messages" width="100%" /> |

---

## 🛠 Tech Stack
| Layer | Technologies |
| :--- | :--- |
| **Frontend** | Next.js 16 (App Router), React 19, TypeScript 5, Tailwind CSS 4 |
| **UI & Markdown** | `lucide-react`, `@uiw/react-md-editor`, `react-remark`, `rehype-highlight`, `rehype-katex`, `react-easy-crop` |
| **Backend** | ASP.NET Core (.NET 10), C#, Entity Framework Core 10, OpenAPI |
| **Auth & Real-Time** | ASP.NET Core Identity, JWT Bearer Authentication, SignalR WebSockets |
| **Database & Storage** | PostgreSQL (Neon Serverless), Vercel Blob |
| **Deployment** | Vercel (Frontend), Docker (Backend) |

---

## 📂 Project Structure

```text
compile/
├── frontend/                   # Client application (Next.js App Router)
│   ├── app/
│   │   ├── (auth)/             # Sign in & registration pages
│   │   ├── (social)/           # Feed, profiles, projects, vacancies, communities, chat, settings
│   │   └── api/                # Next.js Route Handlers for Vercel Blob uploads
│   ├── components/             # Reusable UI components
│   ├── context/                # Application state, theme, and i18n (EN / RU)
│   ├── services/               # REST API client layer
│   └── libs/                   # Localization dictionaries, formatters, and image utilities
├── server/
│   └── server/                 # ASP.NET Core Web API (.NET 10)
│       ├── Controllers/        # REST endpoints (Auth, Post, Project, Vacancy, Community, Chat, ...)
│       ├── Hubs/               # SignalR Hub (/chathub)
│       ├── Helpers/            # Feed scoring, vacancy matching, trending topic extraction
│       ├── Models/ & DTOs/     # EF Core entities and data transfer objects
│       └── Migrations/         # PostgreSQL database migrations
└── Dockerfile                  # Multi-stage backend build (.NET 10, port 7860)
```

---

## 🚀 Getting Started

### Prerequisites
- [Node.js 20+](https://nodejs.org/) and [pnpm](https://pnpm.io/)
- [.NET 10 SDK](https://dotnet.microsoft.com/)
- [PostgreSQL](https://www.postgresql.org/) (local instance or [Neon](https://neon.tech/))

### 1. Clone the repository

```bash
git clone https://github.com/unmappt/compile.git
cd compile
```

### 2. Configure and run the backend
Configure your PostgreSQL connection string and JWT settings in `server/server/appsettings.Development.json` or via environment variables (`ConnectionStrings__DefaultConnection`, `Jwt__SigningKey`, `Jwt__Site`):

```bash
cd server/server
# Apply EF Core migrations
dotnet ef database update
# (Optional) Seed the database with demo data
dotnet run -- --seed
# Start the API server
dotnet run
```

By default, the backend runs on `http://localhost:5223` with the SignalR hub exposed at `/chathub`.

### 3. Configure and run the frontend

Create a `frontend/.env.local` file:

```env
NEXT_PUBLIC_API_URL=http://localhost:5223/api
BLOB_READ_WRITE_TOKEN=your_vercel_blob_token
```

Install dependencies and launch the development server:

```bash
cd frontend
pnpm install
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### 4. Run the backend with Docker

```bash
docker build -t compile-api .
docker run -p 7860:7860 \
  -e ConnectionStrings__DefaultConnection="Host=...;Database=...;Username=...;Password=..." \
  -e Jwt__SigningKey="your-super-secret-signing-key" \
  -e Jwt__Site="https://compileapp.ru" \
  compile-api
```

---

<div align="center">
  <sub>© 2026 Compile</sub>
</div>
