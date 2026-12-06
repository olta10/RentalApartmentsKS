-- The official image creates MYSQL_USER without rights on our database (it is created by schema.sql).
GRANT ALL PRIVILEGES ON rental_ks.* TO 'rental_app'@'%';
FLUSH PRIVILEGES;
