-- ═══════════════════════════════════════════════════
-- CreatorKit — Supabase Seed
-- Run this in Supabase SQL Editor after creating table
-- ═══════════════════════════════════════════════════

-- First create table if not exists
CREATE TABLE IF NOT EXISTS creators (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  username TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  bio TEXT,
  email TEXT,
  phone TEXT,
  niche TEXT,
  location TEXT,
  profile_image TEXT,
  cover_image TEXT,
  video_url TEXT,
  instagram TEXT,
  tiktok TEXT,
  youtube TEXT,
  website TEXT,
  stats JSONB DEFAULT '[]'::jsonb,
  images JSONB DEFAULT '[]'::jsonb,
  collab_types JSONB DEFAULT '[]'::jsonb,
  verified BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE creators ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public read" ON creators FOR SELECT USING (true);
CREATE POLICY "Allow writes" ON creators FOR ALL USING (true);

-- ── CREATOR 1: Eva Martinez (Lifestyle / UGC) ──
INSERT INTO creators (
  username, name, bio, email, niche, location,
  profile_image, video_url,
  stats, images, collab_types, verified, created_at
) VALUES (
  'evamartinez',
  'Eva Martinez',
  'UGC creator and lifestyle content strategist based in Barcelona. I create content that makes people stop scrolling — authentic, aesthetic, and built to convert. I''ve worked with 30+ brands across beauty, travel, and wellness. My audience trusts my recommendations because I only say yes to products I actually use.',
  'eva@evamartinez.co',
  'Lifestyle & UGC',
  'Barcelona, Spain',
  'https://i.ibb.co/tw0Y7c2Q/Screenshot-2026-04-03-234800.png',
  'https://www.youtube.com/embed/aqz-KE-bpKQ',
  '[
    {"platform": "Instagram", "followers": "48K", "engagementRate": "6.8%", "avgLikes": "3.3K"},
    {"platform": "TikTok", "followers": "91K", "engagementRate": "9.2%", "avgLikes": "8.4K"}
  ]'::jsonb,
  '[
    "https://i.ibb.co/FqK10j0B/Screenshot-2026-04-03-234747.png",
    "https://i.ibb.co/5hgysP4J/Screenshot-2026-04-03-234706.png",
    "https://i.ibb.co/xSC2S96W/Screenshot-2026-04-03-234650.png",
    "https://i.ibb.co/N2nKP2Yj/Screenshot-2026-04-03-234615.png"
  ]'::jsonb,
  '["Sponsored Posts", "UGC Content", "Product Reviews", "Brand Ambassadorship", "Affiliate Marketing"]'::jsonb,
  true,
  now() - interval '14 days'
)
ON CONFLICT (username) DO UPDATE SET
  name = EXCLUDED.name,
  bio = EXCLUDED.bio,
  profile_image = EXCLUDED.profile_image,
  video_url = EXCLUDED.video_url,
  stats = EXCLUDED.stats,
  images = EXCLUDED.images,
  collab_types = EXCLUDED.collab_types;

-- ── CREATOR 2: Rafay (Influencer Marketing / Agency) ──
INSERT INTO creators (
  username, name, bio, email, niche, location,
  profile_image, video_url,
  stats, images, collab_types, verified, created_at
) VALUES (
  'rafay',
  'Muhammad Rafay',
  'Influencer marketing strategist and founder of Rising Digitally. I''ve managed 4,000+ creator campaigns for global brands — I know exactly what makes a brand say yes. I work with brands who want real results, not vanity metrics. Top Rated Plus on Upwork with a 100% job success score.',
  'rafay@risingdigitally.com',
  'Marketing & Brand Strategy',
  'Karachi, Pakistan',
  'https://i.ibb.co/S4CfRSq3/dacee61c-4379-4f9d-bb14-80382570f80a.jpg',
  'https://www.youtube.com/embed/dQw4w9WgXcQ',
  '[
    {"platform": "LinkedIn", "followers": "12K", "engagementRate": "4.1%", "avgLikes": "490"},
    {"platform": "Instagram", "followers": "8.4K", "engagementRate": "5.6%", "avgLikes": "470"}
  ]'::jsonb,
  '[
    "https://i.ibb.co/bjBQPHrL/b69f0f4f-2f65-4868-a084-6acb3217f7f0.jpg",
    "https://i.ibb.co/fVhZSB0S/8a376e1e-f8d8-4c00-963f-1a7e13f95942.jpg",
    "https://i.ibb.co/B2H7J0V8/ee01764e-f57b-414d-ada2-173ec1255a56.jpg",
    "https://i.ibb.co/ccYDfDvj/e2c76cd3-4a39-453e-9916-805ca6651ebb.jpg"
  ]'::jsonb,
  '["Brand Strategy", "Campaign Management", "Influencer Outreach", "Content Direction", "UGC Campaigns"]'::jsonb,
  true,
  now() - interval '7 days'
)
ON CONFLICT (username) DO UPDATE SET
  name = EXCLUDED.name,
  bio = EXCLUDED.bio,
  profile_image = EXCLUDED.profile_image,
  video_url = EXCLUDED.video_url,
  stats = EXCLUDED.stats,
  images = EXCLUDED.images,
  collab_types = EXCLUDED.collab_types;
