# Supabase Setup Guide

## 1. Create Your Supabase Project

1. Go to [supabase.com](https://supabase.com) and sign up/login
2. Click "New Project"
3. Choose your organization
4. Enter project name: "Guru AI"
5. Enter a strong database password
6. Choose a region close to you
7. Click "Create new project"
8. Wait for setup (1-2 minutes)

## 2. Get Your Credentials

1. Go to Settings → API in your Supabase dashboard
2. Copy your **Project URL** (looks like: `https://your-project-id.supabase.co`)
3. Copy your **anon/public key** (starts with `eyJ...`)
4. Copy your **Project ID** (the part before `.supabase.co` in your URL)

## 3. Set Up Environment Variables

Create a `.env` file in the frontend directory with:

```env
VITE_SUPABASE_URL=your-project-url-here
VITE_SUPABASE_PUBLISHABLE_KEY=your-anon-key-here
```

Replace the values with your actual credentials from step 2.

## 4. Update Supabase Config

Update the `supabase/config.toml` file:
- Replace `your-project-id-here` with your actual project ID

## 5. Run Database Migration

After setting up your environment variables, run:

```bash
cd frontend
npx supabase db push
```

This will create all the necessary tables and policies in your new Supabase project.

## 6. Test the Connection

Start your development server:

```bash
npm run dev
```

Your app should now connect to your own Supabase instance!

## Database Schema

Your database will include these tables:
- **profiles**: Teacher information and preferences
- **classes**: Class/subject information
- **sessions**: Lecture practice sessions with AI feedback

All tables have Row Level Security (RLS) enabled with proper policies for user data isolation.
