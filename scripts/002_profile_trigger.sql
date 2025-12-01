-- Auto-create profile when user signs up
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, name, age, user_type)
  VALUES (
    new.id,
    COALESCE(new.raw_user_meta_data ->> 'name', 'Usuario'),
    COALESCE((new.raw_user_meta_data ->> 'age')::INTEGER, NULL),
    COALESCE(new.raw_user_meta_data ->> 'user_type', 'child')
  )
  ON CONFLICT (id) DO NOTHING;
  
  RETURN new;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();
