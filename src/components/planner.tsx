import { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  House,
  Stethoscope,
  MessageSquare,
  Tag,
  GraduationCap,
  ShoppingBag,
  ClipboardList,
  Search,
} from "lucide-react";
import { doctors } from "@/data";
import { money, wa } from "@/config/site-config";
type Doctor = (typeof doctors)[number];
const subscribe = () => () => {};
function localDate(d: Date) {
  return new Date(+d - d.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 10);
}
export function Planner({
  doc,
  set,
  date,
  day,
  slot,
  time,
  proceed,
}: {
  doc: Doctor;
  set: (d: Doctor) => void;
  date: string;
  day: (s: string) => void;
  slot: string;
  time: (s: string) => void;
  proceed: () => void;
}) {
  const ready = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
  const [query, Q] = useState(""),
    [dept, D] = useState(""),
    [offset, move] = useState(0);
  const now = new Date(),
    today = localDate(now),
    base = new Date((date || today) + "T12:00"),
    first = new Date(base.getFullYear(), base.getMonth() + offset, 1);
  const available = doctors.filter(
    (d) =>
      (!dept || d.dept === dept) &&
      (d.name + " " + d.dept).toLowerCase().includes(query.toLowerCase()),
  );
  function focus(id: string) {
    if (window.innerWidth < 981)
      document.getElementById(id)?.scrollIntoView({ block: "start" });
    else window.scrollTo(0, 0);
  }
  function pick(d: Doctor) {
    if (d.id !== doc.id) {
      set(d);
      time("");
    }
  }
  function selectDate(s: string) {
    day(s);
    move(0);
    time("");
  }
  const valid = date >= today && new Date(date + "T12:00").getDay() !== 0;
  const canBook = valid && !!slot && new Date(date + "T" + slot) > now;
  function book(d: Doctor) {
    if (doc.id === d.id && canBook) proceed();
    else {
      pick(d);
      focus("schedule");
    }
  }
  return (
    <div className="planner">
      <div className="rail">
        {[House, Stethoscope, CalendarDays, ClipboardList, ShoppingBag].map(
          (Icon, i) => (
            <Link
              key={i}
              href={
                ["/", "/doctors", "/book-consultation", "/rate-list", "/store"][
                  i
                ]
              }
              title={
                ["Home", "Doctors", "Book consultation", "Rates", "Store"][i]
              }
            >
              <Icon size={21} />
            </Link>
          ),
        )}
      </div>
      <div className="schedule" id="schedule">
        <h1>Booking appointment</h1>
        <a className="jump" href="#directory">
          Choose a different doctor ↓
        </a>
        {ready && (
          <>
            <div className="month">
              <b>
                {first.toLocaleDateString("en-IN", {
                  month: "long",
                  year: "numeric",
                })}
              </b>
              <button
                aria-label="Previous month"
                disabled={
                  first <= new Date(now.getFullYear(), now.getMonth(), 1)
                }
                onClick={() => move(offset - 1)}
              >
                <ChevronLeft />
              </button>
              <button aria-label="Next month" onClick={() => move(offset + 1)}>
                <ChevronRight />
              </button>
            </div>
            <div className="dates">
              {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map((s) => (
                <span key={s}>{s}</span>
              ))}
              {Array.from({ length: first.getDay() }, (_, i) => (
                <span key={i} />
              ))}
              {Array.from(
                {
                  length: new Date(
                    first.getFullYear(),
                    first.getMonth() + 1,
                    0,
                  ).getDate(),
                },
                (_, i) => {
                  const d = new Date(
                      first.getFullYear(),
                      first.getMonth(),
                      i + 1,
                    ),
                    s = localDate(d);
                  return (
                    <button
                      key={s}
                      aria-label={s}
                      aria-pressed={date === s}
                      disabled={s < today || !d.getDay()}
                      onClick={() => selectDate(s)}
                    >
                      {i + 1}
                    </button>
                  );
                },
              )}
            </div>
            <input
              type="date"
              aria-label="Appointment date"
              min={today}
              value={date}
              onChange={(e) => selectDate(e.target.value)}
            />
            <b>{doc.name}</b>
            <small>
              {valid
                ? "Choose an available time"
                : "Select a date from Monday to Saturday"}
            </small>
            <div className="times">
              {doc.slots.map((s) => (
                <button
                  key={s}
                  disabled={!valid || new Date(date + "T" + s) <= now}
                  aria-pressed={slot === s}
                  onClick={() => time(s)}
                >
                  {s}
                </button>
              ))}
            </div>
            <button className="primary" disabled={!canBook} onClick={proceed}>
              Continue
            </button>
          </>
        )}
        <small>Demo calendar · Fictional doctors, fees and availability</small>
      </div>
      <div className="directory" id="directory">
        <div className="find">
          <h2>Doctor list</h2>
          <label>
            <input
              placeholder="Search doctors"
              type="search"
              value={query}
              onChange={(e) => Q(e.target.value)}
            />
            <Search size={17} />
          </label>
          <select
            aria-label="Filter department"
            value={dept}
            onChange={(e) => D(e.target.value)}
          >
            <option value="">Filter</option>
            {doctors.map((d) => (
              <option key={d.id}>{d.dept}</option>
            ))}
          </select>
        </div>
        <div className="doctorsGrid">
          {available.map((d) => (
            <article key={d.id} className={doc.id === d.id ? "chosen" : ""}>
              <div className="docRow">
                <img alt="" src="/images/profile.svg" />
                <div>
                  <b>{d.name}</b>
                  <small>
                    <Stethoscope />
                    {d.dept}
                  </small>
                  <small>
                    <Tag />
                    {money(d.fee)} / visit
                  </small>
                </div>
              </div>
              <div className="docActions">
                <button className="primary" onClick={() => book(d)}>
                  Book now
                </button>
                <button
                  onClick={() => {
                    pick(d);
                    focus("profile");
                  }}
                >
                  Details
                </button>
                <a
                  aria-label={"Ask about " + d.name}
                  href={wa("Visit with " + d.name)}
                >
                  <MessageSquare size={17} />
                </a>
              </div>
            </article>
          ))}
        </div>
        {!available.length && (
          <button
            onClick={() => {
              Q("");
              D("");
            }}
          >
            No matching doctors · Clear filters
          </button>
        )}
      </div>
      <div className="profile" id="profile">
        <h2>Doctor details</h2>
        <img src="/images/profile.svg" alt={doc.name} />
        <h3>{doc.name}</h3>
        <small>
          <Stethoscope />
          {doc.dept} · {money(doc.fee)}
        </small>
        <hr />
        <b>
          <GraduationCap /> Experience
        </b>
        <p>
          {doc.years} years in {doc.dept.toLowerCase()}.
        </p>
        <b>Qualifications</b>
        <p>{doc.degree}</p>
        <b>Consultations</b>
        <p>
          In person or video
          <br />
          Mon – Sat · {doc.slots.join(" / ")}
        </p>
        <button className="primary" onClick={() => book(doc)}>
          Book now
        </button>
        <Link href={"/doctors/" + doc.id}>Profile link ↗</Link>
      </div>
    </div>
  );
}
