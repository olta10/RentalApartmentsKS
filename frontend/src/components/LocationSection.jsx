import { lazy, Suspense } from 'react';
import { useTranslation } from 'react-i18next';
import { cityName, money } from '../format';
import { PinIcon } from './ui';

const LocationMap = lazy(() => import('./maps').then((m) => ({ default: m.LocationMap })));

export default function LocationSection({ apt }) {
  const { t } = useTranslation();
  const exact = apt.latitude != null && apt.longitude != null;
  const cityKnown = apt.city_latitude != null && apt.city_longitude != null;
  const street = [apt.address, apt.neighborhood].filter(Boolean).join(', ');

  return (
    <section className="map-card" aria-labelledby="loc-h">
      <div className="map-card-head">
        <div>
          <h3 id="loc-h">{t('location.title')}</h3>
          <p className="loc-line"><PinIcon /> <span>{street ? `${street}, ${cityName(apt.city)}` : cityName(apt.city)}</span></p>
        </div>
        <div className="loc-price">{money(apt.price_monthly)} <small>{t('common.perMonth')}</small></div>
      </div>
      {exact || cityKnown ? (
        <Suspense fallback={<div className="map map-loading">{t('common.mapLoading')}</div>}><LocationMap apt={apt} /></Suspense>
      ) : null}
      <p className={`loc-note ${exact ? 'exact' : ''}`}>
        {exact
          ? t('location.exactNote')
          : apt.neighborhood
            ? t('location.approxNoteHood', { city: cityName(apt.city), hood: apt.neighborhood })
            : t('location.approxNote', { city: cityName(apt.city) })}
      </p>
    </section>
  );
}
