CREATE TABLE apartment_translations (
  apartment_id INT UNSIGNED NOT NULL,
  lang         CHAR(2) NOT NULL,
  description  TEXT NOT NULL,
  updated_at   TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (apartment_id, lang),
  CONSTRAINT fk_translation_apt FOREIGN KEY (apartment_id) REFERENCES apartments(id) ON DELETE CASCADE
) ENGINE=InnoDB;
