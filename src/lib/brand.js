/** Single source of truth for company details shown across the site. */
export const BRAND = {
  name: "JR Tour & Travels",
  phone: "01782-258335",
  phoneHref: "tel:+8801782258335",
  address:
    "AL Helal Center, Shop # 5, Ground Floor, 39/1, Ahsanullah Road, Nawab-Bari, Islampur, Dhaka, Bangladesh, 1100",
};

export const FOUNDER = {
  name: "MD JOBAER",
  role: "Founder & CEO",
};

export const MAP_URL = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
  "39/1 Ahsanullah Road, Nawab Bari, Islampur, Dhaka 1100, Bangladesh",
)}`;

/** Records saved before the rebrand still carry the old company name. */
export const displayAuthor = (author) =>
  !author || author === "Travel Guru" ? BRAND.name : author;
