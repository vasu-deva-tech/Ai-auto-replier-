# 🤖 AI Auto Replier — Intelligent YouTube Comment Automation

> A powerful, full-stack AI dashboard for automating YouTube comment replies, discovering viral content, and analyzing channel performance — built with React, Firebase, and Google Gemini AI.

---

## ✨ Features

### 💬 AI-Powered Comment Automation
- Fetches YouTube comments in real-time via the YouTube Data API
- Generates context-aware, sentiment-based replies using **Google Gemini AI**
- Auto-reply mode: replies are sent automatically without manual intervention
- Supports tone customization: Casual, Professional, Educational, Humorous

### 🔍 Viral Content Researcher
- Discover trending content across **YouTube, Instagram, Twitter/X, Facebook, LinkedIn**
- Powered by n8n webhook automation — triggers a cross-platform search from a single query
- Smart thumbnail extraction: prioritizes high-quality JPEG images from each platform
- Rich card grid showing platform, title, and thumbnail for each viral post

### 📊 Analytics Dashboard
- View channel-level metrics: subscribers, views, video count
- Comment sentiment breakdown (Positive / Neutral / Negative)
- Engagement tracking with visual charts powered by Recharts

### ⚙️ Settings & Auth
- Firebase Authentication (Email/Password)
- User profile & channel settings
- Secure environment variable configuration

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| **Frontend** | React 18, TypeScript, Vite |
| **Styling** | TailwindCSS, Radix UI, shadcn/ui |
| **Auth & DB** | Firebase Authentication |
| **AI** | Google Gemini API (`@google/generative-ai`) |
| **Automation** | n8n Webhooks |
| **Charts** | Recharts |
| **Routing** | React Router DOM v6 |
| **Forms** | React Hook Form + Zod |
| **Deployment** | Vercel |

---

## 🚀 Getting Started

### Prerequisites

- Node.js `>= 18.x`
- npm or yarn
- A [Firebase project](https://console.firebase.google.com/)
- A [Google Gemini API key](https://aistudio.google.com/app/apikey)
- A [YouTube Data API v3 key](https://console.cloud.google.com/)

### 1. Clone the Repository

```bash
git clone https://github.com/your-username/ai-auto-replier-vd.git
cd ai-auto-replier-vd
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Create a `.env` file in the root directory:

```env
# Firebase
VITE_FIREBASE_API_KEY=your_firebase_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id

# Google Gemini
VITE_GEMINI_API_KEY=your_gemini_api_key

# YouTube Data API
VITE_YOUTUBE_API_KEY=your_youtube_api_key
```

> ⚠️ **Never commit your `.env` file.** It is already listed in `.gitignore`.

### 4. Run the Development Server

```bash
npm run dev
```

Open [http://localhost:8080](http://localhost:8080) in your browser.

---

## 📁 Project Structure

```
src/
├── components/
│   ├── dashboard/         # Search, comments, analytics cards
│   ├── layout/            # DashboardLayout, Sidebar, Header
│   ├── researcher/        # ViralContentCard component
│   ├── comments/          # CommentCard, auto-reply UI
│   └── ui/                # shadcn/ui component library
├── hooks/
│   └── useAuth.tsx        # Firebase auth hook
├── lib/
│   ├── firebase.ts        # Firebase initialization
│   ├── ogImage.ts         # OG/image extraction utilities
│   └── youtubeService.ts  # YouTube Data API integration
└── pages/
    ├── Dashboard.tsx
    ├── Comments.tsx
    ├── Researcher.tsx
    ├── Analytics.tsx
    ├── Settings.tsx
    └── Auth.tsx
```

---

## 🔧 Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start local dev server |
| `npm run build` | Build for production |
| `npm run preview` | Preview production build locally |
| `npm run lint` | Run ESLint |

---

## 🌐 Deployment

This project is configured for **Vercel** deployment.

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel --prod
```

Make sure to add all environment variables in your Vercel project settings under **Project → Settings → Environment Variables**.

---

## 📸 Screenshots

> _Add screenshots of your Dashboard, Researcher, and Comments pages here._

---

## 🤝 Contributing

Pull requests are welcome! For major changes, please open an issue first to discuss what you would like to change.

---

## 📄 License

This project is private and proprietary. All rights reserved.

---

## 👤 Author

**Vasu Deva**  
Built with ❤️ using React + Firebase + Google Gemini AI
