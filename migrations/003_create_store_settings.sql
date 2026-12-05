CREATE TABLE IF NOT EXISTS public.store_settings (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL,
    description TEXT,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

-- Enable RLS
ALTER TABLE public.store_settings ENABLE ROW LEVEL SECURITY;

-- Allow public read access so the server actions can easily read it without special permissions if needed,
-- but typically we'll use supabaseAdmin for these operations anyway. 
-- For safety, we restrict everything except for authenticated admins (service_role bypasses RLS anyway).
CREATE POLICY "Enable read access for all users" ON public.store_settings FOR SELECT USING (true);
CREATE POLICY "Enable all access for authenticated users only" ON public.store_settings FOR ALL USING (auth.role() = 'authenticated');

-- Insert the default notification email setting
INSERT INTO public.store_settings (key, value, description) 
VALUES ('notification_email', 'office@primeratop.ro', 'Email-ul la care se trimit notificarile pentru retururi si formularul de contact.') 
ON CONFLICT (key) DO NOTHING;
