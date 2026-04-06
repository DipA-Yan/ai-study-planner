-- Function to check if a user exists by email without creating a session
-- This is used to provide specific error messages during login (e.g. "User not found" vs "Wrong password")
CREATE OR REPLACE FUNCTION public.check_user_exists(email_to_check TEXT)
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (SELECT 1 FROM auth.users WHERE email = email_to_check);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Grant access to the anon and authenticated roles
GRANT EXECUTE ON FUNCTION public.check_user_exists(TEXT) TO anon, authenticated;
