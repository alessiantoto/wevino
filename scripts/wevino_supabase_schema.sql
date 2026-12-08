-- ============================================================================
-- WEVINO — HARDENED & IDEMPOTENT SUPABASE POSTGRESQL SCHEMA (2026)
-- Project: ftnzhlngqsnwrjkakvci
-- 100% column-compatible with Next.js App, Admin Console & Seed Script.
-- Strict RLS policies on ALL tables. Safe to re-run with ZERO data loss.
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- ----------------------------------------------------------------------------
-- 1. UTILITY TRIGGER FUNCTION (Hardened search_path)
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = public, pg_catalog
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

-- ----------------------------------------------------------------------------
-- 2A. TABLES (Full compatibility with Storefront + Admin Panel + Multi-Locale)
-- ----------------------------------------------------------------------------

-- 1. ADMIN USERS
CREATE TABLE IF NOT EXISTS public.admin_users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT UNIQUE NOT NULL,
  full_name TEXT,
  role TEXT NOT NULL DEFAULT 'admin',
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. CATEGORIES
CREATE TABLE IF NOT EXISTS public.categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT UNIQUE NOT NULL,
  name JSONB NOT NULL DEFAULT '{}'::jsonb,
  description JSONB NOT NULL DEFAULT '{}'::jsonb,
  image_url TEXT,
  display_order INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. PRODUCTS (Wines catalog — editable from /admin/products)
CREATE TABLE IF NOT EXISTS public.products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT UNIQUE NOT NULL,
  category_id UUID REFERENCES public.categories(id) ON DELETE SET NULL,
  name JSONB NOT NULL DEFAULT '{}'::jsonb,
  brand TEXT NOT NULL DEFAULT 'WeVino',
  price_numeric NUMERIC(10,2) NOT NULL DEFAULT 0 CHECK (price_numeric >= 0),
  original_price_numeric NUMERIC(10,2),
  description JSONB NOT NULL DEFAULT '{}'::jsonb,
  main_image TEXT,
  images JSONB NOT NULL DEFAULT '[]'::jsonb,
  stock_quantity INTEGER NOT NULL DEFAULT 0,
  weight NUMERIC(10,3) NOT NULL DEFAULT 1.35,
  length_mm INTEGER NOT NULL DEFAULT 90,
  width_mm INTEGER NOT NULL DEFAULT 90,
  height_mm INTEGER NOT NULL DEFAULT 320,
  is_active BOOLEAN NOT NULL DEFAULT true,
  variants JSONB,
  advantages JSONB,
  usage_signs JSONB,
  specs_summary JSONB,
  badge TEXT,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. COUPONS (Protected — never publicly readable via anon REST)
CREATE TABLE IF NOT EXISTS public.coupons (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT UNIQUE NOT NULL,
  description TEXT,
  type TEXT NOT NULL DEFAULT 'percentage',
  value NUMERIC NOT NULL DEFAULT 0 CHECK (value >= 0),
  min_purchase NUMERIC DEFAULT 0,
  max_discount NUMERIC,
  starts_at TIMESTAMPTZ,
  expires_at TIMESTAMPTZ,
  usage_limit INTEGER,
  used_count INTEGER DEFAULT 0,
  is_active BOOLEAN DEFAULT true,
  is_stackable BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. ORDERS (Protected — full compatibility with /admin/orders + WeVino EUR + Legacy)
CREATE TABLE IF NOT EXISTS public.orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID,
  guest_id TEXT,
  tracking_token TEXT,
  subtotal NUMERIC DEFAULT 0,
  discount_total NUMERIC DEFAULT 0,
  total_amount NUMERIC DEFAULT 0,
  currency TEXT DEFAULT 'EUR',
  coupon_id UUID,
  status TEXT DEFAULT 'pending',
  payment_method TEXT,
  payment_intent_id TEXT UNIQUE,
  payment_status TEXT DEFAULT 'pending',
  shipping_type TEXT,
  carrier_id TEXT,
  branch_id TEXT,
  branch_name TEXT,
  carrier_metadata JSONB DEFAULT '{}'::jsonb,
  customer_firstname TEXT,
  customer_lastname TEXT,
  customer_name TEXT,
  customer_email TEXT,
  customer_phone TEXT,
  addr_line1 TEXT,
  addr_line2 TEXT,
  addr_city TEXT,
  addr_zip TEXT,
  addr_country TEXT DEFAULT 'BE',
  receipt_url TEXT,
  email_sent_at TIMESTAMPTZ,
  items JSONB DEFAULT '[]'::jsonb,
  tracking_number TEXT,
  shipping_amount NUMERIC DEFAULT 0,
  priority_processing BOOLEAN DEFAULT false,
  gift_packaging BOOLEAN DEFAULT false,
  gift_message TEXT,
  tracking_metadata JSONB DEFAULT '{}'::jsonb,
  review_email_sent BOOLEAN NOT NULL DEFAULT false,
  locale TEXT DEFAULT 'fr',
  notes TEXT,
  metadata JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. SHIPPING RATES
CREATE TABLE IF NOT EXISTS public.shipping_rates (
  id SERIAL PRIMARY KEY,
  country_code VARCHAR(10) NOT NULL,
  shipping_type VARCHAR(10) NOT NULL,
  max_weight NUMERIC NOT NULL,
  price_ron NUMERIC NOT NULL DEFAULT 0,
  price_eur NUMERIC NOT NULL DEFAULT 0,
  price_usd NUMERIC DEFAULT 0,
  price_gbp NUMERIC DEFAULT 0,
  price_huf NUMERIC DEFAULT 0,
  price_bgn NUMERIC DEFAULT 0,
  idx INTEGER DEFAULT 0,
  UNIQUE (country_code, shipping_type, max_weight)
);

-- 7. STORE SETTINGS (Strict service_role ONLY — never exposes SEPA IBAN or admin emails via REST)
CREATE TABLE IF NOT EXISTS public.store_settings (
  key TEXT PRIMARY KEY,
  value JSONB NOT NULL DEFAULT '{}'::jsonb,
  description TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 8. GLOBAL SETTINGS (Strict service_role ONLY — never exposes maintenance_password)
CREATE TABLE IF NOT EXISTS public.global_settings (
  id INTEGER PRIMARY KEY DEFAULT 1,
  maintenance_mode BOOLEAN NOT NULL DEFAULT false,
  maintenance_end_date TIMESTAMPTZ,
  maintenance_password TEXT,
  exchange_rates JSONB DEFAULT '{"EUR": 1}'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 9. EMAIL TEMPLATES (Protected)
CREATE TABLE IF NOT EXISTS public.email_templates (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  subject_fr TEXT, subject_nl TEXT, subject_en TEXT, subject_de TEXT,
  heading_fr TEXT, heading_nl TEXT, heading_en TEXT, heading_de TEXT,
  body_fr TEXT, body_nl TEXT, body_en TEXT, body_de TEXT,
  cta_fr TEXT, cta_nl TEXT, cta_en TEXT, cta_de TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 10. ARTICLES (Multilingual FR/NL/EN/DE Journal + Admin Blog)
CREATE TABLE IF NOT EXISTS public.articles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT UNIQUE NOT NULL,
  title TEXT NOT NULL,
  excerpt TEXT NOT NULL DEFAULT '',
  content TEXT NOT NULL,
  translations JSONB NOT NULL DEFAULT '{}'::jsonb,
  category TEXT DEFAULT 'terroirs',
  region_tag TEXT,
  author TEXT DEFAULT 'Jurgen De Weghe',
  image TEXT NOT NULL DEFAULT '/images/wine/hero-cellar.jpg',
  read_time TEXT DEFAULT '6 min',
  featured BOOLEAN NOT NULL DEFAULT false,
  published_at DATE DEFAULT CURRENT_DATE,
  wine_slug TEXT,
  recommended_slugs JSONB NOT NULL DEFAULT '[]'::jsonb,
  is_published BOOLEAN NOT NULL DEFAULT true,
  views_count INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 11. SUBSCRIBERS (Protected)
CREATE TABLE IF NOT EXISTS public.subscribers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT NOT NULL UNIQUE,
  full_name TEXT,
  locale TEXT NOT NULL DEFAULT 'fr',
  source TEXT DEFAULT 'website',
  is_active BOOLEAN NOT NULL DEFAULT true,
  subscribed_at TIMESTAMPTZ DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 12. REVIEWS (Public SELECT approved only; writes via backend API/actions only)
CREATE TABLE IF NOT EXISTS public.reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID REFERENCES public.products(id) ON DELETE SET NULL,
  customer_name TEXT NOT NULL,
  email TEXT,
  rating INTEGER NOT NULL DEFAULT 5 CHECK (rating >= 1 AND rating <= 5),
  title TEXT,
  comment TEXT NOT NULL,
  image_url TEXT,
  images JSONB DEFAULT '[]'::jsonb,
  locale TEXT DEFAULT 'fr',
  item_type TEXT,
  fit TEXT,
  helpful_count INTEGER DEFAULT 0,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  is_verified_buyer BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 13. AFFILIATES (Protected)
CREATE TABLE IF NOT EXISTS public.affiliates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  code TEXT UNIQUE,
  commission_percent NUMERIC DEFAULT 10,
  total_earnings_ron NUMERIC DEFAULT 0,
  usage_count INTEGER DEFAULT 0,
  status TEXT DEFAULT 'pending',
  social_links JSONB,
  payment_details JSONB,
  requested_at TIMESTAMPTZ DEFAULT NOW(),
  activated_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 14. CHECKOUT SESSIONS (Protected)
CREATE TABLE IF NOT EXISTS public.checkout_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  payment_intent_id TEXT,
  email TEXT,
  first_name TEXT,
  last_name TEXT,
  phone TEXT,
  line1 TEXT,
  line2 TEXT,
  city TEXT,
  state TEXT,
  postal_code TEXT,
  country TEXT DEFAULT 'BE',
  shipping_type TEXT,
  carrier_id TEXT,
  branch_id TEXT,
  branch_name TEXT,
  currency TEXT DEFAULT 'EUR',
  locale TEXT DEFAULT 'fr',
  items JSONB DEFAULT '[]'::jsonb,
  total_amount NUMERIC DEFAULT 0,
  status TEXT DEFAULT 'initiated',
  recovery_emails_sent JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 15. RETURNS (Protected)
CREATE TABLE IF NOT EXISTS public.returns (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID REFERENCES public.orders(id) ON DELETE SET NULL,
  customer_name TEXT NOT NULL,
  customer_email TEXT NOT NULL,
  customer_phone TEXT,
  iban TEXT,
  reason TEXT,
  status TEXT DEFAULT 'pending',
  total_refund_amount NUMERIC DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 16. CONTACT MESSAGES (Protected)
CREATE TABLE IF NOT EXISTS public.contact_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT,
  email TEXT,
  phone TEXT,
  subject TEXT,
  message TEXT,
  status TEXT DEFAULT 'unread',
  locale TEXT DEFAULT 'fr',
  metadata JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 17. EMAIL BROADCASTS (Protected)
CREATE TABLE IF NOT EXISTS public.email_broadcasts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  subject TEXT NOT NULL,
  status TEXT DEFAULT 'sent',
  sent_to TEXT,
  image_url TEXT,
  sent_at TIMESTAMPTZ DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 18. EMAIL LOGS (Protected)
CREATE TABLE IF NOT EXISTS public.email_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  recipient TEXT NOT NULL,
  subject TEXT,
  type TEXT,
  status TEXT,
  error_message TEXT,
  metadata JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 19. UNSUBSCRIBED EMAILS (Protected)
CREATE TABLE IF NOT EXISTS public.unsubscribed_emails (
  email TEXT PRIMARY KEY,
  marketing BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 20. ANALYTICS EVENTS (Protected)
CREATE TABLE IF NOT EXISTS public.analytics_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  visitor_id TEXT,
  session_id TEXT,
  event_type TEXT NOT NULL,
  country TEXT DEFAULT 'BE',
  device TEXT DEFAULT 'desktop',
  source TEXT DEFAULT 'direct',
  is_returning BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 21. PRODUCT VIDEOS
CREATE TABLE IF NOT EXISTS public.product_videos (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  video_url TEXT NOT NULL,
  display_order INTEGER DEFAULT 0,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 22. SCRATCH TICKETS (Protected)
CREATE TABLE IF NOT EXISTS public.scratch_tickets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT,
  email TEXT,
  prize TEXT,
  is_claimed BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ----------------------------------------------------------------------------
-- 2B. IDEMPOTENT COLUMN UPGRADES (Safe on pre-existing databases)
-- Executed strictly AFTER all CREATE TABLE IF NOT EXISTS statements above.
-- ----------------------------------------------------------------------------
ALTER TABLE public.admin_users
  ADD COLUMN IF NOT EXISTS full_name TEXT,
  ADD COLUMN IF NOT EXISTS role TEXT NOT NULL DEFAULT 'admin',
  ADD COLUMN IF NOT EXISTS is_active BOOLEAN NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW();

ALTER TABLE public.products
  ADD COLUMN IF NOT EXISTS brand TEXT NOT NULL DEFAULT 'WeVino',
  ADD COLUMN IF NOT EXISTS original_price_numeric NUMERIC(10,2),
  ADD COLUMN IF NOT EXISTS main_image TEXT,
  ADD COLUMN IF NOT EXISTS images JSONB NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS stock_quantity INTEGER NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS weight NUMERIC(10,3) NOT NULL DEFAULT 1.35,
  ADD COLUMN IF NOT EXISTS length_mm INTEGER NOT NULL DEFAULT 90,
  ADD COLUMN IF NOT EXISTS width_mm INTEGER NOT NULL DEFAULT 90,
  ADD COLUMN IF NOT EXISTS height_mm INTEGER NOT NULL DEFAULT 320,
  ADD COLUMN IF NOT EXISTS is_active BOOLEAN NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS variants JSONB,
  ADD COLUMN IF NOT EXISTS advantages JSONB,
  ADD COLUMN IF NOT EXISTS usage_signs JSONB,
  ADD COLUMN IF NOT EXISTS specs_summary JSONB,
  ADD COLUMN IF NOT EXISTS badge TEXT,
  ADD COLUMN IF NOT EXISTS metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW();

ALTER TABLE public.orders
  ADD COLUMN IF NOT EXISTS customer_name TEXT,
  ADD COLUMN IF NOT EXISTS payment_status TEXT DEFAULT 'pending',
  ADD COLUMN IF NOT EXISTS tracking_number TEXT,
  ADD COLUMN IF NOT EXISTS tracking_metadata JSONB DEFAULT '{}'::jsonb,
  ADD COLUMN IF NOT EXISTS review_email_sent BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS locale TEXT DEFAULT 'fr',
  ADD COLUMN IF NOT EXISTS notes TEXT,
  ADD COLUMN IF NOT EXISTS metadata JSONB DEFAULT '{}'::jsonb,
  ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW();

ALTER TABLE public.store_settings
  ADD COLUMN IF NOT EXISTS description TEXT,
  ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW();

ALTER TABLE public.global_settings
  ADD COLUMN IF NOT EXISTS maintenance_mode BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS maintenance_end_date TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS maintenance_password TEXT,
  ADD COLUMN IF NOT EXISTS exchange_rates JSONB DEFAULT '{"EUR": 1}'::jsonb,
  ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW();

ALTER TABLE public.email_templates
  ADD COLUMN IF NOT EXISTS subject_fr TEXT, ADD COLUMN IF NOT EXISTS subject_nl TEXT, ADD COLUMN IF NOT EXISTS subject_en TEXT, ADD COLUMN IF NOT EXISTS subject_de TEXT,
  ADD COLUMN IF NOT EXISTS heading_fr TEXT, ADD COLUMN IF NOT EXISTS heading_nl TEXT, ADD COLUMN IF NOT EXISTS heading_en TEXT, ADD COLUMN IF NOT EXISTS heading_de TEXT,
  ADD COLUMN IF NOT EXISTS body_fr TEXT, ADD COLUMN IF NOT EXISTS body_nl TEXT, ADD COLUMN IF NOT EXISTS body_en TEXT, ADD COLUMN IF NOT EXISTS body_de TEXT,
  ADD COLUMN IF NOT EXISTS cta_fr TEXT, ADD COLUMN IF NOT EXISTS cta_nl TEXT, ADD COLUMN IF NOT EXISTS cta_en TEXT, ADD COLUMN IF NOT EXISTS cta_de TEXT,
  ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW();

ALTER TABLE public.articles
  ADD COLUMN IF NOT EXISTS translations JSONB NOT NULL DEFAULT '{}'::jsonb,
  ADD COLUMN IF NOT EXISTS region_tag TEXT,
  ADD COLUMN IF NOT EXISTS featured BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS published_at DATE DEFAULT CURRENT_DATE,
  ADD COLUMN IF NOT EXISTS wine_slug TEXT,
  ADD COLUMN IF NOT EXISTS recommended_slugs JSONB NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS is_published BOOLEAN NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS views_count INTEGER DEFAULT 0,
  ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW();

ALTER TABLE public.subscribers
  ADD COLUMN IF NOT EXISTS locale TEXT NOT NULL DEFAULT 'fr',
  ADD COLUMN IF NOT EXISTS source TEXT DEFAULT 'website',
  ADD COLUMN IF NOT EXISTS is_active BOOLEAN NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS subscribed_at TIMESTAMPTZ DEFAULT NOW(),
  ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW();

ALTER TABLE public.affiliates
  ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW();

ALTER TABLE public.checkout_sessions
  ADD COLUMN IF NOT EXISTS payment_intent_id TEXT,
  ADD COLUMN IF NOT EXISTS email TEXT,
  ADD COLUMN IF NOT EXISTS currency TEXT DEFAULT 'EUR',
  ADD COLUMN IF NOT EXISTS locale TEXT DEFAULT 'fr',
  ADD COLUMN IF NOT EXISTS status TEXT DEFAULT 'initiated',
  ADD COLUMN IF NOT EXISTS recovery_emails_sent JSONB DEFAULT '{}'::jsonb,
  ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW();

ALTER TABLE public.returns
  ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW();

ALTER TABLE public.contact_messages
  ADD COLUMN IF NOT EXISTS phone TEXT,
  ADD COLUMN IF NOT EXISTS subject TEXT,
  ADD COLUMN IF NOT EXISTS locale TEXT DEFAULT 'fr',
  ADD COLUMN IF NOT EXISTS metadata JSONB DEFAULT '{}'::jsonb;

-- ----------------------------------------------------------------------------
-- 3. INDEXES
-- ----------------------------------------------------------------------------
CREATE INDEX IF NOT EXISTS idx_products_slug ON public.products(slug);
CREATE INDEX IF NOT EXISTS idx_products_active ON public.products(is_active);
CREATE INDEX IF NOT EXISTS idx_coupons_code ON public.coupons(code);
CREATE INDEX IF NOT EXISTS idx_orders_payment_intent ON public.orders(payment_intent_id);
CREATE INDEX IF NOT EXISTS idx_orders_created_at ON public.orders(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_orders_email ON public.orders(customer_email);
CREATE INDEX IF NOT EXISTS idx_orders_status ON public.orders(status);
CREATE INDEX IF NOT EXISTS idx_orders_tracking ON public.orders(tracking_number) WHERE tracking_number IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_orders_review_email ON public.orders(review_email_sent, created_at) WHERE review_email_sent IS FALSE;
CREATE INDEX IF NOT EXISTS idx_coupons_created_at ON public.coupons(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_articles_slug ON public.articles(slug);
CREATE INDEX IF NOT EXISTS idx_articles_published ON public.articles(is_published, published_at DESC);
CREATE INDEX IF NOT EXISTS idx_reviews_product_status ON public.reviews(product_id, status);
CREATE INDEX IF NOT EXISTS idx_subscribers_email ON public.subscribers(email);
CREATE INDEX IF NOT EXISTS idx_checkout_sessions_email ON public.checkout_sessions(email);
CREATE INDEX IF NOT EXISTS idx_checkout_sessions_pi ON public.checkout_sessions(payment_intent_id) WHERE payment_intent_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_checkout_sessions_status ON public.checkout_sessions(status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_analytics_created ON public.analytics_events(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_email_logs_created ON public.email_logs(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_contact_messages_created ON public.contact_messages(created_at DESC);

-- ----------------------------------------------------------------------------
-- 4. UPDATED_AT TRIGGERS
-- ----------------------------------------------------------------------------
DO $$
DECLARE
  t TEXT;
BEGIN
  FOREACH t IN ARRAY ARRAY[
    'admin_users', 'products', 'orders', 'articles', 'store_settings',
    'global_settings', 'subscribers', 'affiliates', 'checkout_sessions', 'returns'
  ]
  LOOP
    EXECUTE format('DROP TRIGGER IF EXISTS trg_%I_updated_at ON public.%I;', t, t);
    EXECUTE format('CREATE TRIGGER trg_%I_updated_at BEFORE UPDATE ON public.%I FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();', t, t);
  END LOOP;
END $$;

-- ----------------------------------------------------------------------------
-- 5. HARDENED RPC FUNCTIONS (service_role ONLY + fixed search_path)
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.increment_coupon_usage(coupon_id UUID)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_catalog
AS $$
BEGIN
  UPDATE public.coupons
  SET used_count = COALESCE(used_count, 0) + 1
  WHERE id = coupon_id;
END;
$$;

CREATE OR REPLACE FUNCTION public.claim_coupon_usage(p_coupon_id UUID)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_catalog
AS $$
DECLARE
  updated_id UUID;
BEGIN
  UPDATE public.coupons
  SET used_count = COALESCE(used_count, 0) + 1
  WHERE id = p_coupon_id
    AND is_active = true
    AND (usage_limit IS NULL OR COALESCE(used_count, 0) < usage_limit)
  RETURNING id INTO updated_id;

  RETURN updated_id IS NOT NULL;
END;
$$;

CREATE OR REPLACE FUNCTION public.release_coupon_usage(p_coupon_id UUID)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_catalog
AS $$
BEGIN
  UPDATE public.coupons
  SET used_count = GREATEST(0, COALESCE(used_count, 0) - 1)
  WHERE id = p_coupon_id;
END;
$$;

CREATE OR REPLACE FUNCTION public.reserve_product_stock(items_payload JSONB)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_catalog
AS $$
DECLARE
  elem JSONB;
  pid UUID;
  qty INTEGER;
  updated_id UUID;
BEGIN
  FOR elem IN SELECT * FROM jsonb_array_elements(COALESCE(items_payload, '[]'::jsonb)) LOOP
    pid := (elem->>'id')::UUID;
    qty := GREATEST(0, (elem->>'quantity')::INTEGER);
    IF qty <= 0 THEN CONTINUE; END IF;

    UPDATE public.products
    SET stock_quantity = COALESCE(stock_quantity, 0) - qty,
        updated_at = NOW()
    WHERE id = pid
      AND is_active = true
      AND COALESCE(stock_quantity, 0) >= qty
    RETURNING id INTO updated_id;

    IF updated_id IS NULL THEN
      RAISE EXCEPTION 'Insufficient stock for product %', pid;
    END IF;
  END LOOP;
  RETURN TRUE;
EXCEPTION
  WHEN OTHERS THEN
    RETURN FALSE;
END;
$$;

CREATE OR REPLACE FUNCTION public.release_product_stock(items_payload JSONB)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_catalog
AS $$
DECLARE
  elem JSONB;
  pid UUID;
  qty INTEGER;
BEGIN
  FOR elem IN SELECT * FROM jsonb_array_elements(COALESCE(items_payload, '[]'::jsonb)) LOOP
    pid := (elem->>'id')::UUID;
    qty := GREATEST(0, (elem->>'quantity')::INTEGER);
    IF qty <= 0 THEN CONTINUE; END IF;

    UPDATE public.products
    SET stock_quantity = COALESCE(stock_quantity, 0) + qty,
        updated_at = NOW()
    WHERE id = pid;
  END LOOP;
END;
$$;

CREATE OR REPLACE FUNCTION public.increment_invoice_counter()
RETURNS INTEGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_catalog
AS $$
DECLARE
  next_val INTEGER;
BEGIN
  INSERT INTO public.store_settings (key, value, description)
  VALUES ('order_counter', '{"last_number": 1}'::jsonb, 'Sequential order counter')
  ON CONFLICT (key) DO UPDATE
  SET value = jsonb_set(
    COALESCE(public.store_settings.value, '{"last_number": 0}'::jsonb),
    '{last_number}',
    to_jsonb(COALESCE((public.store_settings.value->>'last_number')::INTEGER, 0) + 1)
  ),
  updated_at = NOW()
  RETURNING (value->>'last_number')::INTEGER INTO next_val;

  RETURN next_val;
END;
$$;

REVOKE ALL ON FUNCTION public.increment_coupon_usage(UUID) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.increment_coupon_usage(UUID) TO service_role;

REVOKE ALL ON FUNCTION public.increment_invoice_counter() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.increment_invoice_counter() TO service_role;

REVOKE ALL ON FUNCTION public.claim_coupon_usage(UUID) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.claim_coupon_usage(UUID) TO service_role;

REVOKE ALL ON FUNCTION public.release_coupon_usage(UUID) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.release_coupon_usage(UUID) TO service_role;

REVOKE ALL ON FUNCTION public.reserve_product_stock(JSONB) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.reserve_product_stock(JSONB) TO service_role;

REVOKE ALL ON FUNCTION public.release_product_stock(JSONB) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.release_product_stock(JSONB) TO service_role;

-- ----------------------------------------------------------------------------
-- 6. STRICT ROW LEVEL SECURITY (RLS) POLICIES ON ALL TABLES
-- ----------------------------------------------------------------------------
DO $$
DECLARE
  tbl TEXT;
BEGIN
  FOREACH tbl IN ARRAY ARRAY[
    'admin_users', 'categories', 'products', 'coupons', 'orders', 'shipping_rates',
    'store_settings', 'global_settings', 'email_templates', 'articles', 'subscribers',
    'reviews', 'affiliates', 'checkout_sessions', 'returns', 'contact_messages',
    'email_broadcasts', 'email_logs', 'unsubscribed_emails', 'analytics_events',
    'product_videos', 'scratch_tickets'
  ]
  LOOP
    EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY;', tbl);
    EXECUTE format('REVOKE ALL ON TABLE public.%I FROM anon, authenticated;', tbl);
  END LOOP;
END $$;

-- Strictly allow public SELECT only on safe storefront tables
GRANT SELECT ON TABLE public.products TO anon, authenticated;
GRANT SELECT ON TABLE public.categories TO anon, authenticated;
GRANT SELECT ON TABLE public.articles TO anon, authenticated;
GRANT SELECT ON TABLE public.product_videos TO anon, authenticated;
GRANT SELECT ON TABLE public.reviews TO anon, authenticated;
GRANT SELECT ON TABLE public.shipping_rates TO anon, authenticated;

-- Drop any legacy permissive policies
DO $$
DECLARE
  pol RECORD;
BEGIN
  FOR pol IN
    SELECT schemaname, tablename, policyname
    FROM pg_policies
    WHERE schemaname = 'public'
  LOOP
    EXECUTE format('DROP POLICY IF EXISTS %I ON %I.%I;', pol.policyname, pol.schemaname, pol.tablename);
  END LOOP;
END $$;

CREATE POLICY "Public read active products"
  ON public.products FOR SELECT
  TO anon, authenticated
  USING (is_active = true);

CREATE POLICY "Public read active categories"
  ON public.categories FOR SELECT
  TO anon, authenticated
  USING (is_active = true);

CREATE POLICY "Public read published articles"
  ON public.articles FOR SELECT
  TO anon, authenticated
  USING (is_published = true);

CREATE POLICY "Public read active videos"
  ON public.product_videos FOR SELECT
  TO anon, authenticated
  USING (is_active = true);

CREATE POLICY "Public read approved reviews"
  ON public.reviews FOR SELECT
  TO anon, authenticated
  USING (status = 'approved');

CREATE POLICY "Public read shipping rates"
  ON public.shipping_rates FOR SELECT
  TO anon, authenticated
  USING (true);

-- Full service_role access across all 22 tables
DO $$
DECLARE
  tbl TEXT;
BEGIN
  FOREACH tbl IN ARRAY ARRAY[
    'admin_users', 'categories', 'products', 'coupons', 'orders', 'shipping_rates',
    'store_settings', 'global_settings', 'email_templates', 'articles', 'subscribers',
    'reviews', 'affiliates', 'checkout_sessions', 'returns', 'contact_messages',
    'email_broadcasts', 'email_logs', 'unsubscribed_emails', 'analytics_events',
    'product_videos', 'scratch_tickets'
  ]
  LOOP
    EXECUTE format(
      'CREATE POLICY "Service role full access on %1$I" ON public.%1$I FOR ALL TO service_role USING ((select auth.role()) = ''service_role'') WITH CHECK ((select auth.role()) = ''service_role'');',
      tbl
    );
  END LOOP;
END $$;

-- ----------------------------------------------------------------------------
-- 7. STORAGE BUCKETS & STRICT POLICIES (Read public, Write service_role only)
-- ----------------------------------------------------------------------------
INSERT INTO storage.buckets (id, name, public) VALUES ('products', 'products', true)
  ON CONFLICT (id) DO UPDATE SET public = true;
INSERT INTO storage.buckets (id, name, public) VALUES ('marketing', 'marketing', true)
  ON CONFLICT (id) DO UPDATE SET public = true;
INSERT INTO storage.buckets (id, name, public) VALUES ('media', 'media', true)
  ON CONFLICT (id) DO UPDATE SET public = true;
INSERT INTO storage.buckets (id, name, public) VALUES ('review-images', 'review-images', true)
  ON CONFLICT (id) DO UPDATE SET public = true;

DROP POLICY IF EXISTS "Public read storage assets" ON storage.objects;
DROP POLICY IF EXISTS "Public Read Access" ON storage.objects;
DROP POLICY IF EXISTS "Public Upload Review Images" ON storage.objects;
DROP POLICY IF EXISTS "Service Role Full Storage" ON storage.objects;
DROP POLICY IF EXISTS "Public read WeVino storage assets" ON storage.objects;
DROP POLICY IF EXISTS "Service role manage WeVino storage assets" ON storage.objects;

CREATE POLICY "Public read WeVino storage assets"
  ON storage.objects FOR SELECT
  TO public
  USING (bucket_id IN ('products', 'marketing', 'media', 'review-images'));

CREATE POLICY "Service role manage WeVino storage assets"
  ON storage.objects FOR ALL
  TO service_role
  USING ((select auth.role()) = 'service_role')
  WITH CHECK ((select auth.role()) = 'service_role');

-- ----------------------------------------------------------------------------
-- 8. INITIAL NON-DESTRUCTIVE WEVINO DEFAULTS (ON CONFLICT DO NOTHING)
-- ----------------------------------------------------------------------------

INSERT INTO public.global_settings (id, maintenance_mode, exchange_rates)
VALUES (1, false, '{"EUR": 1}'::jsonb)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.admin_users (email, full_name, role, is_active)
VALUES ('jdeweghe@wevino.be', 'Jurgen De Weghe', 'super_admin', true)
ON CONFLICT (email) DO NOTHING;

INSERT INTO public.store_settings (key, value, description) VALUES (
  'wevino_business_config',
  '{
    "siteUrl": "https://www.wevino.be",
    "brandName": "WEVINO",
    "founderName": "Jurgen De Weghe",
    "foundedYear": "2007",
    "contactEmail": "jdeweghe@wevino.be",
    "notificationEmail": "jdeweghe@wevino.be",
    "fromEmail": "noreply@wevino.be",
    "fromName": "WeVino",
    "replyToEmail": "jdeweghe@wevino.be",
    "phone": "+32 475 39 87 55",
    "whatsappNumber": "32475398755",
    "instagramUrl": "https://www.instagram.com/wevino.be",
    "street": "",
    "postalCode": "1770",
    "city": "Liedekerke",
    "country": "Belgium",
    "countryCode": "BE",
    "bceNumber": "",
    "sepaIban": "",
    "sepaBic": "",
    "sepaBeneficiary": "WeVino / Jurgen De Weghe",
    "vatRatePercent": 21
  }'::jsonb,
  'Canonical WeVino business, contact, legal & SEPA identity (editable from /admin/settings)'
) ON CONFLICT (key) DO NOTHING;

INSERT INTO public.store_settings (key, value, description)
VALUES ('notification_email', '"jdeweghe@wevino.be"'::jsonb, 'Primary admin notification email')
ON CONFLICT (key) DO NOTHING;

INSERT INTO public.store_settings (key, value, description) VALUES (
  'shipping_config',
  '{
    "packaging_cost_ron": 0,
    "free_shipping_ro_ron": 200,
    "free_shipping_intl_eur": 250,
    "free_shipping_enabled": true,
    "free_shipping_threshold_eur": 250,
    "shipping_rates_eur": {
      "BE": 12,
      "NL": 18,
      "LU": 18,
      "DE": 18,
      "FR": 25
    },
    "announcement_show_free_shipping": true,
    "announcement_custom_text": {
      "fr": "",
      "nl": "",
      "en": "",
      "de": ""
    }
  }'::jsonb,
  'WeVino DPD shipping tariffs, free shipping threshold & announcement bar'
) ON CONFLICT (key) DO NOTHING;

INSERT INTO public.store_settings (key, value, description) VALUES (
  'checkout_controls',
  '{
    "enable_home_delivery": true,
    "enable_locker": false,
    "enable_cod": true,
    "enable_card": true,
    "enable_ro_sameday": false,
    "enable_ro_sameday_locker": false,
    "enable_ro_fan": false,
    "enable_ro_fanbox": false,
    "enable_ro_cargus": false,
    "disabled_intl_countries": []
  }'::jsonb,
  'Storefront checkout delivery and payment toggles'
) ON CONFLICT (key) DO NOTHING;

INSERT INTO public.store_settings (key, value, description)
VALUES ('order_prefix', '"WV"'::jsonb, 'Order & invoice prefix')
ON CONFLICT (key) DO NOTHING;

INSERT INTO public.store_settings (key, value, description)
VALUES ('order_counter', '{"last_number": 0}'::jsonb, 'Order sequence counter')
ON CONFLICT (key) DO NOTHING;

INSERT INTO public.store_settings (key, value, description)
VALUES ('cookie_consent_enabled', '"true"'::jsonb, 'GDPR cookie consent banner state')
ON CONFLICT (key) DO NOTHING;

INSERT INTO public.store_settings (key, value, description) VALUES (
  'popup_config',
  '{"enabled": false, "coupon_code": "", "pdf_url": "/api/wine-list", "pdf_name": "WeVino Carte des Vins.pdf", "delay_seconds": 15}'::jsonb,
  'Storefront modal / wine list popup configuration'
) ON CONFLICT (key) DO NOTHING;

INSERT INTO public.categories (slug, name, display_order, is_active) VALUES
  ('rouge', '{"fr": "Vins Rouges", "nl": "Rode Wijnen", "en": "Red Wines", "de": "Rotweine"}'::jsonb, 1, true),
  ('blanc', '{"fr": "Vins Blancs", "nl": "Witte Wijnen", "en": "White Wines", "de": "Weißweine"}'::jsonb, 2, true),
  ('bulles', '{"fr": "Champagnes & Bulles", "nl": "Champagne & Mousserend", "en": "Champagne & Sparkling", "de": "Champagner & Schaumwein"}'::jsonb, 3, true),
  ('liquoreux', '{"fr": "Vins Liquoreux & Sauternes", "nl": "Zoete & Edelzoete Wijnen", "en": "Sweet & Sauternes", "de": "Süßweine & Sauternes"}'::jsonb, 4, true)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.shipping_rates (country_code, shipping_type, max_weight, price_ron, price_eur, idx) VALUES
  ('BE', 'hd', 20, 60.00, 12.00, 1),
  ('NL', 'hd', 20, 90.00, 18.00, 2),
  ('LU', 'hd', 20, 90.00, 18.00, 3),
  ('DE', 'hd', 20, 90.00, 18.00, 4),
  ('FR', 'hd', 20, 125.00, 25.00, 5)
ON CONFLICT (country_code, shipping_type, max_weight) DO NOTHING;

INSERT INTO public.email_templates (
  id, name,
  subject_fr, subject_nl, subject_en, subject_de,
  heading_fr, heading_nl, heading_en, heading_de,
  body_fr, body_nl, body_en, body_de,
  cta_fr, cta_nl, cta_en, cta_de
) VALUES
  ('welcome-discount', 'Welcome email (WeVino)',
    'Bienvenue chez WeVino !', 'Welkom bij WeVino!', 'Welcome to WeVino!', 'Willkommen bei WeVino!',
    'Bienvenue chez WeVino !', 'Welkom bij WeVino!', 'Welcome to WeVino!', 'Willkommen bei WeVino!',
    'Merci pour votre inscription à la cave WeVino de Liedekerke. Découvrez notre carte des vins complète et nos dernières sélections.',
    'Bedankt voor uw inschrijving bij de WeVino-kelder in Liedekerke. Ontdek onze volledige wijnkaart en onze nieuwste selecties.',
    'Thank you for subscribing to the WeVino cellar in Liedekerke. Browse our complete wine list and our latest selections.',
    'Vielen Dank für Ihre Anmeldung beim WeVino-Keller in Liedekerke. Entdecken Sie unsere komplette Weinkarte und unsere neuesten Selektionen.',
    'Découvrir la cave', 'Ontdek de kelder', 'Explore the cellar', 'Den Keller entdecken'),

  ('order-confirmation', 'Order confirmation (WeVino)',
    'Votre commande WeVino n° {{id}} est confirmée', 'Uw WeVino-bestelling nr. {{id}} is bevestigd', 'Your WeVino order #{{id}} is confirmed', 'Ihre WeVino-Bestellung Nr. {{id}} ist bestätigt',
    'Bonjour, {{name}} !', 'Hallo, {{name}}!', 'Hello, {{name}}!', 'Guten Tag, {{name}}!',
    'Merci d''avoir choisi WeVino ! Nous préparons avec soin votre sélection de vins depuis notre cave de Liedekerke.',
    'Bedankt voor uw keuze voor WeVino! Wij stellen uw wijnselectie uit onze kelder in Liedekerke zorgvuldig samen.',
    'Thank you for choosing WeVino! We are carefully preparing your wine selection from our Liedekerke cellar.',
    'Vielen Dank, dass Sie sich für WeVino entschieden haben! Wir stellen Ihre Weinauswahl aus unserem Keller in Liedekerke sorgfältig zusammen.',
    'SUIVRE MA COMMANDE', 'MIJN BESTELLING VOLGEN', 'TRACK MY ORDER', 'BESTELLUNG VERFOLGEN'),

  ('awb-tracking', 'Shipping notification (DPD)',
    'Votre commande WeVino n° {{id}} a été expédiée !', 'Uw WeVino-bestelling nr. {{id}} is verzonden!', 'Your WeVino order #{{id}} has shipped!', 'Ihre WeVino-Bestellung Nr. {{id}} wurde versandt!',
    'Votre commande est en route !', 'Uw bestelling is onderweg!', 'Your order is on its way!', 'Ihre Bestellung ist unterwegs!',
    'Bonne nouvelle ! Votre sélection WeVino a été confiée à notre transporteur et quitte notre cave de Liedekerke.',
    'Goed nieuws! Uw WeVino-selectie is aan onze vervoerder overhandigd en verlaat onze kelder in Liedekerke.',
    'Great news! Your WeVino wine selection has been handed over to our carrier and is leaving our Liedekerke cellar.',
    'Gute Nachrichten! Ihre WeVino-Weinauswahl wurde an unseren Versanddienstleister übergeben und verlässt unseren Keller in Liedekerke.',
    'SUIVRE MON COLIS', 'MIJN PAKKET VOLGEN', 'TRACK MY PARCEL', 'SENDUNG VERFOLGEN'),

  ('review-request', 'Review request',
    'Comment avez-vous apprécié vos vins WeVino ?', 'Hoe heeft u van uw WeVino-wijnen genoten?', 'How did you enjoy your WeVino wines?', 'Wie haben Ihnen Ihre WeVino-Weine geschmeckt?',
    'Votre avis compte', 'Uw mening telt', 'Your opinion matters', 'Ihre Meinung zählt',
    'Nous serions ravis de connaître vos impressions sur notre sélection de vins. Votre avis aide d''autres amateurs à découvrir de belles cuvées et ne prend que quelques secondes.',
    'Wij horen graag wat u van onze wijnselectie vond. Uw mening helpt andere liefhebbers mooie cuvées te ontdekken en kost slechts enkele seconden.',
    'We would love to hear what you thought of our wine selection. Your tasting notes help fellow wine lovers discover great cuvées and only take a few seconds.',
    'Wir würden uns freuen zu erfahren, wie Ihnen unsere Weinauswahl gefallen hat. Ihre Bewertung hilft anderen Weinliebhabern, großartige Cuvées zu entdecken, und dauert nur wenige Sekunden.',
    'Déçu|Exceptionnel !', 'Teleurgesteld|Uitzonderlijk!', 'Disappointed|Exceptional!', 'Enttäuscht|Außergewöhnlich!'),

  ('review-discount', 'Review thank-you & discount',
    'Merci pour votre avis !', 'Bedankt voor uw beoordeling!', 'Thank you for your review!', 'Vielen Dank für Ihre Bewertung!',
    'Merci pour votre avis !', 'Bedankt voor uw beoordeling!', 'Thank you for your review!', 'Vielen Dank für Ihre Bewertung!',
    'En guise de remerciement, voici votre code de remise pour votre prochaine commande.',
    'Als dank vindt u hieronder uw kortingscode voor uw volgende bestelling.',
    'As a token of our appreciation, here is your discount code for your next order.',
    'Als Dankeschön erhalten Sie hier Ihren Rabattcode für Ihre nächste Bestellung.',
    'Découvrir la cave', 'Ontdek de kelder', 'Explore the cellar', 'Den Keller entdecken'),

  ('return-confirmation', 'Return request received',
    'Nous avons bien reçu votre demande de retour pour la commande {{id}}', 'Wij hebben uw retouraanvraag voor bestelling {{id}} ontvangen', 'We received your return request for order {{id}}', 'Wir haben Ihre Rücksendeanfrage für Bestellung {{id}} erhalten',
    'Demande de retour enregistrée', 'Retouraanvraag geregistreerd', 'Return request registered', 'Rücksendeanfrage registriert',
    'Nous avons bien enregistré votre demande de retour. Notre équipe l''examine actuellement et vous contactera très prochainement avec les instructions d''expédition.',
    'Wij hebben uw retouraanvraag goed ontvangen. Ons team bekijkt ze momenteel en neemt zeer binnenkort contact met u op met de verzendinstructies.',
    'We have successfully registered your return request. Our team is reviewing it and will contact you shortly with the shipping instructions.',
    'Wir haben Ihre Rücksendeanfrage erfolgreich erfasst. Unser Team prüft sie derzeit und meldet sich in Kürze mit den Versandanweisungen bei Ihnen.',
    'Voir les conditions de retour', 'Retourvoorwaarden bekijken', 'View return policy', 'Rückgabebedingungen ansehen'),

  ('abandoned_1h', 'Abandoned cart (1 hour)',
    'Vos bouteilles vous attendent chez WeVino', 'Uw flessen wachten op u bij WeVino', 'Your bottles are waiting at WeVino', 'Ihre Flaschen warten bei WeVino auf Sie',
    'Votre sélection vous attend', 'Uw selectie wacht op u', 'Your selection is waiting', 'Ihre Auswahl wartet auf Sie',
    'Bonjour {{name}}, votre panier WeVino est prêt. Finalisez votre commande avant la fin de l''allocation.',
    'Hallo {{name}}, uw WeVino-winkelmand staat klaar. Rond uw bestelling af voordat de toewijzing op is.',
    'Hello {{name}}, your WeVino cart is ready. Complete your order before the allocation runs out.',
    'Guten Tag {{name}}, Ihr WeVino-Warenkorb ist bereit. Schließen Sie Ihre Bestellung ab, bevor das Kontingent erschöpft ist.',
    'Finaliser ma commande', 'Bestelling afronden', 'Complete my order', 'Bestellung abschließen'),

  ('abandoned_24h', 'Abandoned cart (24 hours)',
    'Votre sélection WeVino est toujours réservée', 'Uw WeVino-selectie is nog steeds gereserveerd', 'Your WeVino selection is still reserved', 'Ihre WeVino-Auswahl ist weiterhin reserviert',
    'Toujours disponible', 'Nog steeds beschikbaar', 'Still available', 'Weiterhin verfügbar',
    'Bonjour {{name}}, les bouteilles que vous avez choisies sont encore disponibles dans notre cave.',
    'Hallo {{name}}, de flessen die u koos zijn nog beschikbaar in onze kelder.',
    'Hello {{name}}, the bottles you selected are still available in our cellar.',
    'Guten Tag {{name}}, die von Ihnen ausgewählten Flaschen sind in unserem Keller weiterhin verfügbar.',
    'Revenir au panier', 'Terug naar winkelmand', 'Return to my cart', 'Zurück zum Warenkorb'),

  ('abandoned_72h', 'Abandoned cart (72 hours)',
    'Dernier rappel pour votre sélection WeVino', 'Laatste herinnering voor uw WeVino-selectie', 'Last reminder for your WeVino selection', 'Letzte Erinnerung an Ihre WeVino-Auswahl',
    'Dernier rappel', 'Laatste herinnering', 'Last reminder', 'Letzte Erinnerung',
    'Bonjour {{name}}, réservez dès aujourd''hui votre sélection de cave avant qu''elle ne soit épuisée.',
    'Hallo {{name}}, reserveer uw kelderselectie vandaag nog voordat ze uitverkocht is.',
    'Hello {{name}}, secure your cellar selection today before it sells out.',
    'Guten Tag {{name}}, sichern Sie sich noch heute Ihre Kellerauswahl, bevor sie ausverkauft ist.',
    'Finaliser ma commande', 'Bestelling afronden', 'Complete my order', 'Bestellung abschließen')
ON CONFLICT (id) DO NOTHING;
