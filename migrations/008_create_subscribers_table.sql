-- Migration: 008_create_subscribers_table.sql
-- Description: Creates the public.subscribers table for newsletter and lead capture
-- Run this query in your Supabase SQL Editor: https://supabase.com/dashboard/project/aoggbfvbkfnjdvkardhy/sql

CREATE TABLE IF NOT EXISTS public.subscribers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT NOT NULL UNIQUE,
  full_name TEXT,
  locale TEXT NOT NULL DEFAULT 'ro',
  source TEXT DEFAULT 'promo-popup',
  is_active BOOLEAN NOT NULL DEFAULT true,
  subscribed_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Index for fast lookup by email and active status
CREATE INDEX IF NOT EXISTS idx_subscribers_email ON public.subscribers(email);
CREATE INDEX IF NOT EXISTS idx_subscribers_active ON public.subscribers(is_active);
CREATE INDEX IF NOT EXISTS idx_subscribers_subscribed_at ON public.subscribers(subscribed_at DESC);

-- Enable Row Level Security (RLS)
ALTER TABLE public.subscribers ENABLE ROW LEVEL SECURITY;

-- Allow service role (backend / server actions) full access
DROP POLICY IF EXISTS "Service role full access on subscribers" ON public.subscribers;
CREATE POLICY "Service role full access on subscribers" ON public.subscribers
  FOR ALL USING (auth.role() = 'service_role');

-- Verification query
SELECT COUNT(*) as subscribers_count FROM public.subscribers;
