# ApiSnap — API Response Snapshot & Diff Tool

> Capture API responses as snapshots and diff them side-by-side to detect changes over time.

## Features

- **Capture**: Send HTTP requests (GET/POST/PUT/PATCH/DELETE) and save the full response as a snapshot
- **History**: Browse all saved snapshots with status codes and response times
- **Diff**: Compare any two snapshots with a line-by-line LCS diff view

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 16 (App Router) |
| UI | shadcn/ui + Tailwind CSS |
| Database | SQLite (better-sqlite3) |
| ORM | Drizzle ORM |
| Diff | Custom LCS algorithm |

## Getting Started

### Prerequisites

- Node.js 18+

### Installation

```bash
npm install
```

### Usage

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

1. Enter a URL, choose a method, and click **Send & Snapshot**
2. The response is saved automatically with timing info
3. After 2+ snapshots, go to **Diff** to compare any two

## License

MIT
