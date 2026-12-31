-- Add MAGIC_LINK value to wa_message_kind_enum in its own committed transaction
-- so subsequent migrations can reference it safely.
ALTER TYPE wa_message_kind_enum ADD VALUE IF NOT EXISTS 'MAGIC_LINK';
