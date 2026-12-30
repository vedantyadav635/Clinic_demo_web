import { useTranslation } from "./language";
import Link from "next/link";
import { useState } from "react";
import {
  ArrowUpRight,
  Search,
  Stethoscope,
  ClipboardList,
  ShoppingBag,
  Compass,
  X,
} from "lucide-react";
import { nav, paths, doctors, products, categories, rates } from "@/data";
import { money } from "@/config/site-config";

const shortcuts = [8, 3, 5, 4];
const aliases = [
  "",
  "clinic consultation outpatient specialist",
  "hospital wards facilities nursing diagnostics",
  "doctor specialist physician",
  "fees prices rates cost tests diagnostics",
  "pharmacy store medicines shop",
  "location address hours whatsapp",
  "about",
  "appointment booking schedule consultation",
  "basket shopping cart",
];
const pages = nav.map((title, i) => ({
  title,
  href: paths[i],
  info: "Page",
  keywords: aliases[i] || "",
  icon: Compass,
  image: "",
}));
const entries = [
  ...pages,
  ...doctors.map((d) => ({
    title: d.name,
    info: d.dept + " · " + money(d.fee),
    href: "/doctors/" + d.id,
    keywords: d.dept + " doctor " + d.degree,
    icon: Stethoscope,
    image: "/images/profile.svg",
  })),
  ...categories.map((c) => ({
    title: c,
    info: "Pharmacy category",
    href: "/store?category=" + encodeURIComponent(c),
    keywords: "category pharmacy",
    icon: ShoppingBag,
    image: "",
  })),
  ...products.map((p) => ({
    title: p.name,
    info: p.brand + " · " + p.size + " · " + money(p.price),
    href: "/store/" + p.slug,
    keywords: p.brand + " " + p.category + " " + p.size,
    icon: ShoppingBag,
    image: "/images/p" + p.img + ".webp",
  })),
  ...rates.map((r) => ({
    title: r.name,
    info: "Demo rate · " + money(r.price),
    href: "/rate-list?q=" + encodeURIComponent(r.name),
    keywords: r.category + " price rate test fee",
    icon: ClipboardList,
    image: "",
  })),
];
const clean = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9\u0900-\u097f]+/g, " ")
    .trim();
function lookup(q: string, tr: (s:string)=>string) {
  const terms = q.split(" ");
  return entries
    .map((item) => {
      const title = clean(item.title);
      const text = title + " " + clean(item.keywords+" "+tr(item.title)+" "+tr(item.info));
      const score =
        title === q
          ? 100
          : title.startsWith(q)
            ? 80
            : title.includes(q)
              ? 60
              : terms.every((t) => text.includes(t))
                ? 20 + terms.filter((t) => title.includes(t)).length
                : 0;
      return { item, score };
    })
    .filter((r) => r.score)
    .sort((a, b) => b.score - a.score)
    .map((r) => r.item);
}
export function SiteSearch({ close }: { close: () => void }) {
  const tr = useTranslation();
  const [value, change] = useState(""),
    [limit, more] = useState(8);
  const q = clean(value);
  const results = q ? lookup(q,tr) : shortcuts.map((i) => pages[i]);
  function update(s: string) {
    change(s);
    more(8);
  }
  return (
    <div className="siteSearch">
      <div className="queryBox">
        <Search size={21} />
        <input
          aria-label={tr("Search site")}
          type="search"
          enterKeyHint="search"
          placeholder={tr("Doctors, tests or products")}
          value={value}
          onChange={(e) => update(e.target.value)}
          onKeyDown={(e) => {
            if (
              e.key === "Enter" &&
              !e.nativeEvent.isComposing &&
              q &&
              results.length
            ) {
              e.preventDefault();
              e.currentTarget
                .closest(".siteSearch")
                ?.querySelector<HTMLAnchorElement>(".matches a")
                ?.click();
            }
          }}
        />
        {value && (
          <button
            aria-label={tr("Clear search")}
            onClick={(e) => {
              update("");
              e.currentTarget.parentElement?.querySelector("input")?.focus();
            }}
          >
            <X size={17} />
          </button>
        )}
      </div>
      <small role="status">
        {q ? results.length + " " + tr(results.length === 1 ? "result" : "results") : tr("Quick links")}
      </small>
      <div className="matches" key={q}>
        {results
          .slice(0, limit)
          .map(({ title, href, info, image, icon: Icon }) => (
            <Link key={href} href={href} onClick={close} prefetch={false}>
              {image ? (
                <img alt="" src={image} />
              ) : (
                <span>
                  <Icon size={19} />
                </span>
              )}
              <div>
                {tr(title)}
                {q && <small>{tr(info)}</small>}
              </div>
              <ArrowUpRight size={17} />
            </Link>
          ))}
        {!results.length && (
          <p>
            {tr("No matches found. Try a specialty, product name or test such as ECG.")}
          </p>
        )}
        {limit < results.length && (
          <button className="chip" onClick={() => more(limit + 8)}>
            {tr("Show more results")}
          </button>
        )}
      </div>
    </div>
  );
}
