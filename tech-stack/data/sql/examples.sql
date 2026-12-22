-- SpaceOva SQL learning examples (read-only examples).
-- Run only against a local/test database with matching sample tables.

-- Inspect a table's columns:
-- SELECT column_name, data_type, is_nullable
-- FROM information_schema.columns
-- WHERE table_schema = 'public' AND table_name = 'member_profiles'
-- ORDER BY ordinal_position;

-- Count public profiles (requires a table with this column):
-- SELECT count(*) FROM public.member_profiles WHERE is_public = true;

-- Recent community updates (adapt column names to the actual schema):
-- SELECT * FROM public.community_posts ORDER BY created_at DESC LIMIT 20;

-- Production changes must be reviewed and protected by appropriate RLS policies.
