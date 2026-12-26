const pool = require('../config/db');
const config = require('../config');

const COVER = `(SELECT url FROM apartment_images i WHERE i.apartment_id = a.id ORDER BY i.is_primary DESC, i.position LIMIT 1)`;
const LIST_COLUMNS = `a.id, a.title, a.neighborhood, a.address, a.latitude, a.longitude, a.price_monthly, a.bedrooms, a.bathrooms, a.area_m2, a.type, a.furnished,
  a.status, a.is_available, a.is_demo, a.views, a.created_at, c.id AS city_id, c.name AS city, ${COVER} AS cover`;

const visibleSql = (prefix = '') => `${prefix}status = 'approved' AND ${prefix}is_available = 1${config.showDemoListings ? '' : ` AND ${prefix}is_demo = 0`}`;
const isVisible = (apt) => apt.status === 'approved' && !!apt.is_available && (config.showDemoListings || !apt.is_demo);

/** Builds the WHERE clause for search/filter. Every value is bound as a parameter. */
function buildFilters(f, { publicOnly }) {
  const where = [];
  const params = [];
  if (publicOnly) where.push(visibleSql('a.'));
  else if (!config.showDemoListings) where.push('a.is_demo = 0');
  if (f.city) { where.push('c.name = ?'); params.push(f.city); }
  if (f.cityId) { where.push('a.city_id = ?'); params.push(f.cityId); }
  if (f.q) {
    where.push('(a.title LIKE ? OR a.neighborhood LIKE ? OR a.address LIKE ? OR c.name LIKE ?)');
    const like = `%${f.q.replace(/[%_\\]/g, '\\$&')}%`;
    params.push(like, like, like, like);
  }
  if (f.minPrice != null) { where.push('a.price_monthly >= ?'); params.push(f.minPrice); }
  if (f.maxPrice != null) { where.push('a.price_monthly <= ?'); params.push(f.maxPrice); }
  if (f.bedrooms != null) { where.push('a.bedrooms >= ?'); params.push(f.bedrooms); }
  if (f.bedroomsMax != null) { where.push('a.bedrooms <= ?'); params.push(f.bedroomsMax); }
  if (f.type) { where.push('a.type = ?'); params.push(f.type); }
  if (f.furnished != null) { where.push('a.furnished = ?'); params.push(f.furnished ? 1 : 0); }
  return { sql: where.length ? `WHERE ${where.join(' AND ')}` : '', params };
}

const SORTS = {
  newest: 'a.created_at DESC, a.id DESC',
  price_asc: 'a.price_monthly ASC, a.id DESC',
  price_desc: 'a.price_monthly DESC, a.id DESC',
  popular: 'a.views DESC, a.id DESC',
};

async function searchApartments(filters, { publicOnly = true, ownerId = null } = {}) {
  const { sql, params } = buildFilters(filters, { publicOnly });
  let where = sql;
  const p = [...params];
  if (ownerId) { where = where ? `${where} AND a.owner_id = ?` : 'WHERE a.owner_id = ?'; p.push(ownerId); }
  if (filters.status) { where = where ? `${where} AND a.status = ?` : 'WHERE a.status = ?'; p.push(filters.status); }
  const page = filters.page || 1;
  const limit = filters.limit || 12;
  const order = SORTS[filters.sort] || SORTS.newest;
  const from = 'FROM apartments a JOIN cities c ON c.id = a.city_id';
  const [rows] = await pool.query(`SELECT ${LIST_COLUMNS} ${from} ${where} ORDER BY ${order} LIMIT ? OFFSET ?`, [...p, limit, (page - 1) * limit]);
  const [[{ total }]] = await pool.query(`SELECT COUNT(*) AS total ${from} ${where}`, p);
  return { apartments: rows, pagination: { page, limit, total, pages: Math.max(1, Math.ceil(total / limit)) } };
}

async function getApartment(id) {
  const [rows] = await pool.execute(
    `SELECT a.*, c.name AS city, c.region, c.latitude AS city_latitude, c.longitude AS city_longitude, u.full_name AS owner_name, u.phone AS owner_phone
       FROM apartments a JOIN cities c ON c.id = a.city_id JOIN users u ON u.id = a.owner_id WHERE a.id = ?`, [id]);
  if (!rows.length) return null;
  const [images] = await pool.execute('SELECT id, url, is_primary, position FROM apartment_images WHERE apartment_id = ? ORDER BY is_primary DESC, position, id', [id]);
  return { ...rows[0], images };
}

module.exports = { searchApartments, getApartment, COVER, LIST_COLUMNS, visibleSql, isVisible };
