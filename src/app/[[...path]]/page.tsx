import { nav, paths, doctors, products } from "@/data";
import { notFound } from "next/navigation";
import Content from "@/components/content";
type Props = { params: Promise<{ path?: string[] }> };
export function generateStaticParams() {
  return [
    ...paths.map((x) => ({ path: x.split("/").filter(Boolean) })),
    ...doctors.map((d) => ({ path: ["doctors", String(d.id)] })),
    ...products.map((p) => ({ path: ["store", p.slug] })),
  ];
}
async function resolve({ params }: Props) {
  const path = (await params).path ?? [],
    url = "/" + path.join("/");
  const title =
    nav[paths.indexOf(url)] ??
    doctors.find((d) => url === "/doctors/" + d.id)?.name ??
    products.find((p) => url === "/store/" + p.slug)?.name;
  if (!title) notFound();
  return { title, path };
}
export async function generateMetadata(p: Props) {
  const title = (await resolve(p)).title,
    description =
      "Explore demo consultations, hospital facilities and pharmacy products in Maharashtra.";
  return { title, description, openGraph: { title, description } };
}
export default async function Page(p: Props) {
  return <Content {...await resolve(p)} />;
}
