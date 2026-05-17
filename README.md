# TrendScope Frontend

TrendScope Frontend is a React and TypeScript analytics dashboard for visualizing YouTube trend predictions, keyword recommendations, sentiment analysis and creator focused content insights.

## Features
- Creator focused dashboard
- Trend score visualization
- Keyword and content recommendations
- Sentiment analysis display
- API integration with TrendScope backend
- Responsive user interface

## Tech Stack
React, Vite, TypeScript, Tailwind CSS, shadcn/ui, Recharts

## Project Structure
```text
src/
├── components/
├── pages/
├── hooks/
├── lib/
├── img/
└── main.tsx
```

## Setup Instructions

```sh
git clone https://github.com/Samadhi-Kandewela/trendscope-frontend.git
cd trendscope-frontend
npm install
npm run dev
```

## Environment Variables

Create a `.env` file using `.env.example`.

```env
VITE_API_BASE_URL=http://localhost:5000
```
