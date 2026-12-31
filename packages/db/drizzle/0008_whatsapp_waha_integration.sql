-- Multi-branch WAHA Core (>= 2026.6.1) WhatsApp integration
-- Sessions, message templates, two-way conversations & messages, and staff notifications
-- All tables enforce PostgreSQL Row-Level Security (RLS).

CREATE TYPE wa_session_status_enum AS ENUM (
  'NOT_CREATED',
  'STOPPED',
  'STARTING',
  'SCAN_QR_CODE',
  'WORKING',
  'FAILED'
);

CREATE TYPE wa_template_category_enum AS ENUM (
  'ONBOARDING',
  'AUTH_OTP',
  'ACADEMIC',
  'BILLING',
  'CUSTOM'
);

CREATE TYPE wa_template_language_enum AS ENUM (
  'ID',
  'EN'
);

CREATE TYPE wa_message_direction_enum AS ENUM (
  'INBOUND',
  'OUTBOUND'
);

CREATE TYPE wa_message_kind_enum AS ENUM (
  'TEXT',
  'TEMPLATE',
  'OTP',
  'MEDIA',
  'SYSTEM'
);

CREATE TYPE wa_delivery_status_enum AS ENUM (
  'QUEUED',
  'SENT',
  'DELIVERED',
  'READ',
  'FAILED',
  'RECEIVED'
);

CREATE TYPE wa_conversation_status_enum AS ENUM (
  'OPEN',
  'RESOLVED',
  'ARCHIVED'
);

-- 1. Branch WhatsApp Sessions (1 active session mapping per branch)
CREATE TABLE whatsapp_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  branch_id UUID NOT NULL REFERENCES branches(id) ON DELETE CASCADE,
  session_name VARCHAR(64) NOT NULL,
  engine VARCHAR(20) NOT NULL DEFAULT 'WEBJS',
  status wa_session_status_enum NOT NULL DEFAULT 'NOT_CREATED',
  connected_phone VARCHAR(30),
  connected_push_name VARCHAR(150),
  webhook_configured BOOLEAN NOT NULL DEFAULT FALSE,
  last_connected_at TIMESTAMPTZ,
  last_disconnected_at TIMESTAMPTZ,
  last_error TEXT,
  created_by_user_id UUID REFERENCES users(id),
  updated_by_user_id UUID REFERENCES users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT uq_whatsapp_sessions_branch UNIQUE (branch_id),
  CONSTRAINT uq_whatsapp_sessions_name UNIQUE (session_name)
);

CREATE INDEX idx_whatsapp_sessions_status ON whatsapp_sessions (status);

CREATE TRIGGER trg_whatsapp_sessions_set_updated_at
  BEFORE UPDATE ON whatsapp_sessions
  FOR EACH ROW
  EXECUTE FUNCTION set_updated_at();

-- 2. Message Templates (global defaults when branch_id IS NULL, or branch overrides)
CREATE TABLE whatsapp_templates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  branch_id UUID REFERENCES branches(id) ON DELETE CASCADE,
  code VARCHAR(64) NOT NULL,
  name VARCHAR(120) NOT NULL,
  category wa_template_category_enum NOT NULL DEFAULT 'CUSTOM',
  language wa_template_language_enum NOT NULL DEFAULT 'ID',
  body TEXT NOT NULL,
  variables JSONB NOT NULL DEFAULT '[]'::jsonb,
  is_system BOOLEAN NOT NULL DEFAULT FALSE,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_by_user_id UUID REFERENCES users(id),
  updated_by_user_id UUID REFERENCES users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX uq_whatsapp_templates_global_code
  ON whatsapp_templates (code)
  WHERE branch_id IS NULL;

CREATE UNIQUE INDEX uq_whatsapp_templates_branch_code
  ON whatsapp_templates (branch_id, code)
  WHERE branch_id IS NOT NULL;

CREATE INDEX idx_whatsapp_templates_branch_cat
  ON whatsapp_templates (branch_id, category, is_active);

CREATE TRIGGER trg_whatsapp_templates_set_updated_at
  BEFORE UPDATE ON whatsapp_templates
  FOR EACH ROW
  EXECUTE FUNCTION set_updated_at();

-- 3. Two-Way Conversations
CREATE TABLE whatsapp_conversations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  branch_id UUID NOT NULL REFERENCES branches(id) ON DELETE CASCADE,
  session_id UUID NOT NULL REFERENCES whatsapp_sessions(id) ON DELETE CASCADE,
  remote_jid VARCHAR(120) NOT NULL,
  remote_lid VARCHAR(120),
  contact_phone VARCHAR(30),
  contact_push_name VARCHAR(150),
  matched_user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  matched_parent_id UUID REFERENCES parents(id) ON DELETE SET NULL,
  is_registered_parent BOOLEAN NOT NULL DEFAULT FALSE,
  last_message_preview VARCHAR(200),
  last_message_direction wa_message_direction_enum,
  last_message_at TIMESTAMPTZ,
  unread_count INTEGER NOT NULL DEFAULT 0,
  status wa_conversation_status_enum NOT NULL DEFAULT 'OPEN',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT uq_whatsapp_conversations_branch_jid UNIQUE (branch_id, remote_jid),
  CONSTRAINT chk_whatsapp_conversations_unread_non_negative CHECK (unread_count >= 0)
);

CREATE INDEX idx_whatsapp_conversations_branch_last_msg
  ON whatsapp_conversations (branch_id, last_message_at DESC NULLS LAST);
CREATE INDEX idx_whatsapp_conversations_branch_lid
  ON whatsapp_conversations (branch_id, remote_lid)
  WHERE remote_lid IS NOT NULL;
CREATE INDEX idx_whatsapp_conversations_branch_phone
  ON whatsapp_conversations (branch_id, contact_phone)
  WHERE contact_phone IS NOT NULL;
CREATE INDEX idx_whatsapp_conversations_branch_parent
  ON whatsapp_conversations (branch_id, is_registered_parent);
CREATE INDEX idx_whatsapp_conversations_phone_trgm
  ON whatsapp_conversations USING gin (contact_phone gin_trgm_ops);
CREATE INDEX idx_whatsapp_conversations_push_name_trgm
  ON whatsapp_conversations USING gin (contact_push_name gin_trgm_ops);

CREATE TRIGGER trg_whatsapp_conversations_set_updated_at
  BEFORE UPDATE ON whatsapp_conversations
  FOR EACH ROW
  EXECUTE FUNCTION set_updated_at();

-- 4. Messages (append-mostly, OTP bodies MUST be redacted prior to insert)
CREATE TABLE whatsapp_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  branch_id UUID NOT NULL REFERENCES branches(id) ON DELETE CASCADE,
  conversation_id UUID NOT NULL REFERENCES whatsapp_conversations(id) ON DELETE CASCADE,
  session_id UUID NOT NULL REFERENCES whatsapp_sessions(id) ON DELETE CASCADE,
  waha_message_id VARCHAR(200),
  direction wa_message_direction_enum NOT NULL,
  message_kind wa_message_kind_enum NOT NULL DEFAULT 'TEXT',
  template_id UUID REFERENCES whatsapp_templates(id) ON DELETE SET NULL,
  body TEXT NOT NULL,
  has_media BOOLEAN NOT NULL DEFAULT FALSE,
  media_mime_type VARCHAR(100),
  media_caption TEXT,
  delivery_status wa_delivery_status_enum NOT NULL DEFAULT 'SENT',
  ack_level SMALLINT,
  error_message TEXT,
  sent_by_user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  idempotency_key VARCHAR(128),
  sent_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX uq_whatsapp_messages_session_waha_id
  ON whatsapp_messages (session_id, waha_message_id)
  WHERE waha_message_id IS NOT NULL;

CREATE UNIQUE INDEX uq_whatsapp_messages_branch_idempotency
  ON whatsapp_messages (branch_id, idempotency_key)
  WHERE idempotency_key IS NOT NULL;

CREATE INDEX idx_whatsapp_messages_conversation_sent
  ON whatsapp_messages (conversation_id, sent_at DESC, created_at DESC);

-- 5. Staff Notifications (per-recipient inbox for WA inbound & disconnects)
CREATE TABLE staff_notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  recipient_user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  branch_id UUID REFERENCES branches(id) ON DELETE CASCADE,
  type VARCHAR(60) NOT NULL,
  title VARCHAR(180) NOT NULL,
  body TEXT NOT NULL,
  link_url VARCHAR(255),
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  read_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_staff_notifications_recipient_created
  ON staff_notifications (recipient_user_id, created_at DESC);

CREATE INDEX idx_staff_notifications_recipient_unread
  ON staff_notifications (recipient_user_id)
  WHERE read_at IS NULL;

-- Seed 4 idempotent default global templates
INSERT INTO whatsapp_templates (branch_id, code, name, category, language, body, variables, is_system, is_active)
VALUES
  (
    NULL,
    'PARENT_PORTAL_INVITE',
    'Undangan Login Portal Orang Tua (ID)',
    'ONBOARDING',
    'ID',
    E'Halo {{parent_name}},\n\nSelamat datang di Portal Orang Tua SAKURA ({{branch_name}})! Kini Anda dapat memantau perkembangan belajar, jadwal, dan rapor {{student_names}} melalui tautan berikut:\n\n{{portal_url}}\n\nCara masuk:\n• Pilih "Masuk dengan WhatsApp OTP" menggunakan nomor {{phone_whatsapp}}\n• Atau pilih "Masuk dengan Google (Gmail)" apabila email Anda sudah terdaftar.\n\nJika ada kendala, silakan balas pesan ini atau hubungi Admin cabang ({{admin_phone}}). Terima kasih!',
    '["parent_name","branch_name","student_names","portal_url","phone_whatsapp","admin_phone"]'::jsonb,
    TRUE,
    TRUE
  ),
  (
    NULL,
    'PARENT_PORTAL_INVITE_EN',
    'Parent Portal Login Invite (EN)',
    'ONBOARDING',
    'EN',
    E'Hello {{parent_name}},\n\nWelcome to the SAKURA Parent Portal ({{branch_name}})! You can now track {{student_names}}''s learning progress, schedule, and monthly reports here:\n\n{{portal_url}}\n\nHow to sign in:\n• Choose "Sign in with WhatsApp OTP" using {{phone_whatsapp}}\n• Or choose "Sign in with Google (Gmail)" if your email is registered.\n\nIf you need help, simply reply to this message or contact our branch admin ({{admin_phone}}). Thank you!',
    '["parent_name","branch_name","student_names","portal_url","phone_whatsapp","admin_phone"]'::jsonb,
    TRUE,
    TRUE
  ),
  (
    NULL,
    'WA_OTP_LOGIN',
    'Kode OTP Login Portal Orang Tua',
    'AUTH_OTP',
    'ID',
    E'Kode OTP login SAKURA ({{branch_name}}) Anda adalah: *{{otp_code}}*\n\nBerlaku selama {{ttl_minutes}} menit. Demi keamanan, jangan bagikan kode ini kepada siapa pun.',
    '["branch_name","otp_code","ttl_minutes"]'::jsonb,
    TRUE,
    TRUE
  ),
  (
    NULL,
    'GENERAL_NOTICE',
    'Pengumuman / Pesan Umum Cabang',
    'CUSTOM',
    'ID',
    E'Halo {{parent_name}},\n\nInformasi dari {{branch_name}}:\n{{custom_note}}\n\nTerima kasih atas kerja samanya.',
    '["parent_name","branch_name","custom_note"]'::jsonb,
    FALSE,
    TRUE
  )
ON CONFLICT DO NOTHING;

-- Grant runtime privileges to non-superuser app role when present
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'sakura_app') THEN
    GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE
      whatsapp_sessions,
      whatsapp_templates,
      whatsapp_conversations,
      whatsapp_messages,
      staff_notifications
    TO sakura_app;
  END IF;
END
$$;

-- Enable Row-Level Security (RLS)
ALTER TABLE whatsapp_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE whatsapp_templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE whatsapp_conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE whatsapp_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE staff_notifications ENABLE ROW LEVEL SECURITY;

-- whatsapp_sessions policies
CREATE POLICY whatsapp_sessions_select_policy ON whatsapp_sessions
  FOR SELECT USING (
    current_setting('app.current_user_role', true) IN ('SUPER_ADMIN', 'OWNER', 'SYSTEM_AUTH')
    OR (
      current_setting('app.current_user_role', true) = 'BRANCH_ADMIN'
      AND branch_id = NULLIF(current_setting('app.current_branch_id', true), '')::uuid
    )
  );

CREATE POLICY whatsapp_sessions_insert_policy ON whatsapp_sessions
  FOR INSERT WITH CHECK (
    current_setting('app.current_user_role', true) IN ('SUPER_ADMIN', 'OWNER', 'SYSTEM_AUTH')
    OR (
      current_setting('app.current_user_role', true) = 'BRANCH_ADMIN'
      AND branch_id = NULLIF(current_setting('app.current_branch_id', true), '')::uuid
    )
  );

CREATE POLICY whatsapp_sessions_update_policy ON whatsapp_sessions
  FOR UPDATE USING (
    current_setting('app.current_user_role', true) IN ('SUPER_ADMIN', 'OWNER', 'SYSTEM_AUTH')
    OR (
      current_setting('app.current_user_role', true) = 'BRANCH_ADMIN'
      AND branch_id = NULLIF(current_setting('app.current_branch_id', true), '')::uuid
    )
  ) WITH CHECK (
    current_setting('app.current_user_role', true) IN ('SUPER_ADMIN', 'OWNER', 'SYSTEM_AUTH')
    OR (
      current_setting('app.current_user_role', true) = 'BRANCH_ADMIN'
      AND branch_id = NULLIF(current_setting('app.current_branch_id', true), '')::uuid
    )
  );

CREATE POLICY whatsapp_sessions_delete_policy ON whatsapp_sessions
  FOR DELETE USING (
    current_setting('app.current_user_role', true) IN ('SUPER_ADMIN', 'OWNER', 'SYSTEM_AUTH')
    OR (
      current_setting('app.current_user_role', true) = 'BRANCH_ADMIN'
      AND branch_id = NULLIF(current_setting('app.current_branch_id', true), '')::uuid
    )
  );

-- whatsapp_templates policies
CREATE POLICY whatsapp_templates_select_policy ON whatsapp_templates
  FOR SELECT USING (
    current_setting('app.current_user_role', true) IN ('SUPER_ADMIN', 'OWNER', 'SYSTEM_AUTH')
    OR (
      current_setting('app.current_user_role', true) = 'BRANCH_ADMIN'
      AND (
        branch_id IS NULL
        OR branch_id = NULLIF(current_setting('app.current_branch_id', true), '')::uuid
      )
    )
  );

CREATE POLICY whatsapp_templates_insert_policy ON whatsapp_templates
  FOR INSERT WITH CHECK (
    current_setting('app.current_user_role', true) IN ('SUPER_ADMIN', 'OWNER', 'SYSTEM_AUTH')
    OR (
      current_setting('app.current_user_role', true) = 'BRANCH_ADMIN'
      AND branch_id = NULLIF(current_setting('app.current_branch_id', true), '')::uuid
    )
  );

CREATE POLICY whatsapp_templates_update_policy ON whatsapp_templates
  FOR UPDATE USING (
    current_setting('app.current_user_role', true) IN ('SUPER_ADMIN', 'OWNER', 'SYSTEM_AUTH')
    OR (
      current_setting('app.current_user_role', true) = 'BRANCH_ADMIN'
      AND branch_id = NULLIF(current_setting('app.current_branch_id', true), '')::uuid
    )
  ) WITH CHECK (
    current_setting('app.current_user_role', true) IN ('SUPER_ADMIN', 'OWNER', 'SYSTEM_AUTH')
    OR (
      current_setting('app.current_user_role', true) = 'BRANCH_ADMIN'
      AND branch_id = NULLIF(current_setting('app.current_branch_id', true), '')::uuid
    )
  );

CREATE POLICY whatsapp_templates_delete_policy ON whatsapp_templates
  FOR DELETE USING (
    current_setting('app.current_user_role', true) IN ('SUPER_ADMIN', 'OWNER', 'SYSTEM_AUTH')
    OR (
      current_setting('app.current_user_role', true) = 'BRANCH_ADMIN'
      AND branch_id = NULLIF(current_setting('app.current_branch_id', true), '')::uuid
    )
  );

-- whatsapp_conversations policies
CREATE POLICY whatsapp_conversations_select_policy ON whatsapp_conversations
  FOR SELECT USING (
    current_setting('app.current_user_role', true) IN ('SUPER_ADMIN', 'OWNER', 'SYSTEM_AUTH')
    OR (
      current_setting('app.current_user_role', true) = 'BRANCH_ADMIN'
      AND branch_id = NULLIF(current_setting('app.current_branch_id', true), '')::uuid
    )
  );

CREATE POLICY whatsapp_conversations_insert_policy ON whatsapp_conversations
  FOR INSERT WITH CHECK (
    current_setting('app.current_user_role', true) IN ('SUPER_ADMIN', 'OWNER', 'SYSTEM_AUTH')
    OR (
      current_setting('app.current_user_role', true) = 'BRANCH_ADMIN'
      AND branch_id = NULLIF(current_setting('app.current_branch_id', true), '')::uuid
    )
  );

CREATE POLICY whatsapp_conversations_update_policy ON whatsapp_conversations
  FOR UPDATE USING (
    current_setting('app.current_user_role', true) IN ('SUPER_ADMIN', 'OWNER', 'SYSTEM_AUTH')
    OR (
      current_setting('app.current_user_role', true) = 'BRANCH_ADMIN'
      AND branch_id = NULLIF(current_setting('app.current_branch_id', true), '')::uuid
    )
  ) WITH CHECK (
    current_setting('app.current_user_role', true) IN ('SUPER_ADMIN', 'OWNER', 'SYSTEM_AUTH')
    OR (
      current_setting('app.current_user_role', true) = 'BRANCH_ADMIN'
      AND branch_id = NULLIF(current_setting('app.current_branch_id', true), '')::uuid
    )
  );

CREATE POLICY whatsapp_conversations_delete_policy ON whatsapp_conversations
  FOR DELETE USING (
    current_setting('app.current_user_role', true) IN ('SUPER_ADMIN', 'OWNER', 'SYSTEM_AUTH')
    OR (
      current_setting('app.current_user_role', true) = 'BRANCH_ADMIN'
      AND branch_id = NULLIF(current_setting('app.current_branch_id', true), '')::uuid
    )
  );

-- whatsapp_messages policies
CREATE POLICY whatsapp_messages_select_policy ON whatsapp_messages
  FOR SELECT USING (
    current_setting('app.current_user_role', true) IN ('SUPER_ADMIN', 'OWNER', 'SYSTEM_AUTH')
    OR (
      current_setting('app.current_user_role', true) = 'BRANCH_ADMIN'
      AND branch_id = NULLIF(current_setting('app.current_branch_id', true), '')::uuid
    )
  );

CREATE POLICY whatsapp_messages_insert_policy ON whatsapp_messages
  FOR INSERT WITH CHECK (
    current_setting('app.current_user_role', true) IN ('SUPER_ADMIN', 'OWNER', 'SYSTEM_AUTH')
    OR (
      current_setting('app.current_user_role', true) = 'BRANCH_ADMIN'
      AND branch_id = NULLIF(current_setting('app.current_branch_id', true), '')::uuid
    )
  );

CREATE POLICY whatsapp_messages_update_policy ON whatsapp_messages
  FOR UPDATE USING (
    current_setting('app.current_user_role', true) IN ('SUPER_ADMIN', 'OWNER', 'SYSTEM_AUTH')
    OR (
      current_setting('app.current_user_role', true) = 'BRANCH_ADMIN'
      AND branch_id = NULLIF(current_setting('app.current_branch_id', true), '')::uuid
    )
  ) WITH CHECK (
    current_setting('app.current_user_role', true) IN ('SUPER_ADMIN', 'OWNER', 'SYSTEM_AUTH')
    OR (
      current_setting('app.current_user_role', true) = 'BRANCH_ADMIN'
      AND branch_id = NULLIF(current_setting('app.current_branch_id', true), '')::uuid
    )
  );

CREATE POLICY whatsapp_messages_delete_policy ON whatsapp_messages
  FOR DELETE USING (
    current_setting('app.current_user_role', true) IN ('SUPER_ADMIN', 'OWNER', 'SYSTEM_AUTH')
    OR (
      current_setting('app.current_user_role', true) = 'BRANCH_ADMIN'
      AND branch_id = NULLIF(current_setting('app.current_branch_id', true), '')::uuid
    )
  );

-- staff_notifications policies
CREATE POLICY staff_notifications_select_policy ON staff_notifications
  FOR SELECT USING (
    current_setting('app.current_user_role', true) = 'SYSTEM_AUTH'
    OR recipient_user_id = NULLIF(current_setting('app.current_user_id', true), '')::uuid
  );

CREATE POLICY staff_notifications_insert_policy ON staff_notifications
  FOR INSERT WITH CHECK (
    current_setting('app.current_user_role', true) IN ('SYSTEM_AUTH', 'SUPER_ADMIN', 'OWNER', 'BRANCH_ADMIN')
  );

CREATE POLICY staff_notifications_update_policy ON staff_notifications
  FOR UPDATE USING (
    current_setting('app.current_user_role', true) = 'SYSTEM_AUTH'
    OR recipient_user_id = NULLIF(current_setting('app.current_user_id', true), '')::uuid
  ) WITH CHECK (
    current_setting('app.current_user_role', true) = 'SYSTEM_AUTH'
    OR recipient_user_id = NULLIF(current_setting('app.current_user_id', true), '')::uuid
  );

CREATE POLICY staff_notifications_delete_policy ON staff_notifications
  FOR DELETE USING (
    current_setting('app.current_user_role', true) = 'SYSTEM_AUTH'
    OR recipient_user_id = NULLIF(current_setting('app.current_user_id', true), '')::uuid
  );
