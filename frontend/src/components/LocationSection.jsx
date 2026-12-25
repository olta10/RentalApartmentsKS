import { lazy, Suspense } from 'react';
import { money } from '../format';
import { PinIcon } from './ui';

const LocationMap = lazy(() => import('./maps').then((m) => ({ default: m.LocationMap })));

export default function LocationSection({ apt }) {
  const exact = apt.latitude != null && apt.longitude != null;
  const cityKnown = apt.city_latitude != null && apt.city_longitude != null;
  const street = [apt.address, apt.neighborhood].filter(Boolean).join(', ');

  return (
    <section className="map-card" aria-labelledby="loc-h">
      <div className="map-card-head">
        <div>
          <h3 id="loc-h">Vendndodhja</h3>
          <p className="loc-line"><PinIcon /> <span>{street ? `${street}, ${apt.city}` : apt.city}</span></p>
        </div>
        <div className="loc-price">{money(apt.price_monthly)} <small>/ muaj</small></div>
      </div>
      {exact || cityKnown ? (
        <Suspense fallback={<div className="map map-loading">Duke ngarkuar hartën…</div>}><LocationMap apt={apt} /></Suspense>
      ) : null}
      <p className={`loc-note ${exact ? 'exact' : ''}`}>
        {exact
          ? 'Pika tregon vendndodhjen e saktë të dhënë nga pronari.'
          : `Pronari nuk ka dhënë vendndodhjen e saktë. Harta tregon vetëm zonën e përafërt të qytetit ${apt.city}${apt.neighborhood ? `; banesa ndodhet në lagjen ${apt.neighborhood}` : ''}.`}
      </p>
    </section>
  );
}
