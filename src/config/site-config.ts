export const site = {
  phone: "+91 98XXX XXXXX",
  whatsapp: "91XXXXXXXXXX",
  email: "hello@example.com",
  registrationCertificate: "DEMO-MH-001",
  address: "Maharashtra",
  hours: "Mon – Sat, 8 AM – 8 PM",
  currency: "INR",
  primary: "#006579",
  navy: "#162f35",
  logo: "/icon.svg",
  social: ["https://instagram.com", "https://facebook.com"],
};
export const wa = (s = "General inquiry") =>
  "https://wa.me/" +
  site.whatsapp +
  "?text=" +
  encodeURIComponent("Hello, I have a demo inquiry: " + s);
export const money = (n: number) =>
  n.toLocaleString("en-IN", {
    style: "currency",
    currency: site.currency,
    maximumFractionDigits: 0,
  });
