'use client';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

type Line = { id: string; qty: number };
type State = { cart: Line[]; wishlist: string[]; services: string[]; engraving: string; coupon: string };

const KEY = 'horloge:store:v1';
const initial: State = { cart: [], wishlist: [], services: ['box', 'dossier'], engraving: '', coupon: '' };

type Ctx = State & {
  ready: boolean;
  cartCount: number;
  addToCart: (id: string, qty?: number) => void;
  setQty: (id: string, qty: number) => void;
  removeFromCart: (id: string) => void;
  clearCart: () => void;
  toggleWishlist: (id: string) => void;
  inWishlist: (id: string) => boolean;
  inCart: (id: string) => boolean;
  toggleService: (id: string) => void;
  setEngraving: (s: string) => void;
  setCoupon: (code: string) => void;
};

const StoreContext = createContext<Ctx | null>(null);

export function useStore() {
  const c = useContext(StoreContext);
  if (!c) throw new Error('useStore phải nằm trong <StoreProvider>');
  return c;
}

const read = (): State => {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? { ...initial, ...JSON.parse(raw) } : initial;
  } catch {
    return initial;
  }
};

export default function StoreProvider({ children }: { children: ReactNode }) {
  const [s, setS] = useState<State>(initial);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setS(read());
    setReady(true);
    const onStorage = (e: StorageEvent) => e.key === KEY && setS(read());
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* bộ nhớ đầy / bị chặn */ }
  }, [s, ready]);

  const addToCart = useCallback((id: string, qty = 1) =>
    setS((x) => {
      const has = x.cart.find((l) => l.id === id);
      return { ...x, cart: has ? x.cart.map((l) => (l.id === id ? { ...l, qty: l.qty + qty } : l)) : [...x.cart, { id, qty }] };
    }), []);
  const setQty = useCallback((id: string, qty: number) =>
    setS((x) => ({ ...x, cart: x.cart.map((l) => (l.id === id ? { ...l, qty: Math.max(1, qty) } : l)) })), []);
  const removeFromCart = useCallback((id: string) => setS((x) => ({ ...x, cart: x.cart.filter((l) => l.id !== id) })), []);
  const clearCart = useCallback(() => setS((x) => ({ ...x, cart: [], coupon: '', engraving: '' })), []);
  const toggleWishlist = useCallback((id: string) =>
    setS((x) => ({ ...x, wishlist: x.wishlist.includes(id) ? x.wishlist.filter((i) => i !== id) : [...x.wishlist, id] })), []);
  const toggleService = useCallback((id: string) =>
    setS((x) => ({ ...x, services: x.services.includes(id) ? x.services.filter((i) => i !== id) : [...x.services, id] })), []);
  const setEngraving = useCallback((engraving: string) => setS((x) => ({ ...x, engraving: engraving.slice(0, 16) })), []);
  const setCoupon = useCallback((coupon: string) => setS((x) => ({ ...x, coupon })), []);

  const value = useMemo<Ctx>(() => ({
    ...s, ready,
    cartCount: s.cart.reduce((n, l) => n + l.qty, 0),
    addToCart, setQty, removeFromCart, clearCart, toggleWishlist, toggleService, setEngraving, setCoupon,
    inWishlist: (id) => s.wishlist.includes(id),
    inCart: (id) => s.cart.some((l) => l.id === id),
  }), [s, ready, addToCart, setQty, removeFromCart, clearCart, toggleWishlist, toggleService, setEngraving, setCoupon]);

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}