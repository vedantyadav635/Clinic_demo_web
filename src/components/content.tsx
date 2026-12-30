"use client";
import { useTranslation } from "./language";
import Link from "next/link";
import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  ArrowUpRight,
  CalendarDays,
  ShoppingBag,
  ShieldCheck,
  Stethoscope,
  Hospital,
  Pill,
  ClipboardList,
  Clock3,
  HeartHandshake,
  MessageCircle,
} from "lucide-react";
import { motion } from "framer-motion";
import { site, wa, money } from "@/config/site-config";
import { categories, products, doctors } from "@/data";
import { Cart, Grid, Shop, Detail, pic } from "./shop";
import Flow from "./flow";
import { Contact, ServiceIntro, Facilities } from "./care";
import { Rates } from "./rates";

const booking = "/book-consultation";
function Hero() {
  const tr = useTranslation();
  return (
    <>
      <div className="hero">
        <motion.div
          className="copy"
          initial={{ opacity: 0.75, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h1>
            {tr("Complete")} <strong>{tr("Medical")}</strong>
            <br />
            {tr("and")} <strong>{tr("Hospital Care")}</strong>
            <br />
            {tr("Closer to You")}
          </h1>
          <p>
            {tr("Book a clinic visit, explore hospital services and shop pharmacy essentials in one place.")}
          </p>
          <Link className="btn" href={booking}>
            {tr("Book an Appointment")}
          </Link>
          <div className="facts">
            <Link href="/doctors">
              <b>0{doctors.length}</b>{tr("Specialties")}
            </Link>
            <Link href="/rate-list">
              <b>{money(doctors[0].fee)}</b>{tr("Demo visit fee")}
            </Link>
            <Link href="/store">
              <b>{products.length}</b>{tr("Pharmacy items")}
            </Link>
          </div>
        </motion.div>
        <div className="visual">
          <svg viewBox="0 0 400 400" aria-hidden="true">
            <circle cx="200" cy="200" r="184" fill="#143e38" />
            <circle
              cx="200"
              cy="200"
              r="187"
              fill="none"
              stroke="#61a294"
              strokeWidth="20"
              strokeLinecap="round"
              strokeDasharray="270 318"
              transform="rotate(-50 200 200)"
            />
          </svg>
          <img
            src="/images/physician.webp"
            fetchPriority="high"
            alt={tr("Doctor wearing a white coat and stethoscope")}
          />
        </div>
      </div>
      <div className="quick">
        <Link href="/doctors" className="profiles">
          <ArrowUpRight />
          <h3>
            {tr("Meet our")}
            <br /> {tr("doctors")}
          </h3>
          <div className="avatars">
            {[0, 3, 2].map((i) => (
              <img key={i} src="/images/profile.svg" alt="" />
            ))}
          </div>
          <small>{tr("Explore all")} {doctors.length} {tr("profiles")}</small>
        </Link>
        <Link href="/store" className="quickShop">
          <span>{tr("Pharmacy")}</span>
          <h3>
            {tr("Shop health")}
            <br /> {tr("essentials")}
          </h3>
          <div className="avatars">
            <Pill />
            <ShoppingBag />
            <HeartHandshake />
          </div>
        </Link>
        <Link href={wa("Consultation inquiry")} className="connect">
          <h3>
            {tr("Connect with")}
            <br /> {tr("our care team")}
          </h3>
          <span className="btn">{tr("WhatsApp Us")}</span>
        </Link>
        <Link href="/clinic" className="consult">
          <img src="/images/13.webp" alt={tr("Explore clinic consultations")} />
          <ArrowUpRight />
        </Link>
      </div>
      <div className="careLinks">
        {[Stethoscope, Hospital, Pill, ClipboardList, CalendarDays].map(
          (Icon, i) => (
            <Link
              key={i}
              href={
                ["/clinic", "/hospital", "/store", "/rate-list", booking][i]
              }
            >
              <Icon />
              {
                tr(["Clinic", "Hospital", "Pharmacy", "Rate List", "Appointments"][
                  i
                ])
              }
            </Link>
          ),
        )}
      </div>
    </>
  );
}
function Section({
  className,
  title,
  children,
  href,
}: {
  className?: string;
  title: string;
  children: React.ReactNode;
  href?: string;
}) {
  const tr = useTranslation();
  return (
    <motion.section
      className={className}
      initial={{ y: 14 }}
      whileInView={{ y: 0 }}
      viewport={{ once: true }}
    >
      <div className="row justify-between">
        <h2>{tr(title)}</h2>
        {href && (
          <Link href={href}>
            {tr("View all")} {tr(href === "/store" ? "products" : "")} →
          </Link>
        )}
      </div>
      {children}
    </motion.section>
  );
}
function Services() {
  const tr = useTranslation();
  return (
    <div className="bento">
      {[
        "Clinic consultations",
        "Hospital facilities",
        "Pharmacy & wellness",
        "Diagnostic services",
        "Preventive healthcare",
        "Specialist consultations",
      ].map((title, i) => (
        <Link
          key={title}
          href={
            [
              "/clinic",
              "/hospital",
              "/store",
              "/rate-list",
              "/rate-list",
              "/doctors",
            ][i]
          }
        >
          <img
            loading="lazy"
            alt=""
            src={"/images/" + [13, 9, 10, 11, 15, 14][i] + ".webp"}
          />
          <span>{tr(title)} ↗</span>
        </Link>
      ))}
    </div>
  );
}
function Doctors() {
  const tr = useTranslation();
  const [dept, filter] = useState("");
  return (
    <>
      <p>
        {tr("Fictional profiles, qualifications and availability for demonstration.")}
      </p>
      <div className="departmentBar">
        <button aria-pressed={!dept} onClick={() => filter("")}>
          {tr("All specialties")}
        </button>
        {doctors.map((d) => (
          <button
            aria-pressed={dept === d.dept}
            key={d.id}
            onClick={() => filter(d.dept)}
          >
            {tr(d.dept)}
          </button>
        ))}
      </div>
      <div className="tiles">
        {doctors
          .filter((d) => !dept || d.dept === dept)
          .map((d) => (
            <div key={d.id} className="card stack">
              <img
                loading="lazy"
                className="rounded-xl w-full"
                src="/images/profile.svg"
                alt={d.name}
              />
              <h3>{d.name}</h3>
              <small>{tr("Sample doctor registration number")} · {d.registrationNumber}</small>
              <b>
                {tr(d.dept)} <span className="visitFee">· {money(d.fee)}</span>
              </b>
              <span>
                {d.degree} · {d.years} {tr("years")}
                <span className="experienceSuffix"> {tr("of experience")}</span>
              </span>
              <small>
                {tr("Mon – Sat")}<span className="timeDivider"> · </span>
                <span className="timesLine">{d.slots.join(" / ")}</span>
              </small>
              <Link href={"/doctors/" + d.id}>{tr("View profile →")}</Link>
              <Link className="btn" href={booking + "?doctor=" + d.id}>
                <span>
                  {tr("Book")}<span className="experienceSuffix"> {tr("appointment")}</span>
                  <span className="bookingFee"> · {money(d.fee)}</span>
                </span>
              </Link>
            </div>
          ))}
      </div>
    </>
  );
}
function FAQ() {
  const tr = useTranslation();
  return (
    <>
      {[
        [
          "How do I book?",
          "Choose a department, doctor and time in Book Consultation. Only a demo reference is saved.",
        ],
        [
          "What does a consultation cost?",
          "Sample rates start at ₹300 for general medicine and ₹600 for specialists.",
        ],
        [
          "Where can I find products?",
          "Use the pharmacy search or browse by category.",
        ],
        [
          "Do I need a prescription?",
          "Items marked Rx require an inquiry and cannot be checked out.",
        ],
        ["When are you open?", tr(site.hours) + " " + tr("(sample hours)")],
        [
          "How can I pay?",
          "Choose demo online payment, cash on delivery or payment at pickup. No money is collected.",
        ],
        [
          "How do I ask about an order?",
          "Open your cart and select Inquire on WhatsApp to review a draft message.",
        ],
      ].map(([q, a]) => (
        <details key={q}>
          <summary>{tr(q)}</summary>
          <p>{tr(a)}</p>
        </details>
      ))}
    </>
  );
}
function Benefits() {
  const tr = useTranslation();
  return (
    <Section className="reasons" title={tr("Why choose us?")}>
      <div className="tiles">
        {[
          "Seven departments in one place",
          "Transparent service prices",
          "Integrated pharmacy",
          "Simple appointment booking",
          "Choose a time that suits you",
          "Direct WhatsApp assistance",
        ].map((s, i) => {
          const Icon = [
            Hospital,
            ShieldCheck,
            Pill,
            CalendarDays,
            Clock3,
            HeartHandshake,
          ][i];
          return (
            <a
              className="card row"
              key={s}
              href={
                ["/clinic", "/rate-list", "/store", booking, "/doctors", wa()][
                  i
                ]
              }
            >
              <Icon />
              <span>{tr(s)}</span>
              <ArrowUpRight className="mobileExtra" aria-hidden="true" />
            </a>
          );
        })}
      </div>
    </Section>
  );
}
function Steps() {
  const tr = useTranslation();
  return (
    <>
      <Section className="process" title={tr("How it works")}>
        <div className="tiles">
          {[
            "Choose your service",
            "Book a visit or shop pharmacy",
            "Visit the facility or contact us",
          ].map((s, i) => (
            <div className="banner" key={s}>
              <span>0{i + 1}</span>
              <div>
                <h3>{tr(s)}</h3>
                <p className="mobileExtra">
                  {
                    tr([
                      "Compare departments, doctors and fees.",
                      "Pick a time or add essentials to your cart.",
                      "Check opening hours or ask a question on WhatsApp.",
                    ][i])
                  }
                </p>
              </div>
            </div>
          ))}
        </div>
      </Section>
      <div className="mobileExtra processActions">
        <Link className="btn" href={booking}>
          {tr("Book a visit")}
        </Link>
        <Link className="btn outlineBtn" href="/store">
          {tr("Shop pharmacy")}
        </Link>
      </div>
    </>
  );
}
function Stories() {
  const tr = useTranslation();
  const [review, set] = useState(0);
  return (
    <Section title={tr("Patient stories")}>
      <div className="banner stack">
        <MessageCircle />
        <small>{tr("Fictional demo review ·")} {review + 1}/3</small>
        <motion.h3 key={review} initial={{ x: 10 }} animate={{ x: 0 }}>
          {
            tr([
              "“I could compare fees before choosing a doctor.” — Tara",
              "“Finding the pickup option was easy.” — Jay",
              "“I found the clinic hours and available slots together.” — Asha",
            ][review])
          }
        </motion.h3>
        <div className="row">
          <button aria-label={tr("Previous")} onClick={() => set((review + 2) % 3)}>
            ←
          </button>
          <button aria-label={tr("Next")} onClick={() => set((review + 1) % 3)}>
            →
          </button>
        </div>
      </div>
    </Section>
  );
}
function Home() {
  const tr = useTranslation();
  return (
    <>
      <Hero />
      <div className="wrap">
        <Section title={tr("Shop by category")} href="/store">
          <div className="categories">
            {categories.map((c, i) => (
              <Link key={c} href={"/store?category=" + encodeURIComponent(c)}>
                <img alt="" loading="lazy" src={pic(products[i])} />
                {tr(c)}
              </Link>
            ))}
          </div>
        </Section>
        <Section title={tr("Featured products")} href="/store">
          <Grid items={products.slice(0, 8)} />
        </Section>
        <Section title={tr("Frequently asked questions")}>
          <FAQ />
        </Section>
        <Contact />
      </div>
    </>
  );
}
function RateResults() {
  const q = useSearchParams().get("q") || "";
  return <Rates key={q} initial={q} />;
}
function Query({ book }: { book: boolean }) {
  const q = useSearchParams();
  return book ? (
    <Flow
      book
      id={/^[0-6]$/.test(q.get("doctor") || "") ? q.get("doctor")! : undefined}
    />
  ) : (
    <Shop key={q.toString()} category={q.get("category") || ""} />
  );
}
export default function Content({
  path: [page, id],
  title,
}: {
  path: string[];
  title: string;
}) {
  const tr = useTranslation();
  if (!page) return <Home />;
  if (page === "contact")
    return (
      <div className="contactPage">
        <Contact standalone />
      </div>
    );
  if (page === "doctors")
    return (
      <div className={id ? "workspace profileFirst" : "workspace listFirst"}>
        <Flow key={id} book id={id} />
      </div>
    );
  if (page === "clinic" || page === "hospital")
    return (
      <div className="wrap inner servicesPage">
        <ServiceIntro hospital={page === "hospital"} />
        <div id="explore" className="careSection">
          <h2>
            {tr(page === "clinic" ? "Clinic specialists" : "Hospital facilities")}
          </h2>
          {page === "clinic" ? (
            <div className="clinicDoctors">
              <Doctors />
            </div>
          ) : (
            <>
              <p>
                {tr("Explore sample facilities. This demo provides no emergency services.")}
              </p>
              <Facilities />
            </>
          )}
        </div>
        <div id="fees" className="careSection">
          <h2>
            {tr(page === "clinic"
              ? "Care and consultation rates"
              : "Hospital charges")}
          </h2>
          <Rates preview hospital={page === "hospital"} />
        </div>
        <Contact
          initial={page === "clinic" ? "Appointments" : "Hospital visits"}
        />
      </div>
    );
  return (
    <div
      className={
        "wrap inner " +
        (page === "store"
          ? "market"
          : page === "book-consultation"
            ? "workspace"
            : "")
      }
    >
      {!["store", "book-consultation", "checkout"].includes(page) && (
        <div className="pageTitle">
          <div>
            <Link href="/">{tr("Home")}</Link> / {tr(title)}
            <h1>{tr(title)}</h1>
          </div>
          <img
            alt=""
            src={
              "/images/" +
              ({
                clinic: 13,
                hospital: 9,
                doctors: 14,
                about: 13,
                contact: 14,
                "rate-list": 11,
                cart: 10,
              }[page] ?? "exterior") +
              ".webp"
            }
          />
        </div>
      )}
      {page === "store" && id ? (
        <Detail p={products.find((p) => p.slug === id)!} />
      ) : page === "store" || page === "book-consultation" ? (
        <Suspense>
          <Query book={page !== "store"} />
        </Suspense>
      ) : page === "checkout" ? (
        <Flow book={false} />
      ) : page === "cart" ? (
        <Cart />
      ) : page === "rate-list" ? (
        <Suspense fallback={<Rates />}>
          <RateResults />
        </Suspense>
      ) : page === "faq" ? (
        <>
          <FAQ />
          <Steps />
        </>
      ) : page === "about" ? (
        <>
          <p>
            {tr("This is a fictional Maharashtra healthcare centre bringing outpatient consultations, hospital facilities and pharmacy shopping together.")}
          </p>
          <Services />
          <Benefits />
          <Stories />
          <Contact />
          <p>{tr("Sample registration certificate number")} · {site.registrationCertificate}</p>
          <Link href="/patient-rights-grievances">{tr("Patient Rights & Grievances")}</Link>
        </>
      ) : page === "patient-rights-grievances" ? (
        <article className="card stack">
          <h2>{tr("Your care and choices")}</h2>
          <p>{tr("Expect respectful care and privacy. Ask for an explanation of your options, risks and costs in your language before you consent.")}</p>
          <p>{tr("You can ask for a second opinion, copies of your records and an itemised bill.")}</p>
          <h2>{tr("How to raise a concern")}</h2>
          <p>{tr("Contact the hospital reception or grievance officer. Describe what happened, when and where, and what would resolve it.")}</p>
          <p>{tr("Ask for a reference number and a reply date. If the issue remains unresolved, share your reference with the hospital administrator and request a review.")}</p>
          <strong>{tr("This demo cannot receive complaints. Do not share personal or medical information here.")}</strong>
        </article>
      ) : page === "privacy-policy" ? (
        <p>
          {tr("The cart, saved items and anonymous booking references stay in browser storage until you clear site data. Use fictional details only. WhatsApp links open an external service with inquiry text, which can include selected products. Review before sending.")}
        </p>
      ) : (
        <p>
          {tr("For demonstration only. All prices, photos, availability and profiles are illustrative. No orders, payments or appointments are fulfilled. Nothing here constitutes medical advice.")}
        </p>
      )}
    </div>
  );
}
