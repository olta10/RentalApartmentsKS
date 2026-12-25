CREATE TABLE listing_sources (
  apartment_id           INT UNSIGNED NOT NULL,
  source_name            VARCHAR(80) NOT NULL,
  source_url             VARCHAR(500) NOT NULL,
  source_reference       VARCHAR(60) NULL,
  checked_on             DATE NOT NULL,
  listing_permission     ENUM('none','requested','granted') NOT NULL DEFAULT 'none',
  photos_permission      ENUM('none','requested','granted') NOT NULL DEFAULT 'none',
  availability_confirmed TINYINT(1) NOT NULL DEFAULT 0,
  source_photo_count     SMALLINT UNSIGNED NULL,
  unverified_fields      VARCHAR(255) NULL,
  verification_notes     TEXT NULL,
  PRIMARY KEY (apartment_id),
  UNIQUE KEY uq_source_url (source_url),
  CONSTRAINT fk_source_apt FOREIGN KEY (apartment_id) REFERENCES apartments(id) ON DELETE CASCADE
) ENGINE=InnoDB;
