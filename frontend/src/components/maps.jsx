import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import i18n from '../i18n';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { imgUrl, onImgError } from '../api';
import { cityName, money } from '../format';


const KOSOVO_CENTER = [42.6, 20.9];
const KOSOVO_BOUNDS = L.latLngBounds([41.8, 19.9], [43.35, 21.9]);
const TILES = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';
const ATTRIBUTION = '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> contributors';

const hasPoint = (a) => a.latitude != null && a.longitude != null;

function createMap(el, options = {}) {
  const map = L.map(el, { maxBounds: KOSOVO_BOUNDS.pad(0.5), maxBoundsViscosity: 0.8, minZoom: 7, ...options });
  L.tileLayer(TILES, { maxZoom: 19, attribution: ATTRIBUTION }).addTo(map);
  map.scrollWheelZoom.disable();
  map.on('focus', () => map.scrollWheelZoom.enable());
  map.on('blur', () => map.scrollWheelZoom.disable());
  return map;
}

const pricePin = (a) => L.divIcon({ className: 'pin', iconSize: [0, 0], html: `<span class="pin-price">${money(a.price_monthly)}</span>` });
const cityPin = (count) => L.divIcon({ className: 'pin', iconSize: [0, 0], html: `<span class="pin-city" title="${i18n.t('map.approxTitle')}">${count}</span>` });
const dropPin = () => L.divIcon({
  className: 'pin', iconSize: [0, 0],
  html: '<svg class="pin-drop" width="30" height="40" viewBox="0 0 30 40" aria-hidden="true"><path d="M15 1C7.3 1 1 7.2 1 14.8 1 25 15 39 15 39s14-14 14-24.2C29 7.2 22.7 1 15 1z"/><circle cx="15" cy="14.5" r="5"/></svg>',
});

const el = (tag, className, text) => {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text != null) node.textContent = text;
  return node;
};

function listingPopup(a, navigate) {
  const root = el('div', 'map-popup');
  const img = el('img'); img.alt = ''; img.src = imgUrl(a.cover); img.addEventListener('error', onImgError);
  const body = el('div', 'map-popup-body');
  const place = [a.address, a.neighborhood].filter(Boolean).join(', ');
  const link = el('a', 'btn btn-primary btn-sm', i18n.t('map.viewApartment')); link.href = `/banesat/${a.id}`;
  link.addEventListener('click', (e) => { e.preventDefault(); navigate(`/banesat/${a.id}`); });
  body.append(el('strong', null, `${money(a.price_monthly)} ${i18n.t('common.perMonth')}`), el('span', 'map-popup-title', a.title), el('span', 'map-popup-addr', place), link);
  root.append(img, body);
  return root;
}

function cityPopup(city, count, navigate) {
  const body = el('div', 'map-popup-body');
  const link = el('a', 'btn btn-primary btn-sm', i18n.t('map.viewApartments')); link.href = `/banesat?city=${encodeURIComponent(city)}`;
  link.addEventListener('click', (e) => { e.preventDefault(); navigate(`/banesat?city=${encodeURIComponent(city)}`); });
  body.append(el('strong', null, i18n.t('map.cityPopup', { count, city: cityName(city) })), el('span', 'map-popup-addr', i18n.t('map.cityPopupNote')), link);
  return body;
}

export function LocationMap({ apt }) {
  const { t, i18n: inst } = useTranslation();
  const ref = useRef(null);
  useEffect(() => {
    const exact = hasPoint(apt);
    const centre = exact ? [apt.latitude, apt.longitude] : [apt.city_latitude, apt.city_longitude];
    const map = createMap(ref.current, { center: centre, zoom: exact ? 16 : 12 });
    if (exact) {
      L.marker(centre, { icon: pricePin(apt), keyboard: false }).addTo(map);
    } else {
      L.circle(centre, { radius: 2500, color: '#355e46', weight: 1.5, dashArray: '6 6', fillColor: '#8aa58f', fillOpacity: 0.16 }).addTo(map);
      L.marker(centre, { icon: cityPin('•'), keyboard: false, interactive: false }).addTo(map);
    }
    return () => { map.stop(); map.remove(); };
  }, [apt, inst.language]);
  return <div ref={ref} className="map" role="region" aria-label={t('location.mapLabel', { place: `${apt.neighborhood}, ${cityName(apt.city)}` })} />;
}

export function ResultsMap({ apartments, cities }) {
  const { t, i18n: inst } = useTranslation();
  const navigate = useNavigate();
  const ref = useRef(null);
  useEffect(() => {
    const map = createMap(ref.current, { center: KOSOVO_CENTER, zoom: 8 });
    const layer = L.featureGroup().addTo(map);
    const approximate = new Map();
    for (const a of apartments) {
      if (hasPoint(a)) {
        L.marker([a.latitude, a.longitude], { icon: pricePin(a), keyboard: true, title: a.title }).bindPopup(listingPopup(a, navigate), { minWidth: 230, maxWidth: 260 }).addTo(layer);
      } else {
        approximate.set(a.city_id, (approximate.get(a.city_id) || 0) + 1);
      }
    }
    for (const [cityId, count] of approximate) {
      const c = cities.find((x) => x.id === cityId);
      if (c?.latitude == null) continue;
      L.marker([c.latitude, c.longitude], { icon: cityPin(count), title: `${cityName(c.name)}: ${count}` }).bindPopup(cityPopup(c.name, count, navigate), { minWidth: 220 }).addTo(layer);
    }
    if (layer.getLayers().length) map.fitBounds(layer.getBounds().pad(0.25), { maxZoom: 14, animate: false });
    return () => { map.stop(); map.remove(); };
  }, [apartments, cities, navigate, inst.language]);
  return <div ref={ref} className="map map-tall" role="region" aria-label={t('list.resultsMapLabel')} />;
}

export function LocationPicker({ value, center, onChange }) {
  const { t } = useTranslation();
  const ref = useRef(null);
  const state = useRef({});
  const emit = useRef(onChange); emit.current = onChange;

  useEffect(() => {
    const map = createMap(ref.current, { center: KOSOVO_CENTER, zoom: 8 });
    const place = (latlng) => emit.current({ latitude: +latlng.lat.toFixed(6), longitude: +latlng.lng.toFixed(6) });
    map.on('click', (e) => { if (KOSOVO_BOUNDS.contains(e.latlng)) place(e.latlng); });
    state.current = { map, marker: null, place };
    return () => { map.stop(); map.remove(); };
  }, []);

  useEffect(() => {
    const { map, marker, place } = state.current;
    if (value.latitude != null && value.longitude != null) {
      const at = [value.latitude, value.longitude];
      if (marker) marker.setLatLng(at);
      else {
        const m = L.marker(at, { icon: dropPin(), draggable: true }).addTo(map);
        m.on('dragend', () => place(m.getLatLng()));
        state.current.marker = m;
        map.setView(at, Math.max(map.getZoom(), 15), { animate: false });
      }
    } else {
      marker?.remove(); state.current.marker = null;
      if (center) map.setView(center, 12, { animate: false });
    }
  }, [value.latitude, value.longitude, center?.[0], center?.[1]]);

  return <div ref={ref} className="map map-picker" role="region" aria-label={t('map.pickerLabel')} />;
}
