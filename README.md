# CrystalMerge

A professional document collation tool. Merge PDF, Word, Excel, images and text files into one polished PDF dossier — with AI-powered executive summaries, smart sequencing, and custom cover pages.

## Features

- Merge multiple document types into one PDF
- AI-generated executive summary (Gemini)
- Smart document sequencing suggestions
- Custom cover page with 4 themes
- Auto table of contents
- Page numbering and headers
- Cross-document Q&A chat

## Setup

### 1. Install dependencies
```bash
npm install
```

### 2. Add your Gemini API key
```bash
cp .env.example .env
```
Then open `.env` and paste your Gemini API key. Get one free at https://aistudio.google.com/apikey

### 3. Run in development
```bash
npm run dev
```

### 4. Build for production
```bash
npm run build
npm start
```

## Deployment

This app requires a Node.js server (for the Gemini API backend). Deploy to:
- **Railway** (recommended — supports Node.js servers)
- **Render**
- **Fly.io**

Set `GEMINI_API_KEY` as an environment variable in your hosting dashboard.

> Note: Vercel does not support persistent Node.js Express servers. Use Railway or Render instead.
