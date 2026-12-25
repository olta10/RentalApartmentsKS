import { useEffect } from 'react';

export const BRAND = 'SYSTEM REAL ESTATE';
export const SLOGAN = 'Më shumë se një pronë, një mundësi e re.';

export function useTitle(title) {
  useEffect(() => { document.title = title ? `${title} — ${BRAND}` : `${BRAND} — Banesa me qira në Kosovë`; }, [title]);
}
