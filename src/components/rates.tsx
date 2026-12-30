import { useTranslation } from "./language";
import { useState } from "react";
import Link from "next/link";
import { rates, doctors } from "@/data";
import { money, wa } from "@/config/site-config";
export function Rates({ preview = false, hospital = false, initial = "" }) {
  const tr = useTranslation();
  const [q, Q] = useState(initial),
    [dept, D] = useState(""),
    [cat, C] = useState("");
  const rows = preview
    ? hospital
      ? [8, 9, 10, 2, 3].map((i) => rates[i])
      : rates.slice(0, 5)
    : rates.filter(
        (r) =>
          (!cat || cat === r.category) &&
          (!dept || dept === r.dept) &&
          (r.name+" "+tr(r.name)).toLowerCase().includes(q.toLowerCase()),
      );
  async function pdf() {
    const { jsPDF } = await import("jspdf");
    const doc = new jsPDF();
    doc.setFontSize(12);
    doc.text("Indicative demo rates", 15, 18);
    rows.forEach((r, i) =>
      doc.text(
        r.name + "  /  " + r.category + "  /  INR " + r.price,
        15,
        32 + i * 12,
      ),
    );
    doc.save("rates.pdf");
  }
  return (
    <div className="stack rates">
      <small>{tr("Indicative demonstration rates")}</small>
      {!preview && (
        <>
          <input
            type="search"
            placeholder={tr("Search services")}
            value={q}
            onChange={(e) => Q(e.target.value)}
          />
          <select aria-label={tr("Department")} onChange={(e) => D(e.target.value)}>
            <option value="">{tr("All departments")}</option>
            {doctors.map((d) => (
              <option key={d.id} value={d.dept}>{tr(d.dept)}</option>
            ))}
          </select>
          <div className="row flex-wrap tabs">
            {["", ...new Set(rates.map((r) => r.category))].map((c) => (
              <button
                className={c === cat ? "btn" : "chip"}
                key={c}
                onClick={() => C(c)}
              >
                {tr(c || "All")}
              </button>
            ))}
          </div>
        </>
      )}
      <table>
        <thead>
          <tr>
            <th>{tr("Service")}</th>
            <th>{tr("Category")}</th>
            <th>{tr("Price")}</th>
            <th>{tr("Inquiry")}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.name}>
              <td>{tr(r.name)}</td>
              <td>{tr(r.category)}</td>
              <td>{money(r.price)}</td>
              <td>
                <a href={wa("Rate for " + r.name)}>{tr("Ask ↗")}</a>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {!rows.length && tr("No matching services")}
      {preview ? (
        <Link href="/rate-list">{tr("View complete rate list →")}</Link>
      ) : (
        <div className="row flex-wrap">
          <button onClick={pdf}>{tr("Download PDF")}</button>
          <button onClick={() => window.print()}>{tr("Print")}</button>
          <Link href="/book-consultation" className="btn">
            {tr("Book consultation")}
          </Link>
        </div>
      )}
    </div>
  );
}
