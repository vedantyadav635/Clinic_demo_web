import { create } from "zustand";
import { persist } from "zustand/middleware";
import { Product, products } from "@/data";
type State = {
  cart: Record<number, number>;
  likes: number[];
  change: (p: Product, n: number) => void;
  toggle: (id: number) => void;
  clear: () => void;
};
export const notice = create<{ msg: string }>(() => ({ msg: "" }));
let timer: ReturnType<typeof setTimeout>;
export function toast(msg: string) {
  notice.setState({ msg });
  clearTimeout(timer);
  timer = setTimeout(() => notice.setState({ msg: "" }), 1900);
}
export const useCart = create<State>()(
  persist(
    (set, get) => ({
      cart: {},
      likes: [],
      change: (p, n) => {
        if (p.rx) return;
        const cart = { ...get().cart },
          qty = Math.min(p.stock, Math.max(0, (cart[p.id] || 0) + n));
        if (qty) cart[p.id] = qty;
        else delete cart[p.id];
        set({ cart });
        toast(
          qty
            ? n > 0
              ? "Added to cart"
              : "Updated cart"
            : "Removed from cart",
        );
      },
      toggle: (id) =>
        set(({ likes }) => ({
          likes: likes.includes(id)
            ? likes.filter((x) => x !== id)
            : [...likes, id],
        })),
      clear: () => set({ cart: {} }),
    }),
    { name: "carevia", skipHydration: true },
  ),
);
export function totals(cart: State["cart"], pickup = false) {
  const items = products.filter((p) => cart[p.id] && !p.rx && p.stock),
    sum = (k: "price" | "mrp") =>
      items.reduce((n, p) => n + p[k] * cart[p.id], 0),
    sub = sum("mrp"),
    delivery = pickup || sum("price") >= 500 || !sub ? 0 : 49;
  return {
    items,
    sub,
    delivery,
    discount: sub - sum("price"),
    total: sum("price") + delivery,
    summary: items.map((p) => p.name + " x " + cart[p.id]).join(", "),
  };
}
