const pool = require('../config/db');

const apartmentSnapshot = async (id) => {
  const [rows] = await pool.execute(
    `SELECT a.id AS apartment_id, a.owner_id, c.name AS city, a.neighborhood, a.price_monthly, a.bedrooms, a.type, a.area_m2, a.status
       FROM apartments a JOIN cities c ON c.id = a.city_id WHERE a.id = ?`, [id]);
  return rows[0] || null;
};

const reservationSnapshot = async (id) => {
  const [rows] = await pool.execute(
    `SELECT r.id AS reservation_id, r.apartment_id, r.renter_id, c.name AS city, a.neighborhood, r.start_date, r.end_date,
            DATEDIFF(r.end_date, r.start_date) AS nights, r.total_price, r.status
       FROM reservations r JOIN apartments a ON a.id = r.apartment_id JOIN cities c ON c.id = a.city_id WHERE r.id = ?`, [id]);
  return rows[0] || null;
};

module.exports = { apartmentSnapshot, reservationSnapshot };
