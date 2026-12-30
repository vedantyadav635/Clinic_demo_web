import { paths, products, doctors } from "@/data";
export default function sitemap() {
  return [
    ...paths,
    ...products.map((p) => "/store/" + p.slug),
    ...doctors.map((d) => "/doctors/" + d.id),
  ].map((path) => ({
    url: (process.env.SITE_URL || "http://localhost:3000") + path,
  }));
}
