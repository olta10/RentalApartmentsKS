ALTER TABLE apartment_translations
  ADD CONSTRAINT chk_translation_lang CHECK (lang IN ('en', 'de'));
