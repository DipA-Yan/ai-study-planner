# 🚀 StudyPilot AI

**StudyPilot AI** is a premium, full-featured learning companion designed to help you crush your study goals. Built with **React 19**, **TypeScript**, **Tailwind CSS**, and **Supabase**, it uses the **Google Gemini API** to generate and dynamically adjust your learning path.

---

## ✨ Features

- 🧠 **Smart AI Generation**: Custom day-by-day plans built specifically for your goal and skill level.
- 🕒 **Adaptive Accountability**: Missed tasks from yesterday automatically carry over to today.
- 🔴 **Visual Progress**: See exactly where you succeeded and where you missed a beat with our "Red-Green" timeline.
- 🔥 **Streak System**: Keep your momentum alive with consecutive study days (resets at 4 AM).
- 💬 **AI Mentor**: Context-aware chat to explain complex topics or give you quick tips.
- 🌓 **Premium UI**: Fluid animations with **Framer Motion** and a gorgeous dark mode.

---

## 🛠️ Setup Guide

Follow these steps to get your own instance running locally.

### 1️⃣ Clone & Install
Ensure you have **Node.js (v18+)** installed.
```bash
# Install dependencies
npm install
```

### 2️⃣ Configure Environment
Create a `.env` file in the root directory and add your credentials:
```env
VITE_GEMINI_API_KEY=your_gemini_api_key
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

### 3️⃣ Database Setup (Supabase)
1. **Migrations**: Run the SQL files in `supabase/migrations/` in your Supabase SQL Editor.
2. **Auth Settings**: 
   - Go to **Authentication** -> **Providers** -> **Email**.
   - **Toggle OFF** "Confirm email" (so you can sign up and start testing immediately).
3. **RPC Setup**: Ensure the `check_user_exists` function is deployed to your database.

### 4️⃣ Start Coding
Launch the development server:
```bash
npm run dev
```
Open **[http://localhost:5173](http://localhost:5173)** in your browser.

---

## 📖 Helpful Notes

- **The "4 AM" Rule**: A new study day officially starts at 4 AM local time. This gives night owls a chance to finish their goals before the streak resets.
- **Task Finalization**: Once you mark a task as "Complete" or "Skipped," it is permanent. No more accidental clicking!
- **AI Adaptive Logic**: If you skip many tasks, the AI will notice and suggest a lighter plan for the next week.

---

## 📜 Technology Used
- **Frontend**: Vite, React 19, TypeScript
- **State & Auth**: Supabase JS, React Context API
- **Styling**: Tailwind CSS, Framer Motion
- **Icons**: Lucide React

---

*Made with ❤️ by Dipayan and Antigravity AI*
