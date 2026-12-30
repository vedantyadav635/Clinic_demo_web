"use client";
import { useTranslation, LanguagePicker } from "./language";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, useRef } from "react";
import {
  MapPin,
  Clock3,
  Phone,
  Search,
  ShoppingCart,
  CalendarDays,
  Menu,
  X,
  Minus,
  MessageCircle,
  Ambulance,
  ArrowUp,
  ArrowUpRight,
  Mail,
} from "lucide-react";
import { MotionConfig, motion } from "framer-motion";
import { site, wa } from "@/config/site-config";
import { nav, paths, categories } from "@/data";
import { useCart, notice } from "@/store/cart-store";
import { flushSync } from "react-dom";
import { SiteSearch } from "./site-search";
import { Cart } from "./shop";
function Logo() {
  const tr = useTranslation();
  return (
    <Link href="/" className="logo row" aria-label={tr("Home")}>
      <img width="39" src={site.logo} alt="" />
    </Link>
  );
}
export function Whats() {
  return (
    <span className="whats">
      <MessageCircle size={27} />
      <Phone size={13} fill="currentColor" />
    </span>
  );
}
function Header({ path }: { path: string }) {
  const tr = useTranslation();
  const [modal, set] = useState(""),
    [chat, show] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  function openPanel(name: string) {
    const el = dialog.current;
    if (!el || el.open) return;
    flushSync(() => {
      show(false);
      set(name);
    });
    el.showModal();
    el.scrollTop = 0;
    if (name === "Search")
      el.querySelector("input")?.focus({ preventScroll: true });
  }
  function closePanel() {
    dialog.current?.close();
  }
  const count = Object.values(useCart().cart).reduce((a, b) => a + b, 0);
  const links = nav.slice(0, 7).map((n, i) => (
    <Link
      className={path === paths[i] ? "active" : ""}
      onClick={closePanel}
      key={n}
      href={paths[i]}
    >
      {tr(n)}
    </Link>
  ));
  const book = (
    <Link className="btn" href="/book-consultation" onClick={closePanel}>
      <CalendarDays />
      {tr("Book Consultation")}
    </Link>
  );
  return (
    <>
      {!["/", "/store", "/hospital", "/clinic", "/book-consultation"].includes(
        path,
      ) &&
        !path.startsWith("/doctors") && (
          <div className="strip">
            <div className="wrap row">
              <span>
                <Phone />
                {site.phone}
              </span>
              <span>
                <Clock3 />
                {tr(site.hours)}
              </span>
              <span>
                <MapPin />
                {tr(site.address)}
              </span>
              <a className="ml-auto" href={wa()}>
                <MessageCircle /> {tr("WhatsApp")}
              </a>
              <span>
                <Ambulance />
                {tr("Emergency · Demo only")}
              </span>
            </div>
          </div>
        )}
      <header data-page={path.split("/")[1]}>
        <div className="wrap row">
          <Logo />
          <nav>{links}</nav>
          <div className="row ml-auto">
            <LanguagePicker />
            <button
              aria-label={tr("Search")}
              type="button"
              aria-haspopup="dialog"
              aria-controls="header-panel"
              onClick={() => openPanel("Search")}
            >
              <Search />
            </button>
            <button
              aria-label={tr("Cart")}
              className="relative"
              type="button"
              aria-haspopup="dialog"
              aria-controls="header-panel"
              onClick={() => openPanel("Shopping cart")}
            >
              <ShoppingCart />
              <motion.b
                key={count}
                initial={{ scale: 0.7 }}
                animate={{ scale: 1 }}
              >
                {count}
              </motion.b>
            </button>
            {book}
            <button
              aria-label={tr("Menu")}
              className="menu"
              type="button"
              aria-haspopup="dialog"
              aria-controls="header-panel"
              onClick={() => openPanel("Menu")}
            >
              <Menu />
            </button>
          </div>
        </div>
      </header>
      <dialog
        id="header-panel"
        ref={dialog}
        aria-labelledby="panel-heading"
        className={
          "headerPanel " + (modal === "Search" ? "searchPanel" : "sidePanel")
        }
        onClose={() => set("")}
        onClick={(e) => {
          if (e.target === e.currentTarget) closePanel();
        }}
      >
        <div className="panelBody">
          <div className="panelHeading">
            <h2 id="panel-heading">{tr(modal)}</h2>
            <button type="button" aria-label={tr("Close")} onClick={closePanel}>
              <X />
            </button>
          </div>
          {modal === "Menu" ? (
            <div className="menuLinks">
              {links}
              <Link href="/about" onClick={closePanel}>
                {tr("About Us")}
              </Link>
              <Link href="/faq" onClick={closePanel}>
                {tr("FAQ")}
              </Link>
              {book}
            </div>
          ) : modal === "Shopping cart" ? (
            <Cart drawer close={closePanel} />
          ) : modal === "Search" ? (
            <SiteSearch close={closePanel} />
          ) : null}
        </div>
      </dialog>
      <div className="widget">
        {chat && (
          <div className="card stack">
            <strong className="row">
              {tr("How can we help you?")}
              <button aria-label={tr("Minimize")} onClick={() => show(false)}>
                <Minus />
              </button>
              <button aria-label={tr("Close")} onClick={() => show(false)}>
                <X />
              </button>
            </strong>
            <small>{tr("Demo number · Opens WhatsApp")}</small>
            {[
              "Book a Consultation",
              "Ask About Medicines",
              "Hospital Inquiry",
              "Ask About Rate List",
              "Order Inquiry",
              "General Inquiry",
            ].map((s) => (
              <a key={s} href={wa(s)}>
                {tr(s)} ↗
              </a>
            ))}
          </div>
        )}
        <button
          title={tr("How can we help you?")}
          aria-label={tr("WhatsApp")}
          onClick={() => show(!chat)}
        >
          <Whats />
        </button>
      </div>
    </>
  );
}
export default function Shell({ children }: { children: React.ReactNode }) {
  const tr = useTranslation();
  const path = usePathname(),
    msg = notice((s) => s.msg);
  useEffect(() => {
    useCart.persist.rehydrate();

  }, []);
  return (
    <MotionConfig reducedMotion="user">
      <Header key={path} path={path} />
      <main key={"page" + path}>{children}</main>
      <footer>
        <div className="mobileFooter">
          <Logo />
          <p>{tr("Clinic, hospital and pharmacy in one place.")}</p>
          <div className="footerContact">
            <span>
              <MapPin />
              {tr(site.address)}
            </span>
            <span>
              <Clock3 />
              {tr(site.hours)}
            </span>
            <span>
              <Phone />
              {site.phone} {tr("· Demo")}
            </span>
            <a href={wa()}>
              <MessageCircle />
              {tr("Chat on WhatsApp")}
            </a>
          </div>
          {["Care & appointments", "Pharmacy", "Help & information"].map(
            (name, i) => (
              <details key={name}>
                <summary>{tr(name)}</summary>
                <div>
                  {[
                    [1, 2, 3, 8, 4],
                    [5, 9],
                    [7, 6, 11, 12, 13, 14],
                  ][i].map((id) => (
                    <Link key={id} href={paths[id]}>
                      {tr(nav[id])}
                    </Link>
                  ))}
                  {i === 1 &&
                    categories.map((c) => (
                      <Link
                        key={c}
                        href={"/store?category=" + encodeURIComponent(c)}
                      >
                        {tr(c)}
                      </Link>
                    ))}
                </div>
              </details>
            ),
          )}
          <div className="row">
            {site.social.map((url) => (
              <a key={url} href={url}>
                {tr(url.split("/")[2].split(".")[0])} ↗
              </a>
            ))}
          </div>
          <span>{site.email}</span>
          <p>
            {tr("© 2026 · Fictional demonstration only. No medical advice or emergency services.")}
          </p>
        </div>
        <div className="wrap desktopFooter">
          <div className="footerGrid">
            <div className="footerBrand">
              <Logo />
              <p>
                {tr("Clinic visits, hospital services and pharmacy essentials in Maharashtra.")}
              </p>
              <a className="footerChat" href={wa()}>
                <Whats /> {tr("Chat on WhatsApp")}
              </a>
              <div className="footerSocial">
                {site.social.map((url) => (
                  <a href={url} key={url}>
                    {tr(url.split("/")[2].split(".")[0])} <ArrowUpRight size={14} />
                  </a>
                ))}
              </div>
            </div>
            <div className="footerGroup">
              <h3>{tr("Healthcare")}</h3>
              {[1, 2, 3, 4, 8].map((i) => (
                <Link key={i} href={paths[i]}>
                  {tr(nav[i])}
                </Link>
              ))}
            </div>
            <div className="footerGroup">
              <h3>{tr("Pharmacy")}</h3>
              <div className="footerCategories">
                {categories.map((c) => (
                  <Link
                    key={c}
                    href={"/store?category=" + encodeURIComponent(c)}
                  >
                    {tr(c)}
                  </Link>
                ))}
              </div>
            </div>
            <div className="footerGroup footerDetails">
              <h3>{tr("Contact & hours")}</h3>
              {[MapPin, Clock3, Phone, Mail].map((Icon, i) => (
                <span key={i}>
                  <Icon size={17} />
                  {tr([site.address, site.hours, site.phone, site.email][i])}
                </span>
              ))}
              <Link href="/contact">
                {tr("Get in touch")} <ArrowUpRight size={16} />
              </Link>
            </div>
          </div>
          <div className="footerEnd">
            <div>
              © 2026
              <small>{tr("Demo only. No medical advice or emergency services.")}</small>
            </div>
            <div className="footerUtility">
              {[7, 5, 9, 11, 12, 13, 14].map((i) => (
                <Link key={i} href={paths[i]}>
                  {tr(nav[i])}
                </Link>
              ))}
            </div>
            <button
              aria-label={tr("Back to top")}
              title={tr("Back to top")}
              onClick={() =>
                window.scrollTo({
                  top: 0,
                  behavior: window.matchMedia(
                    "(prefers-reduced-motion: reduce)",
                  ).matches
                    ? "instant"
                    : "smooth",
                })
              }
            >
              <ArrowUp size={19} />
            </button>
          </div>
        </div>
      </footer>
      {msg && (
        <div role="status" className="toast">
          {tr(msg)}
        </div>
      )}
    </MotionConfig>
  );
}
