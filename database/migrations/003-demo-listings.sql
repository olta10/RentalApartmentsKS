ALTER TABLE apartments
  ADD COLUMN is_demo TINYINT(1) NOT NULL DEFAULT 0 AFTER is_available;

UPDATE apartments a
  JOIN users u ON u.id = a.owner_id
  SET a.is_demo = 1
  WHERE u.email LIKE '%@example.%';
