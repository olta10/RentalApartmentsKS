const eur = new Intl.NumberFormat('sq-AL', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 });
const eur2 = new Intl.NumberFormat('sq-AL', { style: 'currency', currency: 'EUR', maximumFractionDigits: 2 });

export const money = (n) => (n == null ? '—' : eur.format(n));
export const money2 = (n) => (n == null ? '—' : eur2.format(n));
export const num = (n) => (n == null ? '—' : new Intl.NumberFormat('sq-AL').format(n));

export const dateFmt = (d) => (d ? new Date(String(d).replace(' ', 'T')).toLocaleDateString('sq-AL', { day: '2-digit', month: 'short', year: 'numeric' }) : '—');

const MONTHS = ['Jan', 'Shk', 'Mar', 'Pri', 'Maj', 'Qer', 'Kor', 'Gus', 'Sht', 'Tet', 'Nën', 'Dhj'];
export const monthLabel = (ym) => { const [y, m] = ym.split('-'); return `${MONTHS[+m - 1]} ${y.slice(2)}`; };

export const TYPE_LABEL = { apartment: 'Apartament', studio: 'Studio', penthouse: 'Penthouse', duplex: 'Dupleks', house: 'Shtëpi' };
export const STATUS_LABEL = {
  pending: 'Në pritje', approved: 'Aprovuar', rejected: 'Refuzuar', accepted: 'Pranuar', cancelled: 'Anuluar',
};
export const ROLE_LABEL = { renter: 'Qiramarrës', owner: 'Pronar', admin: 'Administrator' };
export const bedroomsLabel = (n) => (n === 0 ? 'Studio' : `${n} dhoma`);
