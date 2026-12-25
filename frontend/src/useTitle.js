import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';

export const BRAND = 'SYSTEM REAL ESTATE';

export function useTitle(title) {
  const { t, i18n } = useTranslation();
  useEffect(() => {
    document.title = title ? `${title} — ${BRAND}` : `${BRAND} — ${t('meta.defaultTitle')}`;
  }, [title, t, i18n.language]);
}
