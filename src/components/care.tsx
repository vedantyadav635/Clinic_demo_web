import Link from "next/link";
import { useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  Clock3,
  Mail,
  MapPin,
  Phone,
  MessageCircle,
  Stethoscope,
  Hospital,
  ClipboardList,
  Plus,
} from "lucide-react";
import { site, wa, money } from "@/config/site-config";
import { rates } from "@/data";
import { Dialog } from "./ui/dialog";

const topics = [
  "Appointments",
  "Hospital visits",
  "Pharmacy orders",
  "Fees and rates",
  "General inquiry",
];
export function Contact({
  standalone = false,
  initial = "General inquiry",
}: {
  standalone?: boolean;
  initial?: string;
}) {
  const [topic, choose] = useState(initial);
  const Heading = standalone ? "h1" : "h2";
  return (
    <div className="contactPanel" id="contact">
      <div className="contactBody">
        <Heading>Get in touch</Heading>
        <p>
          Choose a topic to start a WhatsApp inquiry, or book a visit directly.
        </p>
        <div className="contactInfo">
          {[MapPin, Clock3, Phone, Mail].map((Icon, i) => (
            <div key={i}>
              <Icon />
              <div>
                <small>
                  {["Location", "Opening hours", "Demo phone", "Demo email"][i]}
                </small>
                {[site.address, site.hours, site.phone, site.email][i]}
              </div>
            </div>
          ))}
        </div>
      </div>
      <div className="contactChoices">
        <label>
          What can we help with?
          <select value={topic} onChange={(e) => choose(e.target.value)}>
            {topics.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </label>
        <div className="contactActions">
          <a className="btn" href={wa(topic)}>
            <MessageCircle />
            Chat on WhatsApp
          </a>
          <Link href="/book-consultation" className="btn outlineBtn">
            <CalendarDays />
            Book a consultation
          </Link>
        </div>
        <small>Demo contacts only · No emergency services</small>
      </div>
    </div>
  );
}

export function ServiceIntro({ hospital }: { hospital: boolean }) {
  const Icon = hospital ? Hospital : Stethoscope;
  return (
    <div className="careIntro">
      <div className="careCover">
        <img
          alt=""
          fetchPriority="high"
          src={hospital ? "/images/exterior.webp" : "/images/13.webp"}
        />
        <span className="careTag">
          <Icon size={17} />
          {hospital ? "Hospital" : "Clinic"}
        </span>
        <div>
          <h1>
            {hospital ? (
              <>
                Plan your
                <br />
                hospital visit
              </>
            ) : (
              <>
                Find the right
                <br />
                specialist
              </>
            )}
          </h1>
          <p>
            {hospital
              ? "Explore the wards, see sample charges and check visiting hours."
              : "Compare seven specialties, visit fees and available appointment times."}
          </p>
          <a className="careButton" href="#explore">
            {hospital ? "Explore facilities" : "Browse specialists"}
            <ArrowRight size={17} />
          </a>
        </div>
      </div>
      <div className="careFeature">
        <img alt="" src={hospital ? "/images/ward.webp" : "/images/14.webp"} />
        <div>
          <h2>{hospital ? "Patient rooms" : "Meet the team"}</h2>
          <Link className="careButton" href={hospital ? "#fees" : "/doctors"}>
            {hospital ? "Room rates" : "All doctors"}
            <ArrowUpRight size={16} />
          </Link>
        </div>
      </div>
      <a className="careTile" href="#fees">
        <ClipboardList />
        <div>
          <small>Demo rates</small>
          <h3>{hospital ? "Ward stay" : "Consultations"}</h3>
          <strong>
            {hospital
              ? money(rates[8].price) + " / night"
              : "From " + money(rates[0].price)}
          </strong>
        </div>
        <span>
          Compare fees <ArrowRight />
        </span>
      </a>
      <a
        className="careTile coral"
        href={hospital ? "#contact" : "/book-consultation"}
      >
        {hospital ? <Clock3 /> : <CalendarDays />}
        <div>
          <small>{hospital ? "Visitor enquiries" : "Appointments"}</small>
          <h3>{hospital ? "Visiting hours" : "Book a visit"}</h3>
          <strong>{hospital ? site.hours : "In person or video"}</strong>
        </div>
        <span>
          {hospital ? "Get in touch" : "Choose a time"} <ArrowRight />
        </span>
      </a>
    </div>
  );
}
const facilities = [
  [
    "General wards",
    "ward",
    "Shared rooms",
    "Explore a shared room layout and compare the nightly ward fee. Ask the team about visitor limits and room availability.",
  ],
  [
    "Consultation rooms",
    13,
    "Outpatient visits",
    "Check the department, time and consultation fee before choosing a demo appointment.",
  ],
  [
    "Diagnostic facilities",
    11,
    "Lab and test fees",
    "Compare sample charges for blood tests, thyroid profiles and ECGs in the rate list.",
  ],
  [
    "Emergency care",
    14,
    "Unavailable in this demo",
    "This demonstration cannot arrange urgent care. For a real emergency, contact your local emergency services.",
  ],
  [
    "Patient care",
    12,
    "Nursing and support",
    "Review nursing visit charges or ask about help for patients and accompanying family members.",
  ],
  [
    "Medical equipment",
    15,
    "Imaging enquiries",
    "The equipment shown is illustrative. Ask the team about availability and fees for a specific service.",
  ],
] as const;
export function Facilities() {
  const [active, show] = useState<number>();
  const selected = active === undefined ? null : facilities[active];
  return (
    <>
      <div className="facilityGrid">
        {facilities.map(([name, image, subtitle], i) => (
          <button key={name} onClick={() => show(i)}>
            <img loading="lazy" src={"/images/" + image + ".webp"} alt="" />
            <span>
              <b>{name}</b>
              <small>{subtitle}</small>
            </span>
            <Plus />
          </button>
        ))}
      </div>
      {selected && (
        <Dialog title={selected[0]} center close={() => show(undefined)}>
          <img
            className="rounded-2xl object-cover h-48"
            src={"/images/" + selected[1] + ".webp"}
            alt=""
          />
          <p>{selected[3]}</p>
          {active !== 3 && (
            <>
              <Link
                className="btn"
                href={active === 1 ? "/book-consultation" : "/rate-list"}
              >
                {active === 1 ? "Book a consultation" : "View rate list"}
              </Link>
              <a href={wa(selected[0])}>Ask on WhatsApp ↗</a>
            </>
          )}
        </Dialog>
      )}
    </>
  );
}
