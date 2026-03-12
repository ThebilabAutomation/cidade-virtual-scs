
-- Remove old triggers from other projects that break auth.users INSERT
DROP TRIGGER IF EXISTS on_auth_user_created_library ON auth.users;
DROP TRIGGER IF EXISTS on_auth_user_created_radar_safra ON auth.users;
DROP TRIGGER IF EXISTS on_auth_user_created_trendwise ON auth.users;
