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
    // Let the browser shape Devanagari glyphs before embedding the table.
    await document.fonts.ready;
    const canvas = document.createElement("canvas");
    canvas.width = 1600;
    canvas.height = 180 + rows.length * 80;
    const ctx = canvas.getContext("2d")!;
    ctx.fillStyle = "white";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "#006579";
    ctx.font = "bold 42px sans-serif";
    ctx.fillText(tr("Indicative demonstration rates"), 20, 55);
    function line(y: number, service: string, category: string, price: string) {
      ctx.fillText(service, 20, y, 720);
      ctx.fillText(category, 780, y, 560);
      ctx.fillText(price, 1380, y, 200);
    }
    ctx.font = "bold 32px sans-serif";
    line(135, tr("Service"), tr("Category"), tr("Price"));
    ctx.font = "32px sans-serif";
    ctx.fillStyle = "#162f35";
    rows.forEach((r, i) =>
      line(215 + i * 80, tr(r.name), tr(r.category), money(r.price)),
    );
    doc.addImage(canvas, "PNG", 10, 12, 190, 190 * canvas.height / canvas.width);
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
                <a href={wa(tr("Rate List") + " · " + tr(r.name))}>{tr("Ask ↗")}</a>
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
          <button disabled={!rows.length} onClick={pdf}>{tr("Download PDF")}</button>
          <button onClick={() => window.print()}>{tr("Print")}</button>
          <Link href="/book-consultation" className="btn">
            {tr("Book consultation")}
          </Link>
        </div>
      )}
    </div>
  );
}
