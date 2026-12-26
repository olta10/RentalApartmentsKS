-- ============================================================
-- Rental Platform Kosovo - MySQL / MariaDB schema
-- Compatible with MySQL 8.x and MariaDB >= 10.4
-- Usage: mysql -u root -p < database/schema.sql
-- ============================================================
CREATE DATABASE IF NOT EXISTS rental_ks CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE rental_ks;

SET FOREIGN_KEY_CHECKS = 0;
DROP TABLE IF EXISTS apartment_translations, listing_sources, analytics_ml_ranges, analytics_ml_predictions, analytics_ml_coefficients, analytics_ml_model, processing_runs, analytics_price_comparison, analytics_popular_locations,
  analytics_reservation_stats, analytics_monthly_listings, analytics_city_stats,
  messages, reservations, favorites, apartment_images, apartments, cities, users;
SET FOREIGN_KEY_CHECKS = 1;

-- ---------- Core tables ----------
CREATE TABLE users (
  id            INT UNSIGNED NOT NULL AUTO_INCREMENT,
  full_name     VARCHAR(120) NOT NULL,
  email         VARCHAR(160) NOT NULL,
  password_hash VARCHAR(100) NOT NULL,
  role          ENUM('renter','owner','admin') NOT NULL DEFAULT 'renter',
  phone         VARCHAR(30) NULL,
  is_active     TINYINT(1) NOT NULL DEFAULT 1,
  created_at    TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_users_email (email),
  KEY idx_users_role (role),
  CONSTRAINT chk_users_email CHECK (email LIKE '%_@_%.__%')
) ENGINE=InnoDB;

CREATE TABLE cities (
  id        INT UNSIGNED NOT NULL AUTO_INCREMENT,
  name      VARCHAR(80) NOT NULL,
  region    VARCHAR(80) NOT NULL,
  latitude  DECIMAL(9,6) NULL,
  longitude DECIMAL(9,6) NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_cities_name (name)
) ENGINE=InnoDB;

CREATE TABLE apartments (
  id            INT UNSIGNED NOT NULL AUTO_INCREMENT,
  owner_id      INT UNSIGNED NOT NULL,
  city_id       INT UNSIGNED NOT NULL,
  title         VARCHAR(160) NOT NULL,
  description   TEXT NOT NULL,
  neighborhood  VARCHAR(100) NOT NULL,
  address       VARCHAR(200) NULL,
  latitude      DECIMAL(9,6) NULL,
  longitude     DECIMAL(9,6) NULL,
  price_monthly DECIMAL(10,2) NOT NULL,
  bedrooms      TINYINT UNSIGNED NOT NULL,
  bathrooms     TINYINT UNSIGNED NOT NULL DEFAULT 1,
  area_m2       SMALLINT UNSIGNED NOT NULL,
  type          ENUM('apartment','studio','penthouse','duplex','house') NOT NULL DEFAULT 'apartment',
  furnished     TINYINT(1) NULL DEFAULT NULL,
  status        ENUM('pending','approved','rejected') NOT NULL DEFAULT 'pending',
  is_available  TINYINT(1) NOT NULL DEFAULT 1,
  is_demo       TINYINT(1) NOT NULL DEFAULT 0,
  views         INT UNSIGNED NOT NULL DEFAULT 0,
  created_at    TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at    TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_apt_owner (owner_id),
  KEY idx_apt_city_price (city_id, price_monthly),
  KEY idx_apt_status_avail (status, is_available, created_at),
  KEY idx_apt_bedrooms (bedrooms),
  KEY idx_apt_type (type),
  FULLTEXT KEY ft_apt_search (title, neighborhood, address),
  CONSTRAINT fk_apt_owner FOREIGN KEY (owner_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_apt_city  FOREIGN KEY (city_id)  REFERENCES cities(id) ON DELETE RESTRICT,
  CONSTRAINT chk_apt_price CHECK (price_monthly > 0),
  CONSTRAINT chk_apt_area CHECK (area_m2 > 0),
  CONSTRAINT chk_apt_bed CHECK (bedrooms <= 20),
  CONSTRAINT chk_apt_coords CHECK ((latitude IS NULL AND longitude IS NULL)
    OR (latitude BETWEEN -90 AND 90 AND longitude BETWEEN -180 AND 180))
) ENGINE=InnoDB;

CREATE TABLE apartment_images (
  id           INT UNSIGNED NOT NULL AUTO_INCREMENT,
  apartment_id INT UNSIGNED NOT NULL,
  url          VARCHAR(500) NOT NULL,
  is_primary   TINYINT(1) NOT NULL DEFAULT 0,
  position     SMALLINT UNSIGNED NOT NULL DEFAULT 0,
  PRIMARY KEY (id),
  KEY idx_img_apt (apartment_id, position),
  UNIQUE KEY uq_img_url (url),
  CONSTRAINT fk_img_apt FOREIGN KEY (apartment_id) REFERENCES apartments(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE apartment_translations (
  apartment_id INT UNSIGNED NOT NULL,
  lang         CHAR(2) NOT NULL,
  description  TEXT NOT NULL,
  updated_at   TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (apartment_id, lang),
  CONSTRAINT fk_translation_apt FOREIGN KEY (apartment_id) REFERENCES apartments(id) ON DELETE CASCADE,
  CONSTRAINT chk_translation_lang CHECK (lang IN ('en', 'de'))
) ENGINE=InnoDB;

CREATE TABLE listing_sources (
  apartment_id           INT UNSIGNED NOT NULL,
  source_name            VARCHAR(80) NOT NULL,
  source_url             VARCHAR(500) NOT NULL,
  source_reference       VARCHAR(60) NULL,
  checked_on             DATE NOT NULL,
  listing_permission     ENUM('none','requested','granted') NOT NULL DEFAULT 'none',
  photos_permission      ENUM('none','requested','granted') NOT NULL DEFAULT 'none',
  details_verified       TINYINT(1) NOT NULL DEFAULT 0,
  availability_confirmed TINYINT(1) NOT NULL DEFAULT 0,
  source_photo_count     SMALLINT UNSIGNED NULL,
  unverified_fields      VARCHAR(255) NULL,
  verification_notes     TEXT NULL,
  PRIMARY KEY (apartment_id),
  UNIQUE KEY uq_source_url (source_url),
  CONSTRAINT fk_source_apt FOREIGN KEY (apartment_id) REFERENCES apartments(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE favorites (
  user_id      INT UNSIGNED NOT NULL,
  apartment_id INT UNSIGNED NOT NULL,
  created_at   TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (user_id, apartment_id),
  KEY idx_fav_apt (apartment_id),
  CONSTRAINT fk_fav_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_fav_apt  FOREIGN KEY (apartment_id) REFERENCES apartments(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE reservations (
  id           INT UNSIGNED NOT NULL AUTO_INCREMENT,
  apartment_id INT UNSIGNED NOT NULL,
  renter_id    INT UNSIGNED NOT NULL,
  start_date   DATE NOT NULL,
  end_date     DATE NOT NULL,
  total_price  DECIMAL(10,2) NOT NULL,
  note         VARCHAR(500) NULL,
  status       ENUM('pending','accepted','rejected','cancelled') NOT NULL DEFAULT 'pending',
  created_at   TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at   TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_res_apt_dates (apartment_id, start_date, end_date),
  KEY idx_res_renter (renter_id, created_at),
  KEY idx_res_status (status),
  CONSTRAINT fk_res_apt    FOREIGN KEY (apartment_id) REFERENCES apartments(id) ON DELETE CASCADE,
  CONSTRAINT fk_res_renter FOREIGN KEY (renter_id)    REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT chk_res_dates CHECK (end_date > start_date),
  CONSTRAINT chk_res_total CHECK (total_price >= 0)
) ENGINE=InnoDB;

CREATE TABLE messages (
  id           INT UNSIGNED NOT NULL AUTO_INCREMENT,
  sender_id    INT UNSIGNED NOT NULL,
  recipient_id INT UNSIGNED NOT NULL,
  apartment_id INT UNSIGNED NULL,
  body         VARCHAR(2000) NOT NULL,
  is_read      TINYINT(1) NOT NULL DEFAULT 0,
  created_at   TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_msg_recipient (recipient_id, is_read, created_at),
  KEY idx_msg_sender (sender_id, created_at),
  KEY idx_msg_apt (apartment_id),
  CONSTRAINT fk_msg_sender FOREIGN KEY (sender_id)    REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_msg_recip  FOREIGN KEY (recipient_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_msg_apt    FOREIGN KEY (apartment_id) REFERENCES apartments(id) ON DELETE SET NULL,
  CONSTRAINT chk_msg_diff CHECK (sender_id <> recipient_id)
) ENGINE=InnoDB;

-- ---------- Tables filled by the Kafka -> Spark pipeline ----------
CREATE TABLE analytics_city_stats (
  city            VARCHAR(80) NOT NULL,
  apartment_count INT UNSIGNED NOT NULL,
  avg_price       DECIMAL(10,2) NOT NULL,
  min_price       DECIMAL(10,2) NOT NULL,
  max_price       DECIMAL(10,2) NOT NULL,
  avg_price_per_m2 DECIMAL(10,2) NULL,
  updated_at      TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (city)
) ENGINE=InnoDB;

CREATE TABLE analytics_monthly_listings (
  month           CHAR(7) NOT NULL,
  listings_count  INT UNSIGNED NOT NULL,
  avg_price       DECIMAL(10,2) NOT NULL,
  updated_at      TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (month)
) ENGINE=InnoDB;

CREATE TABLE analytics_reservation_stats (
  month              CHAR(7) NOT NULL,
  reservations_count INT UNSIGNED NOT NULL,
  total_value        DECIMAL(12,2) NOT NULL,
  avg_nights         DECIMAL(8,2) NOT NULL,
  updated_at         TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (month)
) ENGINE=InnoDB;

CREATE TABLE analytics_popular_locations (
  city               VARCHAR(80) NOT NULL,
  neighborhood       VARCHAR(100) NOT NULL,
  listings_count     INT UNSIGNED NOT NULL,
  reservations_count INT UNSIGNED NOT NULL,
  popularity_score   DECIMAL(10,2) NOT NULL,
  updated_at         TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (city, neighborhood),
  KEY idx_pop_score (popularity_score)
) ENGINE=InnoDB;

CREATE TABLE analytics_price_comparison (
  city          VARCHAR(80) NOT NULL,
  bedrooms      TINYINT UNSIGNED NOT NULL,
  listings_count INT UNSIGNED NOT NULL,
  avg_price     DECIMAL(10,2) NOT NULL,
  vs_national_pct DECIMAL(7,2) NOT NULL,
  updated_at    TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (city, bedrooms)
) ENGINE=InnoDB;

-- ML price model (written by Spark MLlib; read by the backend for price suggestions and the admin dashboard)
CREATE TABLE analytics_ml_model (
  id            TINYINT UNSIGNED NOT NULL PRIMARY KEY,
  trained_at    DATETIME NOT NULL,
  algorithm     VARCHAR(80) NOT NULL,
  n_train       INT UNSIGNED NOT NULL,
  n_test        INT UNSIGNED NOT NULL,
  rmse          DOUBLE NOT NULL,
  mae           DOUBLE NOT NULL,
  r2            DOUBLE NOT NULL,
  baseline_rmse DOUBLE NOT NULL,
  intercept     DOUBLE NOT NULL
) ENGINE=InnoDB;

CREATE TABLE analytics_ml_coefficients (
  feature     VARCHAR(120) NOT NULL PRIMARY KEY,
  coefficient DOUBLE NOT NULL
) ENGINE=InnoDB;

CREATE TABLE analytics_ml_ranges (
  type      VARCHAR(30) NOT NULL PRIMARY KEY,
  n         INT UNSIGNED NOT NULL,
  area_min  INT UNSIGNED NOT NULL,
  area_max  INT UNSIGNED NOT NULL,
  price_min DECIMAL(10,2) NOT NULL,
  price_max DECIMAL(10,2) NOT NULL
) ENGINE=InnoDB;

CREATE TABLE analytics_ml_predictions (
  apartment_id    INT UNSIGNED NOT NULL PRIMARY KEY,
  actual_price    DECIMAL(10,2) NOT NULL,
  predicted_price DECIMAL(10,2) NOT NULL,
  diff_pct        DECIMAL(8,2) NOT NULL,
  is_test         TINYINT(1) NOT NULL
) ENGINE=InnoDB;

CREATE TABLE processing_runs (
  id              INT UNSIGNED NOT NULL AUTO_INCREMENT,
  started_at      DATETIME NOT NULL,
  finished_at     DATETIME NOT NULL,
  events_read     INT UNSIGNED NOT NULL,
  events_invalid  INT UNSIGNED NOT NULL,
  events_duplicate INT UNSIGNED NOT NULL,
  events_valid    INT UNSIGNED NOT NULL,
  PRIMARY KEY (id),
  KEY idx_runs_finished (finished_at)
) ENGINE=InnoDB;
