import { Planner } from "./planner";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { doctors } from "@/data";
import { useCart, totals } from "@/store/cart-store";
import { Cart } from "./shop";
import { money, wa } from "@/config/site-config";
const text = z.string().trim().min(2);
const schema = z.object({
  Name: text,
  Mobile: z.string().regex(/^[6-9]\d{9}$/),
  Email: z.email(),
  Age: z
    .string()
    .regex(/^(?:[1-9]\d?|1[01]\d|120)$/)
    .optional(),
  Address: text.optional(),
  City: text.optional(),
  State: text.optional(),
  PIN: z
    .string()
    .regex(/^[1-9]\d{5}$/)
    .optional(),
});
type Fields = keyof z.infer<typeof schema>;
export default function Flow({ book, id }: { book: boolean; id?: string }) {
  const [step, next] = useState(book && id ? 2 : 0),
    [doc, set] = useState(doctors[Number(id)] || doctors[0]),
    [date, day] = useState(""),
    [slot, time] = useState(""),
    [type, choose] = useState("In person"),
    [pickup, mode] = useState(false),
    [payment, pay] = useState("Cash on delivery"),
    [ref, done] = useState(""),
    [message, msg] = useState("");
  const { cart, clear } = useCart(),
    { summary, total } = totals(cart, pickup);
  const {
    register,
    trigger,
    getValues,
    formState: { errors },
  } = useForm({ resolver: zodResolver(schema) });
  const steps = book
    ? [
        "Department",
        "Choose your doctor",
        "Date and time",
        "Patient details",
        "Review appointment",
      ]
    : [
        "Customer details",
        "Delivery information",
        "Payment preference",
        "Review order",
      ];
  const last = step === steps.length - 1;
  const fields: Fields[] =
    step === (book ? 3 : 0)
      ? book
        ? ["Name", "Mobile", "Email", "Age"]
        : ["Name", "Mobile", "Email"]
      : !book && step === 1 && !pickup
        ? ["Address", "City", "State", "PIN"]
        : [];
  const info = (
    <div className="banner">
      {doc.name} · {doc.degree}
      <br />
      {doc.dept} · {money(doc.fee)}
      <br />
      {date} {slot} · {type}
    </div>
  );
  if (ref)
    return (
      <div className="card stack">
        <h1>Demo {book ? "appointment" : "order"} saved</h1>Reference {ref}
        <p>No real booking, order or payment was processed.</p>
        {book && info}
        <a href={wa(message)}>WhatsApp inquiry ↗</a>
      </div>
    );
  if (book && step < 3)
    return (
      <Planner
        {...{ doc, set, date, day, slot, time }}
        proceed={() => {
          next(3);
          window.scrollTo(0, 0);
        }}
      />
    );
  if (!book && !total) return <Cart />;
  function finish() {
    const code =
      (book ? "APT" : "ORD") +
      "-" +
      crypto.randomUUID().slice(0, 8).toUpperCase();
    if (book) {
      localStorage.setItem(
        code,
        JSON.stringify({ reference: code, demo: true }),
      );
      msg("Appointment reference " + code);
    } else {
      msg(code + " " + summary + " " + money(total));
      clear();
    }
    done(code);
  }
  return (
    <div className="card stack max-w-2xl mx-auto">
      <small>
        DEMO ONLY · Use fictional details · Step {step + 1} of {steps.length}
      </small>
      <progress
        className="w-full accent-teal-700"
        value={step + 1}
        max={steps.length}
      />
      <h1>{steps[step]}</h1>
      {!book && step === 1 && (
        <select
          aria-label="Delivery"
          value={+pickup}
          onChange={(e) => {
            mode(!!+e.target.value);
            pay(+e.target.value ? "Pay at store" : "Cash on delivery");
          }}
        >
          <option value="0">Home delivery</option>
          <option value="1">Store pickup</option>
        </select>
      )}
      {fields.map((f) => (
        <label key={f}>
          {f}
          <input
            {...register(f)}
            placeholder={
              f === "Mobile"
                ? "10-digit Indian number"
                : f === "PIN"
                  ? "6 digits"
                  : f
            }
          />
          {errors[f] && (
            <span role="alert" className="text-red-700">
              Check {f}
            </span>
          )}
        </label>
      ))}
      {book && step === 3 && (
        <select
          aria-label="Consultation type"
          onChange={(e) => choose(e.target.value)}
          value={type}
        >
          <option>In person</option>
          <option>Video</option>
        </select>
      )}
      {!book && step === 2 && (
        <select
          aria-label="Payment"
          value={payment}
          onChange={(e) => pay(e.target.value)}
        >
          <option>{pickup ? "Pay at store" : "Cash on delivery"}</option>
          <option>Demo online payment</option>
        </select>
      )}
      {last && (
        <>
          {getValues("Name")}
          {book ? (
            info
          ) : (
            <>
              {pickup
                ? "Store pickup"
                : getValues("Address") +
                  ", " +
                  getValues("City") +
                  " " +
                  getValues("State") +
                  " " +
                  getValues("PIN")}{" "}
              · {payment}
              <Cart review pickup={pickup} />
            </>
          )}
        </>
      )}
      <div className="row">
        {step > 0 && <button onClick={() => next(step - 1)}>Back</button>}
        {(!book || step > 0) && (
          <button
            className="btn"
            disabled={book && step === 2 && !slot}
            onClick={async () => {
              if (last) finish();
              else if (!fields.length || (await trigger(fields)))
                next(step + 1);
            }}
          >
            {last ? "Confirm demo" : "Continue"}
          </button>
        )}
      </div>
    </div>
  );
}
