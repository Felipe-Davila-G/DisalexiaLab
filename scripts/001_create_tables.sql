-- Create profiles table
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  age INTEGER,
  user_type TEXT NOT NULL CHECK (user_type IN ('child', 'adult')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create exercise results table
CREATE TABLE IF NOT EXISTS public.exercise_results (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  exercise_type TEXT NOT NULL CHECK (exercise_type IN ('reading', 'typing', 'word-game')),
  score INTEGER NOT NULL,
  accuracy DECIMAL(5,2),
  time_taken INTEGER,
  errors INTEGER DEFAULT 0,
  completed_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
  -- test
);

-- Create recommendations table
CREATE TABLE IF NOT EXISTS public.recommendations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  recommendation_text TEXT NOT NULL,
  risk_level TEXT NOT NULL CHECK (risk_level IN ('low', 'medium', 'high')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.exercise_results ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.recommendations ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "profiles_select_own" ON public.profiles;
DROP POLICY IF EXISTS "profiles_insert_own" ON public.profiles;
DROP POLICY IF EXISTS "profiles_update_own" ON public.profiles;
DROP POLICY IF EXISTS "profiles_delete_own" ON public.profiles;

DROP POLICY IF EXISTS "exercise_results_select_own" ON public.exercise_results;
DROP POLICY IF EXISTS "exercise_results_insert_own" ON public.exercise_results;
DROP POLICY IF EXISTS "exercise_results_update_own" ON public.exercise_results;
DROP POLICY IF EXISTS "exercise_results_delete_own" ON public.exercise_results;

DROP POLICY IF EXISTS "recommendations_select_own" ON public.recommendations;
DROP POLICY IF EXISTS "recommendations_insert_own" ON public.recommendations;
DROP POLICY IF EXISTS "recommendations_update_own" ON public.recommendations;
DROP POLICY IF EXISTS "recommendations_delete_own" ON public.recommendations;

-- Create RLS policies for profiles
CREATE POLICY "profiles_select_own" ON public.profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "profiles_insert_own" ON public.profiles FOR INSERT WITH CHECK (auth.uid() = id);
CREATE POLICY "profiles_update_own" ON public.profiles FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "profiles_delete_own" ON public.profiles FOR DELETE USING (auth.uid() = id);

-- Create RLS policies for exercise_results
CREATE POLICY "exercise_results_select_own" ON public.exercise_results FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "exercise_results_insert_own" ON public.exercise_results FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "exercise_results_update_own" ON public.exercise_results FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "exercise_results_delete_own" ON public.exercise_results FOR DELETE USING (auth.uid() = user_id);

-- Create RLS policies for recommendations
CREATE POLICY "recommendations_select_own" ON public.recommendations FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "recommendations_insert_own" ON public.recommendations FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "recommendations_update_own" ON public.recommendations FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "recommendations_delete_own" ON public.recommendations FOR DELETE USING (auth.uid() = user_id);

-- Create function to handle new user profiles
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, name, user_type)
  VALUES (NEW.id, COALESCE(NEW.raw_user_meta_data->>'name', 'Usuario'), 'adult');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Drop trigger if exists and create new one
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
