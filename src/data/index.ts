export const nav = [
  "Home",
  "Clinic",
  "Hospital",
  "Doctors",
  "Rate List",
  "Pharmacy",
  "Contact",
  "About Us",
  "Book Consultation",
  "Cart",
  "Checkout",
  "FAQ",
  "Privacy Policy",
  "Terms",
  "Patient Rights & Grievances",
];
export const paths = [
  "",
  "clinic",
  "hospital",
  "doctors",
  "rate-list",
  "store",
  "contact",
  "about",
  "book-consultation",
  "cart",
  "checkout",
  "faq",
  "privacy-policy",
  "terms",
  "patient-rights-grievances",
].map((x) => "/" + x);
export const doctors = [
  "General Medicine",
  "Dermatology",
  "Pediatrics",
  "Orthopedics",
  "Gynecology",
  "Dental",
  "ENT",
].map((dept, id) => ({
  id,
  dept,
  name:
    "Dr. " +
    [
      "Meera Rao",
      "Rohan Singh",
      "Anika Sen",
      "Karan Shah",
      "Priya Patel",
      "Dev Roy",
      "Isha Ravi",
    ][id],
  registrationNumber: "DEMO-DR-00" + (id + 1),
  fee: id ? 600 : 300,
  degree: [
    "MBBS, MD",
    "MD, DVL",
    "MD, DCH",
    "MS Ortho",
    "MS, DGO",
    "BDS, MDS",
    "MS ENT",
  ][id],
  years: 8 + id,
  slots: id % 2 ? ["14:00", "15:30", "17:00"] : ["09:00", "10:30", "12:00"],
}));
export const categories = [
  "Medicines",
  "Vitamins & Supplements",
  "Personal Care",
  "Baby Care",
  "Healthcare Devices",
  "First Aid",
  "Diabetes Care",
  "Skin & Hair Care",
  "Ayurveda & Wellness",
  "Hygiene Products",
];
export const products =
  "Paracetamol tablets|Vitamin C|Lavender hand soap|Baby lotion|Digital thermometer|First aid kit|Glucometer|Sunscreen|Ashwagandha capsules|Hand sanitizer|Cough syrup|Whey protein|Mint toothpaste|Baby wipes|Blood pressure monitor|Elastic bandage|Glucose test strips|Moisturizer|Almond oil|Surgical masks"
    .split("|")
    .flatMap((name, img) =>
      [1, 2].map((pack) => {
        const brand =
          "MedicaCare NutriPeak PureHands BabyBloom ThermoPlus SafeCare GlucoTrack SunShield HerbaLife PureGuard CoughRelief FitFuel DentaCare BabyBloom HeartSure MediWrap GlucoTrack DermaGlow NatureVeda SafeMask".split(
            " ",
          )[img];
        const size =
          "10 tablets|120 tablets|500 ml|400 ml|1 unit|1 kit|1 unit|100 ml|60 capsules|500 ml|100 ml|1 kg|100 g|72 wipes|1 unit|1 roll|50 strips|100 g|200 ml|50 masks".split(
            "|",
          )[img];
        const mrp =
            [
              50, 450, 180, 350, 240, 650, 950, 500, 550, 250, 150, 2200, 120,
              180, 1990, 180, 800, 400, 320, 350,
            ][img] * pack,
          discount = 5 * (1 + ((img + pack) % 5));
        return {
          id: img * 2 + pack,
          slug: name.toLowerCase().replaceAll(" ", "-") + "-" + pack,
          name: name + (pack === 2 ? " Duo" : ""),
          img,
          brand,
          size: pack + " × " + size,
          mrp,
          discount,
          price: Math.round((mrp * (100 - discount)) / 100),
          stock: img === 19 && pack === 2 ? 0 : 3 + img,
          rx: img === 10 || img === 0,
          category: categories[img % 10],
          description:
            brand +
            " " +
            name.toLowerCase() +
            " from our " +
            categories[img % 10].toLowerCase() +
            " range. Includes " +
            pack +
            " sealed pack" +
            (pack === 1 ? "" : "s") +
            " of " +
            size +
            ".",
          manufacturer: brand + " India Pvt Ltd",
          storage: "Follow the storage instructions on the original label.",
        };
      }),
    )
    .sort((a, b) =>
      a.id % 2 === b.id % 2 ? a.id - b.id : (b.id % 2) - (a.id % 2),
    );
export type Product = (typeof products)[number];
export const rates = [
  "General consultation",
  "Specialist consultation",
  "CBC blood test",
  "ECG",
  "Basic health checkup",
  "Blood sugar test",
  "Thyroid profile",
  "Comprehensive health checkup",
  "General ward per night",
  "Nursing visit",
  "Dressing change",
  ...doctors.slice(1).map((d) => d.dept + " consultation"),
].map((name, i) => ({
  name,
  price: [300, 600, 350, 400, 999, 100, 700, 2499, 1500, 250, 200][i] ?? 600,
  dept: doctors[Math.max(0, i - 10)]?.dept,
  category:
    [
      "Doctor consultation",
      "Specialist consultation",
      "Laboratory tests",
      "Diagnostic tests",
      "Health checkup packages",
      "Laboratory tests",
      "Laboratory tests",
      "Health checkup packages",
      "Hospital room charges",
      "Nursing services",
      "Minor procedures",
    ][i] ?? "Specialist consultation",
}));
