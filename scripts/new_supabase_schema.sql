-- ==============================================================================
-- FULL SCHEMA + RLS + SEED FOR NEW SUPABASE PROJECT (vnxxqqifczmkxoojtnqy)
-- Primera Top - Complete Database Setup
-- ==============================================================================

-- 1. ADMIN USERS
CREATE TABLE IF NOT EXISTS public.admin_users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT NOT NULL UNIQUE,
  full_name TEXT,
  role TEXT NOT NULL DEFAULT 'admin',
  is_active BOOLEAN DEFAULT true,
  last_login TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_admin_users_email ON public.admin_users(email);
CREATE INDEX IF NOT EXISTS idx_admin_users_active ON public.admin_users(is_active);
ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Service role full access" ON public.admin_users;
CREATE POLICY "Service role full access" ON public.admin_users FOR ALL USING (auth.role() = 'service_role');

-- 2. CATEGORIES
CREATE TABLE IF NOT EXISTS public.categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  description TEXT,
  image_url TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public read categories" ON public.categories;
CREATE POLICY "Public read categories" ON public.categories FOR SELECT USING (true);
DROP POLICY IF EXISTS "Service role full access categories" ON public.categories;
CREATE POLICY "Service role full access categories" ON public.categories FOR ALL USING (auth.role() = 'service_role');

-- 3. PRODUCTS
CREATE TABLE IF NOT EXISTS public.products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT UNIQUE NOT NULL,
  name JSONB,
  description JSONB,
  price JSONB,
  original_price JSONB,
  price_numeric NUMERIC,
  original_price_numeric NUMERIC,
  main_image TEXT,
  images JSONB DEFAULT '[]'::jsonb,
  badge TEXT,
  stock_quantity INTEGER DEFAULT 0,
  is_active BOOLEAN DEFAULT true,
  metadata JSONB DEFAULT '{}'::jsonb,
  meta_title TEXT,
  meta_description TEXT,
  long_description JSONB,
  brand TEXT DEFAULT 'Aceites Peset',
  sku TEXT,
  gtin TEXT,
  canonical_url TEXT,
  advantages JSONB,
  usage_signs JSONB,
  specs_summary JSONB,
  weight NUMERIC DEFAULT 0.25,
  length_mm INTEGER DEFAULT 50,
  width_mm INTEGER DEFAULT 50,
  height_mm INTEGER DEFAULT 200,
  variants JSONB,
  bundlevariants JSONB,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_products_slug ON public.products(slug);
CREATE INDEX IF NOT EXISTS idx_products_active ON public.products(is_active);
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public read active products" ON public.products;
CREATE POLICY "Public read active products" ON public.products FOR SELECT USING (true);
DROP POLICY IF EXISTS "Service role full access products" ON public.products;
CREATE POLICY "Service role full access products" ON public.products FOR ALL USING (auth.role() = 'service_role');

-- 4. COUPONS
CREATE TABLE IF NOT EXISTS public.coupons (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT UNIQUE NOT NULL,
  description TEXT,
  type TEXT NOT NULL DEFAULT 'percentage',
  value NUMERIC NOT NULL DEFAULT 0,
  min_purchase NUMERIC DEFAULT 0,
  max_discount NUMERIC,
  starts_at TIMESTAMPTZ,
  expires_at TIMESTAMPTZ,
  usage_limit INTEGER,
  used_count INTEGER DEFAULT 0,
  is_active BOOLEAN DEFAULT true,
  is_stackable BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_coupons_code ON public.coupons(code);
ALTER TABLE public.coupons ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public read active coupons" ON public.coupons;
CREATE POLICY "Public read active coupons" ON public.coupons FOR SELECT USING (is_active = true);
DROP POLICY IF EXISTS "Service role full access coupons" ON public.coupons;
CREATE POLICY "Service role full access coupons" ON public.coupons FOR ALL USING (auth.role() = 'service_role');

-- 5. ORDERS
CREATE TABLE IF NOT EXISTS public.orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID,
  guest_id TEXT,
  tracking_token TEXT,
  subtotal NUMERIC DEFAULT 0,
  discount_total NUMERIC DEFAULT 0,
  total_amount NUMERIC DEFAULT 0,
  currency TEXT DEFAULT 'RON',
  coupon_id UUID,
  status TEXT DEFAULT 'pending',
  payment_method TEXT,
  payment_intent_id TEXT UNIQUE,
  shipping_type TEXT,
  carrier_id TEXT,
  branch_id TEXT,
  branch_name TEXT,
  carrier_metadata JSONB,
  customer_firstname TEXT,
  customer_lastname TEXT,
  customer_email TEXT,
  customer_phone TEXT,
  addr_line1 TEXT,
  addr_line2 TEXT,
  addr_city TEXT,
  addr_zip TEXT,
  addr_country TEXT DEFAULT 'RO',
  receipt_url TEXT,
  email_sent_at TIMESTAMPTZ,
  items JSONB DEFAULT '[]'::jsonb,
  tracking_number TEXT,
  shipping_amount NUMERIC DEFAULT 0,
  priority_processing BOOLEAN DEFAULT false,
  gift_packaging BOOLEAN DEFAULT false,
  gift_message TEXT,
  tracking_metadata JSONB,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_orders_payment_intent ON public.orders(payment_intent_id);
CREATE INDEX IF NOT EXISTS idx_orders_email ON public.orders(customer_email);
CREATE INDEX IF NOT EXISTS idx_orders_created_at ON public.orders(created_at DESC);
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Service role full access orders" ON public.orders;
CREATE POLICY "Service role full access orders" ON public.orders FOR ALL USING (auth.role() = 'service_role');

-- 6. SHIPPING RATES
CREATE TABLE IF NOT EXISTS public.shipping_rates (
  id SERIAL PRIMARY KEY,
  country_code VARCHAR(10) NOT NULL,
  shipping_type VARCHAR(10) NOT NULL,
  max_weight NUMERIC NOT NULL,
  price_ron NUMERIC NOT NULL,
  price_eur NUMERIC NOT NULL,
  price_usd NUMERIC DEFAULT 0,
  price_gbp NUMERIC DEFAULT 0,
  price_huf NUMERIC DEFAULT 0,
  price_bgn NUMERIC DEFAULT 0,
  idx INTEGER DEFAULT 0,
  UNIQUE (country_code, shipping_type, max_weight)
);
ALTER TABLE public.shipping_rates ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public read shipping_rates" ON public.shipping_rates;
CREATE POLICY "Public read shipping_rates" ON public.shipping_rates FOR SELECT USING (true);
DROP POLICY IF EXISTS "Service role full access shipping_rates" ON public.shipping_rates;
CREATE POLICY "Service role full access shipping_rates" ON public.shipping_rates FOR ALL USING (auth.role() = 'service_role');

-- 7. STORE SETTINGS
CREATE TABLE IF NOT EXISTS public.store_settings (
  key TEXT PRIMARY KEY,
  value JSONB NOT NULL,
  description TEXT,
  updated_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now())
);
ALTER TABLE public.store_settings ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Enable read access for all users" ON public.store_settings;
CREATE POLICY "Enable read access for all users" ON public.store_settings FOR SELECT USING (true);
DROP POLICY IF EXISTS "Enable all access for authenticated users only" ON public.store_settings;
CREATE POLICY "Enable all access for authenticated users only" ON public.store_settings FOR ALL USING (auth.role() = 'authenticated' OR auth.role() = 'service_role');

INSERT INTO public.store_settings (key, value, description)
VALUES
  ('notification_email', '"office@primeratop.ro"'::jsonb, 'Email-ul la care se trimit notificarile pentru retururi si formularul de contact.'),
  ('order_prefix', '"PRIMERA"'::jsonb, 'Prefixul comenzilor'),
  ('order_counter', '{"last_number": 44}'::jsonb, 'Ultimul numar de ordine folosit'),
  ('shipping_config', '{"packaging_cost_ron": 0, "free_shipping_ro_ron": 200, "free_shipping_intl_eur": 200}'::jsonb, 'Configurare livrare')
ON CONFLICT (key) DO NOTHING;

-- 8. GLOBAL SETTINGS
CREATE TABLE IF NOT EXISTS public.global_settings (
  id INTEGER PRIMARY KEY DEFAULT 1,
  maintenance_mode BOOLEAN DEFAULT false,
  maintenance_end_date TIMESTAMPTZ,
  maintenance_password TEXT,
  exchange_rates JSONB,
  updated_at TIMESTAMPTZ DEFAULT now()
);
ALTER TABLE public.global_settings ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public read global_settings" ON public.global_settings;
CREATE POLICY "Public read global_settings" ON public.global_settings FOR SELECT USING (true);
DROP POLICY IF EXISTS "Service role full access global_settings" ON public.global_settings;
CREATE POLICY "Service role full access global_settings" ON public.global_settings FOR ALL USING (auth.role() = 'service_role');

INSERT INTO public.global_settings (id, maintenance_mode) VALUES (1, false) ON CONFLICT (id) DO NOTHING;

-- 9. EMAIL TEMPLATES
CREATE TABLE IF NOT EXISTS public.email_templates (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  subject_ro TEXT,
  subject_en TEXT,
  heading_ro TEXT,
  heading_en TEXT,
  body_ro TEXT,
  body_en TEXT,
  cta_ro TEXT,
  cta_en TEXT,
  updated_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now())
);
ALTER TABLE public.email_templates ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Service role full access email_templates" ON public.email_templates;
CREATE POLICY "Service role full access email_templates" ON public.email_templates FOR ALL USING (auth.role() = 'service_role');

INSERT INTO public.email_templates (id, name, subject_ro, subject_en, heading_ro, heading_en, body_ro, body_en, cta_ro, cta_en) VALUES
('welcome-discount', 'Email Bun Venit (Reducere)', 'Bine ai venit la Primera Top! Iată cadoul tău 🎁', 'Welcome to Primera Top! Here is your gift 🎁', 'BINE AI VENIT ÎN FAMILIA PRIMERA', 'WELCOME TO THE PRIMERA FAMILY', 'Îți mulțumim că te-ai alăturat comunității noastre. Așa cum am promis, ai un cod de reducere exclusiv pentru prima ta comandă de ulei de măsline premium.', 'Thank you for joining our community. As promised, here is your exclusive discount code for your first premium olive oil order.', 'Folosește Reducerea Acum', 'Use Your Discount Now'),
('order-confirmation', 'Confirmare Comandă (Chitanță)', 'Am primit comanda ta Primera Top! 🏆', 'We received your Primera Top order! 🏆', 'COMANDĂ CONFIRMATĂ', 'ORDER CONFIRMED', 'Echipa noastră pregătește produsele tale. Vei primi un nou email cu numărul de AWB de îndată ce coletul este predat curierului.', 'Our team is preparing your products. You will receive a new email with the tracking number as soon as the package is handed over to the courier.', 'Vezi Stadiul Comenzii', 'View Order Status'),
('awb-tracking', 'Comanda a fost expediată (AWB)', 'Comanda ta Primera Top este pe drum! 🚚', 'Your Primera Top order is on its way! 🚚', 'COLET EXPEDIAT', 'PACKAGE SHIPPED', 'Comanda ta a fost predată curierului. Urmărește traseul pachetului tău folosind butonul de mai jos.', 'Your order has been handed to the courier. Track your package using the button below.', 'Urmărește Coletul', 'Track Package'),
('review-request', 'Cerere Recenzie Produs', 'Cum ți se par produsele Primera Top? Oferă o recenzie! ⭐', 'How do you like the Primera Top products? Leave a review! ⭐', 'PĂREREA TA CONTEAZĂ', 'YOUR OPINION MATTERS', 'Sperăm că te bucuri de produsele noastre! Experiența ta îi poate ajuta și pe ceilalți să facă alegerea corectă. Lasă-ne o scurtă recenzie și poți primi o reducere la următoarea comandă.', 'We hope you are enjoying our products! Your experience can help others make the right choice. Leave a short review and you might get a discount on your next order.', 'Lasă o Recenzie', 'Leave a Review'),
('abandoned_1h', 'Coș Abandonat (1 Oră)', 'Ai uitat ceva în coș la Primera Top! 🛒', 'You left something in your cart at Primera Top! 🛒', 'COȘUL TĂU TE AȘTEAPTĂ', 'YOUR CART IS WAITING', 'Am observat că nu ai finalizat comanda. Produsele tale premium sunt încă în coș, dar stocul se epuizează rapid.', 'We noticed you didn''t complete your order. Your premium products are still in the cart, but stock is running out fast.', 'Finalizează Comanda', 'Complete Checkout'),
('abandoned_24h', 'Coș Abandonat (24 Ore)', 'Produsele tale Primera Top sunt încă rezervate!', 'Your Primera Top products are still reserved!', 'FINALIZARE COMANDĂ', 'COMPLETE CHECKOUT', 'Ne-am gândit să îți reamintim că ai produse în coș. Alege calitatea premium și finalizează comanda astăzi!', 'We wanted to remind you about the items in your cart. Choose premium quality and complete your order today!', 'Revino la Coș', 'Return to Cart'),
('abandoned_72h', 'Coș Abandonat (72 Ore + Reducere)', 'Ultima șansă! Ai o reducere specială la coșul tău Primera Top 🎉', 'Last chance! Special discount for your Primera Top cart 🎉', 'OFERTĂ SPECIALĂ PENTRU TINE', 'SPECIAL OFFER FOR YOU', 'Pentru că ne dorim să testezi calitatea Primera Top, îți oferim o reducere. Folosește codul de mai jos la finalizarea comenzii:', 'Because we want you to test the Primera Top quality, we are offering you a discount. Use the code below at checkout:', 'Aplică Reducerea', 'Apply Discount')
ON CONFLICT (id) DO NOTHING;

-- 10. ARTICLES (Blog)
CREATE TABLE IF NOT EXISTS public.articles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT UNIQUE NOT NULL,
  title TEXT NOT NULL,
  excerpt TEXT NOT NULL,
  content TEXT NOT NULL,
  category TEXT DEFAULT 'General',
  author TEXT DEFAULT 'Primera Top',
  image TEXT NOT NULL,
  read_time TEXT DEFAULT '5 min',
  is_published BOOLEAN DEFAULT true,
  views_count INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_articles_slug ON public.articles(slug);
CREATE INDEX IF NOT EXISTS idx_articles_is_published ON public.articles(is_published);
CREATE INDEX IF NOT EXISTS idx_articles_created_at ON public.articles(created_at DESC);
ALTER TABLE public.articles ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Oricine poate citi articolele publicate" ON public.articles;
CREATE POLICY "Oricine poate citi articolele publicate" ON public.articles FOR SELECT USING (is_published = true);
DROP POLICY IF EXISTS "Admin full access la articole" ON public.articles;
CREATE POLICY "Admin full access la articole" ON public.articles FOR ALL USING (auth.role() = 'service_role' OR auth.role() = 'authenticated') WITH CHECK (auth.role() = 'service_role' OR auth.role() = 'authenticated');

-- 11. SUBSCRIBERS
CREATE TABLE IF NOT EXISTS public.subscribers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT NOT NULL UNIQUE,
  full_name TEXT,
  locale TEXT NOT NULL DEFAULT 'ro',
  source TEXT DEFAULT 'promo-popup',
  is_active BOOLEAN NOT NULL DEFAULT true,
  subscribed_at TIMESTAMPTZ DEFAULT now(),
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_subscribers_email ON public.subscribers(email);
CREATE INDEX IF NOT EXISTS idx_subscribers_active ON public.subscribers(is_active);
ALTER TABLE public.subscribers ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Service role full access on subscribers" ON public.subscribers;
CREATE POLICY "Service role full access on subscribers" ON public.subscribers FOR ALL USING (auth.role() = 'service_role');

-- 12. REVIEWS
CREATE TABLE IF NOT EXISTS public.reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID REFERENCES public.products(id) ON DELETE SET NULL,
  customer_name TEXT NOT NULL,
  email TEXT,
  rating INTEGER NOT NULL DEFAULT 5,
  title TEXT,
  comment TEXT NOT NULL,
  image_url TEXT,
  images JSONB DEFAULT '[]'::jsonb,
  locale TEXT DEFAULT 'ro',
  item_type TEXT,
  fit TEXT,
  helpful_count INTEGER DEFAULT 0,
  status TEXT DEFAULT 'pending',
  is_verified_buyer BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_reviews_product ON public.reviews(product_id);
CREATE INDEX IF NOT EXISTS idx_reviews_status ON public.reviews(status);
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public read approved reviews" ON public.reviews;
CREATE POLICY "Public read approved reviews" ON public.reviews FOR SELECT USING (status = 'approved');
DROP POLICY IF EXISTS "Public insert reviews" ON public.reviews;
CREATE POLICY "Public insert reviews" ON public.reviews FOR INSERT WITH CHECK (true);
DROP POLICY IF EXISTS "Service role full access reviews" ON public.reviews;
CREATE POLICY "Service role full access reviews" ON public.reviews FOR ALL USING (auth.role() = 'service_role');

-- 13. AFFILIATES
CREATE TABLE IF NOT EXISTS public.affiliates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  code TEXT,
  commission_percent NUMERIC DEFAULT 10,
  total_earnings_ron NUMERIC DEFAULT 0,
  usage_count INTEGER DEFAULT 0,
  status TEXT DEFAULT 'pending',
  social_links JSONB,
  payment_details JSONB,
  requested_at TIMESTAMPTZ DEFAULT now(),
  activated_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);
ALTER TABLE public.affiliates ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Service role full access affiliates" ON public.affiliates;
CREATE POLICY "Service role full access affiliates" ON public.affiliates FOR ALL USING (auth.role() = 'service_role');

-- 14. CHECKOUT SESSIONS (Abandoned carts)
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
  country TEXT DEFAULT 'RO',
  shipping_type TEXT,
  carrier_id TEXT,
  branch_id TEXT,
  branch_name TEXT,
  currency TEXT DEFAULT 'RON',
  items JSONB DEFAULT '[]'::jsonb,
  total_amount NUMERIC DEFAULT 0,
  status TEXT DEFAULT 'initiated',
  recovery_emails_sent JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_checkout_sessions_email ON public.checkout_sessions(email);
CREATE INDEX IF NOT EXISTS idx_checkout_sessions_status ON public.checkout_sessions(status);
ALTER TABLE public.checkout_sessions ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Service role full access checkout_sessions" ON public.checkout_sessions;
CREATE POLICY "Service role full access checkout_sessions" ON public.checkout_sessions FOR ALL USING (auth.role() = 'service_role');

-- 15. RETURNS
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
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);
ALTER TABLE public.returns ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Service role full access returns" ON public.returns;
CREATE POLICY "Service role full access returns" ON public.returns FOR ALL USING (auth.role() = 'service_role');

-- 16. CONTACT MESSAGES
CREATE TABLE IF NOT EXISTS public.contact_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT,
  email TEXT,
  message TEXT,
  status TEXT DEFAULT 'unread',
  created_at TIMESTAMPTZ DEFAULT now()
);
ALTER TABLE public.contact_messages ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Service role full access contact_messages" ON public.contact_messages;
CREATE POLICY "Service role full access contact_messages" ON public.contact_messages FOR ALL USING (auth.role() = 'service_role');

-- 17. EMAIL BROADCASTS
CREATE TABLE IF NOT EXISTS public.email_broadcasts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  subject TEXT NOT NULL,
  status TEXT DEFAULT 'sent',
  sent_to TEXT,
  image_url TEXT,
  sent_at TIMESTAMPTZ DEFAULT now(),
  created_at TIMESTAMPTZ DEFAULT now()
);
ALTER TABLE public.email_broadcasts ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Service role full access email_broadcasts" ON public.email_broadcasts;
CREATE POLICY "Service role full access email_broadcasts" ON public.email_broadcasts FOR ALL USING (auth.role() = 'service_role');

-- 18. EMAIL LOGS
CREATE TABLE IF NOT EXISTS public.email_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  recipient TEXT NOT NULL,
  subject TEXT,
  type TEXT,
  status TEXT,
  error_message TEXT,
  metadata JSONB,
  created_at TIMESTAMPTZ DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_email_logs_created_at ON public.email_logs(created_at DESC);
ALTER TABLE public.email_logs ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Service role full access email_logs" ON public.email_logs;
CREATE POLICY "Service role full access email_logs" ON public.email_logs FOR ALL USING (auth.role() = 'service_role');

-- 19. UNSUBSCRIBED EMAILS
CREATE TABLE IF NOT EXISTS public.unsubscribed_emails (
  email TEXT PRIMARY KEY,
  marketing BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT now()
);
ALTER TABLE public.unsubscribed_emails ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Service role full access unsubscribed_emails" ON public.unsubscribed_emails;
CREATE POLICY "Service role full access unsubscribed_emails" ON public.unsubscribed_emails FOR ALL USING (auth.role() = 'service_role');

-- 20. ANALYTICS EVENTS
CREATE TABLE IF NOT EXISTS public.analytics_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  visitor_id TEXT,
  session_id TEXT,
  event_type TEXT NOT NULL,
  country TEXT DEFAULT 'RO',
  device TEXT DEFAULT 'desktop',
  source TEXT DEFAULT 'direct',
  is_returning BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_analytics_events_created_at ON public.analytics_events(created_at DESC);
ALTER TABLE public.analytics_events ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Service role full access analytics_events" ON public.analytics_events;
CREATE POLICY "Service role full access analytics_events" ON public.analytics_events FOR ALL USING (auth.role() = 'service_role');

-- 21. PRODUCT VIDEOS
CREATE TABLE IF NOT EXISTS public.product_videos (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  video_url TEXT NOT NULL,
  display_order INTEGER DEFAULT 0,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now()
);
ALTER TABLE public.product_videos ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public read active product_videos" ON public.product_videos;
CREATE POLICY "Public read active product_videos" ON public.product_videos FOR SELECT USING (is_active = true);
DROP POLICY IF EXISTS "Service role full access product_videos" ON public.product_videos;
CREATE POLICY "Service role full access product_videos" ON public.product_videos FOR ALL USING (auth.role() = 'service_role');

-- 22. SCRATCH TICKETS
CREATE TABLE IF NOT EXISTS public.scratch_tickets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT,
  email TEXT,
  prize TEXT,
  is_claimed BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT now()
);
ALTER TABLE public.scratch_tickets ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Service role full access scratch_tickets" ON public.scratch_tickets;
CREATE POLICY "Service role full access scratch_tickets" ON public.scratch_tickets FOR ALL USING (auth.role() = 'service_role');

-- 23. RPC FUNCTIONS
CREATE OR REPLACE FUNCTION public.increment_coupon_usage(coupon_id UUID)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  UPDATE public.coupons
  SET used_count = COALESCE(used_count, 0) + 1
  WHERE id = coupon_id;
END;
$$;

CREATE OR REPLACE FUNCTION public.increment_invoice_counter()
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  next_num integer;
BEGIN
  INSERT INTO public.store_settings (key, value, description)
  VALUES ('order_counter', '{"last_number": 45}'::jsonb, 'Order sequence counter')
  ON CONFLICT (key) DO UPDATE
  SET value = jsonb_set(
    COALESCE(public.store_settings.value, '{"last_number": 44}'::jsonb),
    '{last_number}',
    to_jsonb(COALESCE((public.store_settings.value->>'last_number')::integer, 44) + 1)
  ),
  updated_at = now()
  RETURNING (value->>'last_number')::integer INTO next_num;

  RETURN next_num;
END;
$$;
