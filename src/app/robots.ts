export default function robots() {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/checkout", "/cart"] },
    sitemap: (process.env.SITE_URL || "http://localhost:3000") + "/sitemap.xml",
  };
}
