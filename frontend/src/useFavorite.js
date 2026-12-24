import { useNavigate } from 'react-router-dom';
import { useAuth } from './auth';
import { useToast } from './components/ui';

/** Favourite state and toggle for one apartment. Visitors are sent to login; only renters can save favourites. */
export function useFavorite(apartmentId) {
  const { user, favorites, toggleFavorite } = useAuth();
  const nav = useNavigate();
  const toast = useToast();
  const on = favorites.has(apartmentId);

  const toggle = async () => {
    if (!user) return nav('/kycu', { state: { from: `/banesat/${apartmentId}` } });
    if (user.role !== 'renter') return toast('Vetëm qiramarrësit mund të ruajnë të preferuara.', true);
    try { await toggleFavorite(apartmentId); toast(on ? 'U hoq nga të preferuarat' : 'U ruajt te të preferuarat'); } catch (err) { toast(err.message, true); }
  };
  return { on, toggle };
}
