-- Parent PWA auth & Web Push notifications
-- 1. push_subscriptions table (PostgreSQL RLS enforced)
-- 2. Idempotent system WhatsApp templates for WA-initiated signed login links

CREATE TABLE IF NOT EXISTS push_subscriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  branch_id UUID REFERENCES branches(id) ON DELETE SET NULL,
  endpoint TEXT NOT NULL UNIQUE,
  p256dh TEXT NOT NULL,
  auth TEXT NOT NULL,
  user_agent TEXT,
  device_label VARCHAR(120),
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  last_used_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_push_subscriptions_user_active
  ON push_subscriptions (user_id)
  WHERE is_active = TRUE;

CREATE TRIGGER trg_push_subscriptions_set_updated_at
  BEFORE UPDATE ON push_subscriptions
  FOR EACH ROW
  EXECUTE FUNCTION set_updated_at();

-- Grant runtime privileges to non-superuser app role when present
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'sakura_app') THEN
    GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE push_subscriptions TO sakura_app;
  END IF;
END
$$;

-- Enable and force Row-Level Security (RLS)
ALTER TABLE push_subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE push_subscriptions FORCE ROW LEVEL SECURITY;

CREATE POLICY push_subscriptions_select_policy ON push_subscriptions
  FOR SELECT USING (
    current_setting('app.current_user_role', true) IN ('SYSTEM_AUTH', 'SUPER_ADMIN', 'OWNER')
    OR user_id = NULLIF(current_setting('app.current_user_id', true), '')::uuid
    OR (
      current_setting('app.current_user_role', true) = 'BRANCH_ADMIN'
      AND branch_id = NULLIF(current_setting('app.current_branch_id', true), '')::uuid
    )
  );

CREATE POLICY push_subscriptions_insert_policy ON push_subscriptions
  FOR INSERT WITH CHECK (
    current_setting('app.current_user_role', true) = 'SYSTEM_AUTH'
    OR user_id = NULLIF(current_setting('app.current_user_id', true), '')::uuid
  );

CREATE POLICY push_subscriptions_update_policy ON push_subscriptions
  FOR UPDATE USING (
    current_setting('app.current_user_role', true) = 'SYSTEM_AUTH'
    OR user_id = NULLIF(current_setting('app.current_user_id', true), '')::uuid
  ) WITH CHECK (
    current_setting('app.current_user_role', true) = 'SYSTEM_AUTH'
    OR user_id = NULLIF(current_setting('app.current_user_id', true), '')::uuid
  );

CREATE POLICY push_subscriptions_delete_policy ON push_subscriptions
  FOR DELETE USING (
    current_setting('app.current_user_role', true) = 'SYSTEM_AUTH'
    OR user_id = NULLIF(current_setting('app.current_user_id', true), '')::uuid
  );

-- Seed idempotent system WhatsApp templates for WA-initiated signed login links
INSERT INTO whatsapp_templates (branch_id, code, name, category, language, body, variables, is_system, is_active)
VALUES
  (
    NULL,
    'WA_MAGIC_LOGIN_LINK',
    'Tautan Masuk Portal Orang Tua (ID)',
    'AUTH_OTP',
    'ID',
    E'Halo {{parent_name}},\n\nSilakan ketuk tautan aman berikut untuk masuk ke Portal Orang Tua SAKURA ({{branch_name}}) tanpa perlu kode OTP:\n\n{{magic_url}}\n\nTautan berlaku {{ttl_minutes}} menit dan hanya bisa dipakai 1 kali. Demi keamanan, jangan teruskan pesan ini kepada orang lain.',
    '["parent_name","branch_name","magic_url","ttl_minutes"]'::jsonb,
    TRUE,
    TRUE
  ),
  (
    NULL,
    'WA_MAGIC_LOGIN_LINK_EN',
    'Parent Portal One-Time Sign-In Link (EN)',
    'AUTH_OTP',
    'EN',
    E'Hello {{parent_name}},\n\nTap the secure link below to sign in to the SAKURA Parent Portal ({{branch_name}}) without an OTP code:\n\n{{magic_url}}\n\nThis link expires in {{ttl_minutes}} minutes and can only be used once. For your security, please do not forward this message.',
    '["parent_name","branch_name","magic_url","ttl_minutes"]'::jsonb,
    TRUE,
    TRUE
  )
ON CONFLICT DO NOTHING;
