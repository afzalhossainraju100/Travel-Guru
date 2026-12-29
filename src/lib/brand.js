/** Single source of truth for company details shown across the site. */
export const BRAND = {
  name: "JR Tour & Travels",
  phone: "01782-258335",
  phoneHref: "tel:+8801782258335",
  address:
    "AL Helal Center, Shop # 5, Ground Floor, 39/1, Ahsanullah Road, Nawab-Bari, Islampur, Dhaka, Bangladesh, 1100",
};

const mapUrl = (place) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(place)}`;

export const MAP_URL = mapUrl("39/1 Ahsanullah Road, Nawab Bari, Islampur, Dhaka 1100, Bangladesh");

/** Shown on the home page in this order: top to bottom on phones, left to right on large screens. */
export const FOUNDERS = [
  {
    id: "afzal",
    name: "Afzal Hossain Raju",
    role: "Founder & CTO",
    phone: "01516503901",
    phoneHref: "tel:+8801516503901",
    address: "Road-02, G-block, Mirpur-1, Dhaka",
    mapUrl: mapUrl("Road 02, Block G, Mirpur 1, Dhaka, Bangladesh"),
  },
  {
    id: "jobaer",
    name: "MD JOBAER",
    role: "Founder & CEO",
    phone: BRAND.phone,
    phoneHref: BRAND.phoneHref,
    address: BRAND.address,
    mapUrl: MAP_URL,
  },
];

/** Records saved before the rebrand still carry the old company name. */
export const displayAuthor = (author) =>
  !author || author === "Travel Guru" ? BRAND.name : author;
