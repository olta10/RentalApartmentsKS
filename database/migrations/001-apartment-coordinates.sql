ALTER TABLE apartments
  ADD COLUMN latitude  DECIMAL(9,6) NULL AFTER address,
  ADD COLUMN longitude DECIMAL(9,6) NULL AFTER latitude,
  ADD CONSTRAINT chk_apt_coords CHECK (
    (latitude IS NULL AND longitude IS NULL)
    OR (latitude BETWEEN -90 AND 90 AND longitude BETWEEN -180 AND 180));
