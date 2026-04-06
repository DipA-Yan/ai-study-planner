/*
# Initial Schema Setup
Creates tables for profiles, study plans, and tasks.

## Query Description:
This operation sets up the foundational database schema for the Adaptive Study Planner. It creates tables to store user profiles, their generated study plans, and individual tasks. It also establishes Row Level Security (RLS) policies to ensure users can only access their own data, and creates a trigger to automatically generate a profile when a new user signs up.

## Metadata:
- Schema-Category: Structural
- Impact-Level: Low
- Requires-Backup: false
- Reversible: true

## Structure Details:
- Creates `profiles` table linked to `auth.users`
- Creates `study_plans` table linked to `profiles`
- Creates `tasks` table linked to `study_plans`
- Adds automatic profile creation trigger

## Security Implications:
- RLS Status: Enabled on all public tables
- Policy Changes: Added strict user-isolation policies
- Auth Requirements: Requires authenticated users for access
*/

-- Create profiles table
CREATE TABLE public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    name TEXT,
    goal TEXT,
    skill_level TEXT DEFAULT 'Beginner',
    daily_minutes INTEGER DEFAULT 60,
    duration_days INTEGER DEFAULT 30,
    start_date TIMESTAMPTZ DEFAULT NOW(),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own profile" ON public.profiles
    FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update own profile" ON public.profiles
    FOR UPDATE USING (auth.uid() = id);

-- Create study_plans table
CREATE TABLE public.study_plans (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
    day_number INTEGER NOT NULL,
    date TIMESTAMPTZ NOT NULL,
    topic TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.study_plans ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage own study plans" ON public.study_plans
    FOR ALL USING (auth.uid() = user_id);

-- Create tasks table
CREATE TABLE public.tasks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    plan_id UUID REFERENCES public.study_plans(id) ON DELETE CASCADE NOT NULL,
    title TEXT NOT NULL,
    estimated_minutes INTEGER NOT NULL,
    status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'skipped')),
    difficulty TEXT CHECK (difficulty IN ('easy', 'medium', 'hard', NULL)),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.tasks ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage tasks of their study plans" ON public.tasks
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM public.study_plans
            WHERE study_plans.id = tasks.plan_id
            AND study_plans.user_id = auth.uid()
        )
    );

-- Trigger to create profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.profiles (id, name)
    VALUES (new.id, new.raw_user_meta_data->>'name');
    RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
