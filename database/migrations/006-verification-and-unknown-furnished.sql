ALTER TABLE listing_sources
  ADD COLUMN details_verified TINYINT(1) NOT NULL DEFAULT 0 AFTER photos_permission;

ALTER TABLE apartments
  MODIFY COLUMN furnished TINYINT(1) NULL DEFAULT NULL;
