-- Optional bilingual WhatsApp templates.
-- A null value keeps the built-in messages. Existing contact data is not rewritten.

alter table public.site_settings
  add column if not exists whatsapp_templates jsonb;

alter table public.site_settings
  drop constraint if exists site_settings_templates_object;

alter table public.site_settings
  add constraint site_settings_templates_object
  check (whatsapp_templates is null or jsonb_typeof(whatsapp_templates) = 'object');
