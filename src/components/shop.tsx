import { useLanguage, useTranslation } from "./language";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Heart,
  ShoppingBag,
  LayoutGrid,
  List,
  SlidersHorizontal,
  Trash2,
  Eye,
  ArrowRight,
  Search,
  MapPin,
} from "lucide-react";
import { products, Product, categories } from "@/data";
import { money, wa } from "@/config/site-config";
import { useCart, totals } from "@/store/cart-store";
import { Dialog } from "./ui/dialog";
export const pic = (p: Product) => "/images/p" + p.img + ".webp";
function Buy({ p }: { p: Product }) {
  const tr = useTranslation();
  const { cart, change } = useCart(),
    n = cart[p.id] || 0;
  return p.rx ? (
    <a className="btn" href={wa(p.name + " prescription inquiry")}>
      {tr("Rx · Inquire")}
    </a>
  ) : n ? (
    <div className="row qty">
      <button aria-label={tr("Decrease")} onClick={() => change(p, -1)}>
        −
      </button>
      {n}
      <button
        aria-label={tr("Increase")}
        disabled={n >= p.stock}
        onClick={() => change(p, 1)}
      >
        +
      </button>
    </div>
  ) : (
    <button className="btn" disabled={!p.stock} onClick={() => change(p, 1)}>
      {tr("Add to cart")}
    </button>
  );
}
function Price({ p }: { p: Product }) {
  const tr = useTranslation();
  return (
    <>
      <small>
        {p.brand} · {tr(p.size)}
      </small>
      <strong>
        {money(p.price)} <del>{tr("MRP")} {money(p.mrp)}</del>{" "}
        <em>{p.discount}{tr("% off")}</em>
      </strong>
      <small>
        {tr(p.rx ? "Prescription required" : p.stock ? "In stock" : "Sold out")}
      </small>
    </>
  );
}
export function Grid({
  items,
  list = false,
}: {
  items: Product[];
  list?: boolean;
}) {
  const tr = useTranslation();
  const { likes, toggle } = useCart(),
    [quick, set] = useState<Product>();
  return (
    <div className={"products " + (list ? "list" : "")}>
      {items.map((p) => (
        <article className="card stack relative" key={p.id}>
          <button
            className="absolute top-3 right-3"
            aria-label={tr("Wishlist")}
            aria-pressed={likes.includes(p.id)}
            onClick={() => toggle(p.id)}
          >
            <Heart fill={likes.includes(p.id) ? "coral" : "white"} />
          </button>
          <button
            className="absolute top-3 left-3"
            aria-label={tr("Quick view")}
            onClick={() => set(p)}
          >
            <Eye />
          </button>
          <Link href={"/store/" + p.slug}>
            <img loading="lazy" src={pic(p)} alt={tr(p.name)} />
            <b>{tr(p.name)}</b>
          </Link>
          <Price p={p} />
          <Buy p={p} />
        </article>
      ))}
      {quick && (
        <Dialog title={tr(quick.name)} center close={() => set(undefined)}>
          <img
            className="h-44 object-contain"
            src={pic(quick)}
            alt={tr(quick.name)}
          />
          <Price p={quick} />
          {<Description product={quick} />}
          <Buy p={quick} />
          <Link href={"/store/" + quick.slug}>{tr("Full details →")}</Link>
        </Dialog>
      )}
    </div>
  );
}
export function Detail({ p }: { p: Product }) {
  const tr = useTranslation();
  const router = useRouter(),
    { change, cart } = useCart(),
    [zoom, set] = useState(1);
  return (
    <>
      <div className="split">
        <div>
          <button
            aria-label={tr("Toggle zoom")}
            className="gallery"
            onClick={() => set(zoom === 1 ? 1.6 : 1)}
          >
            <img
              style={{ transform: "scale(" + zoom + ")" }}
              src={pic(p)}
              alt={tr(p.name)}
            />
          </button>
          <div className="row">
            {[1, 1.6].map((n) => (
              <button key={n} onClick={() => set(n)}>
                <img
                  className="h-16 w-16 rounded-lg border border-slate-200"
                  style={{ objectFit: n === 1 ? "contain" : "cover" }}
                  src={pic(p)}
                  alt=""
                />
                {tr(n === 1 ? "Full pack" : "Label detail")}
              </button>
            ))}
          </div>
        </div>
        <div className="stack">
          <h1>{tr(p.name)}</h1>
          <Price p={p} />
          <p>{<Description product={p} />}</p>{tr("Manufacturer ·")} {p.manufacturer}
          <br />
          {tr("Storage ·")} {tr(p.storage)}
          <small>
            {tr("Demo packaging only.")}{" "}
            {tr(p.rx
              ? "Prescription required. Inquiry only."
              : "No prescription flag.")}
          </small>
          <a href={wa("Availability of " + p.name)}>{tr("WhatsApp inquiry ↗")}</a>
          <div className="row purchase">
            <Buy p={p} />
            {!p.rx && !!p.stock && (
              <button
                className="btn outlineBtn"
                onClick={() => {
                  if (!cart[p.id]) change(p, 1);
                  router.push("/checkout");
                }}
              >
                {tr("Buy now")}
              </button>
            )}
          </div>
        </div>
      </div>
      <h2>{tr("Related products")}</h2>
      <Grid
        items={products.filter(
          (x) => x.category === p.category && x.id !== p.id,
        )}
      />
      <h2>{tr("Frequently bought together")}</h2>
      <Grid
        items={products
          .filter((x) => x.category !== p.category && !x.rx)
          .slice(0, 4)}
      />
    </>
  );
}
export function Shop({ category }: { category: string }) {
  const tr = useTranslation();
  const [cat, C] = useState(category),
    [brand, B] = useState(""),
    [q, Q] = useState(""),
    [price, P] = useState(4500),
    [stock, S] = useState(false),
    [rx, R] = useState(""),
    [discount, D] = useState(0),
    [list, L] = useState(false),
    [drawer, F] = useState(false),
    [limit, N] = useState(12),
    [sort, T] = useState(""),
    [fav, H] = useState(false),
    { likes } = useCart();
  const matches = products.filter((p) =>
    (p.name + " " + p.brand + " " + p.category+" "+tr(p.name)+" "+tr(p.category))
      .toLowerCase()
      .includes(q.trim().toLowerCase()),
  );
  const items = matches
    .filter(
      (p) =>
        (!cat || p.category === cat) &&
        (!brand || brand === p.brand) &&
        p.price <= price &&
        p.discount >= discount &&
        (!stock || p.stock) &&
        (!fav || likes.includes(p.id)) &&
        (!rx || p.rx === (rx === "Required")),
    )
    .sort((a, b) =>
      sort === "Lowest price"
        ? a.price - b.price
        : sort === "Highest price"
          ? b.price - a.price
          : sort === "Highest discount"
            ? b.discount - a.discount
            : sort === "New arrivals"
              ? b.id - a.id
              : 0,
    );
  function reset() {
    C("");
    B("");
    P(4500);
    S(false);
    D(0);
    R("");
    Q("");
    H(false);
    T("Relevance");
    N(12);
  }
  const browsing = !(
    cat ||
    brand ||
    q ||
    rx ||
    discount ||
    fav ||
    stock ||
    price < 4500 ||
    (sort && sort !== "Relevance")
  );
  function reveal() {
    document.getElementById("catalog")?.scrollIntoView({ block: "start" });
  }
  function selectCategory(c: string) {
    reset();
    C(c);
    window.requestAnimationFrame(reveal);
  }
  const filters = (
    <div className="stack">
      {[
        categories,
        Array.from(new Set(products.map((p) => p.brand))),
        ["Required", "Not required"],
      ].map((xs, i) => (
        <label key={i}>
          {tr(["Category", "Brand", "Prescription"][i])}
          <select
            value={[cat, brand, rx][i]}
            onChange={(e) => [C, B, R][i](e.target.value)}
          >
            <option value="">{tr("All")}</option>
            {xs.map((x) => (
              <option key={x} value={x}>{tr(x)}</option>
            ))}
          </select>
        </label>
      ))}
      <label>
        {tr("Up to")} {money(price)}
        <input
          type="range"
          max="4500"
          value={price}
          onChange={(e) => P(+e.target.value)}
        />
      </label>
      <label>
        {tr("Minimum discount")} {discount}%
        <input
          type="range"
          max="25"
          step="5"
          value={discount}
          onChange={(e) => D(+e.target.value)}
        />
      </label>
      <label>
        <input type="checkbox" checked={stock} onChange={() => S(!stock)} /> {tr("In stock")}
      </label>
      <button onClick={reset}>{tr("Reset filters")}</button>
    </div>
  );
  return (
    <>
      <div className="marketBar">
        <b>{tr("Pharmacy")}</b>
        <span>
          <MapPin size={18} /> {tr("Maharashtra")}
        </span>
        <div className="marketSearch">
          <select
            aria-label={tr("Shop by category")}
            value={cat}
            onChange={(e) => C(e.target.value)}
          >
            <option value="">{tr("All categories")}</option>
            {categories.map((c) => (
              <option key={c} value={c}>{tr(c)}</option>
            ))}
          </select>
          <input
            type="search"
            list="suggest"
            placeholder={tr("Search pharmacy")}
            value={q}
            onChange={(e) => Q(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") reveal();
            }}
          />
          <button aria-label={tr("Show results")} onClick={reveal}>
            <Search size={20} />
          </button>
        </div>
        <button
          aria-label={tr("Saved products")}
          aria-pressed={fav}
          onClick={() => {
            H(!fav);
            requestAnimationFrame(reveal);
          }}
        >
          <Heart fill={fav ? "coral" : "none"} />
        </button>
      </div>
      <datalist id="suggest">
        {matches.slice(0, 6).map((p) => (
          <option key={p.id} value={p.name}>{tr(p.name)}</option>
        ))}
      </datalist>
      <div className="marketNav">
        <button onClick={() => selectCategory("")}>{tr("All products")}</button>
        <button
          onClick={() => {
            reset();
            P(499);
          }}
        >
          {tr("Under ₹500")}
        </button>
        <button
          onClick={() => {
            reset();
            T("New arrivals");
          }}
        >
          {tr("New arrivals")}
        </button>
        <button
          onClick={() => {
            reset();
            D(20);
          }}
        >
          {tr("20% off or more")}
        </button>
        {[2, 1, 4, 3, 5].map((i) => (
          <button key={i} onClick={() => selectCategory(categories[i])}>
            {tr(categories[i])}
          </button>
        ))}
      </div>
      {browsing && (
        <>
          <div className="marketHero">
            <div>
              <h1>
                {tr("Healthcare made")}
                <br />
                {tr("simple, from")}
                <br />
                {tr("home.")}
              </h1>
              <p>
                {tr("Shop everyday essentials, supplements and devices. Free demo delivery from ₹500.")}
              </p>
              <button onClick={reveal}>
                {tr("Shop all")} <ArrowRight size={18} />
              </button>
            </div>
            <img
              alt={tr("Pharmacist holding two medicine packs")}
              src="/images/pharmacist.webp"
              fetchPriority="high"
            />
          </div>
          <div className="marketTiles">
            {[0, 1, 5, 2, 7, 3, 4, 6, 8, 9].map((i) => (
              <button key={i} onClick={() => selectCategory(categories[i])}>
                <span>
                  <img src={pic(products[i])} alt="" />
                </span>
                {
                  tr([
                    "Medicines",
                    "Vitamins",
                    "Personal care",
                    "Baby care",
                    "Devices",
                    "First aid",
                    "Diabetes care",
                    "Skin & hair",
                    "Wellness",
                    "Hygiene",
                  ][i])
                }
              </button>
            ))}
          </div>
        </>
      )}
      <div id="catalog" className="stack">
        <div className="catalogTools">
          <h2>
            {tr(browsing
              ? "Featured this month"
              : fav
                ? "Saved products"
                : cat || "Search results")}
          </h2>
          <div className="row flex-wrap">
            <button
              className="chip"
              aria-label={tr("Filters")}
              onClick={() => F(true)}
            >
              <SlidersHorizontal size={16} /> {tr("Filters")}
            </button>
            {items.length} {tr("products")}
            <select
              value={sort}
              aria-label={tr("Sort")}
              style={{ width: "auto" }}
              onChange={(e) => T(e.target.value)}
            >
              {[
                "Relevance",
                "Lowest price",
                "Highest price",
                "Highest discount",
                "New arrivals",
              ].map((s) => (
                <option key={s} value={s}>{tr(s)}</option>
              ))}
            </select>
            <button aria-label={tr("Change layout")} onClick={() => L(!list)}>
              {list ? <LayoutGrid /> : <List />}
            </button>
          </div>
        </div>
        {!browsing && (
          <button className="self-start" onClick={reset}>
            {tr("Clear filters ×")}
          </button>
        )}
        {items.length ? (
          <Grid items={items.slice(0, limit)} list={list} />
        ) : (
          <button onClick={reset}>{tr("No results · Clear filters")}</button>
        )}
        {items.length > limit && (
          <button className="btn" onClick={() => N(limit + 12)}>
            {tr("Load more")}
          </button>
        )}
      </div>
      {browsing && (
        <>
          <div className="promos">
            {[
              "Ask about a medicine",
              "Find your specialist",
              "Compare visit fees",
            ].map((label, i) => (
              <Link
                key={label}
                href={[wa("Pharmacy inquiry"), "/doctors", "/rate-list"][i]}
              >
                <h3>{tr(label)}</h3>
                <img
                  src={
                    [
                      "/images/pharmacist.webp",
                      "/images/profile.svg",
                      "/images/13.webp",
                    ][i]
                  }
                  alt=""
                />
                <span>{tr("Explore ↗")}</span>
              </Link>
            ))}
          </div>
          <div className="brandRow">
            <h2>{tr("Shop by brand")}</h2>
            {products.slice(0, 8).map((p) => (
              <button
                key={p.brand}
                onClick={() => {
                  B(p.brand);
                  requestAnimationFrame(reveal);
                }}
              >
                {p.brand}
              </button>
            ))}
          </div>
          <div className="split spotlight">
            <img src={pic(products[1])} alt={tr("Vitamin C")} />
            <div className="stack">
              <small>{tr("Product spotlight")}</small>
              <h2>{tr(products[1].name)}</h2>
              <Price p={products[1]} />
              <p>{<Description product={products[1]} />}</p>
              <Buy p={products[1]} />
            </div>
          </div>
        </>
      )}
      {drawer && (
        <Dialog title={tr("Filters")} close={() => F(false)}>
          {filters}
          <button className="btn" onClick={() => F(false)}>
            {tr("Show")} {items.length} {tr("products")}
          </button>
        </Dialog>
      )}
    </>
  );
}
export function Cart({
  drawer,
  close,
  review,
  pickup,
}: {
  drawer?: boolean;
  close?: () => void;
  review?: boolean;
  pickup?: boolean;
}) {
  const tr = useTranslation();
  const { cart, change, clear } = useCart(),
    { items, sub, discount, total, delivery, summary } = totals(cart, pickup);
  return !items.length ? (
    <div className="stack items-center">
      <ShoppingBag size={64} />
      {tr("Your cart is empty")}
      <Link className="btn" onClick={close} href="/store">
        {tr("Explore pharmacy")}
      </Link>
    </div>
  ) : (
    <div className="stack">
      {items.map((p) => (
        <div
          className="row flex-wrap border-b border-slate-200 pb-3"
          key={p.id}
        >
          <img width="45" src={pic(p)} alt="" />
          {tr(p.name)} × {cart[p.id]} <b>{money(p.price * cart[p.id])}</b>
          {!review && (
            <>
              <Buy p={p} />
              <button
                aria-label={tr("Remove")}
                onClick={() => change(p, -cart[p.id])}
              >
                <Trash2 />
              </button>
            </>
          )}
        </div>
      ))}
      <p>
        {tr("Subtotal")} {money(sub)} {tr("· Discount −")}{money(discount)} {tr("· Delivery")}{" "}
        {money(delivery)}
      </p>
      <strong>{tr("Total")} {money(total)}</strong>
      {!review && (
        <>
          <Link className="btn" href="/checkout" onClick={close}>
            {tr("Proceed to checkout")}
          </Link>
          {drawer && (
            <Link href="/cart" onClick={close}>
              {tr("View cart")}
            </Link>
          )}
          <Link onClick={close} href="/store">
            {tr("Continue shopping")}
          </Link>
          <button onClick={clear}>{tr("Clear cart")}</button>
        </>
      )}
      <a href={wa("Order: " + summary + " · " + money(total))}>
        {tr("Inquire on WhatsApp ↗")}
      </a>
    </div>
  );
}

function Description({ product }: { product: Product }) {
  const tr = useTranslation();
  const { language } = useLanguage();
  if (language === "en") return product.description;
  return <>{product.brand} {tr(product.name)} · {tr(product.category)} · {tr("Sealed packs")} {tr(product.size)}</>;
}
