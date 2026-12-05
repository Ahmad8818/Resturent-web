import { publicSite } from '../../../shared/publicSite';

export function customerApiBase(configured = '') {
  const base = configured.replace(/\/+$/, '');
  return /\/api(?:\/v1)?$/.test(base) ? base : base + '/api';
}

export function storefrontSlug() {
  const supplied = new URLSearchParams(window.location.search).get('restaurantSlug')?.trim();
  if (supplied) sessionStorage.setItem('storefrontSlug', supplied);
  return supplied || sessionStorage.getItem('storefrontSlug') || publicSite.restaurantSlug || import.meta.env.VITE_PUBLIC_RESTAURANT_SLUG || undefined;
}
