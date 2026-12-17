export const API_URL = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000").replace(/\/$/, "");

export const CATEGORIES = [
  "Classic Pizzas",
  "Vegetarian Pizzas",
  "Meat Lovers",
  "Specialty / Gourmet Pizzas",
  "Sides & Appetizers",
  "Beverages & Desserts",
] as const;

export const CATEGORY_COLORS: Record<string, string> = {
  "Classic Pizzas": "#9E1B1B",
  "Vegetarian Pizzas": "#2E7D5B",
  "Meat Lovers": "#7A1515",
  "Specialty / Gourmet Pizzas": "#7A5230",
  "Sides & Appetizers": "#E8702A",
  "Beverages & Desserts": "#F2B134",
};

const u = (id: string, w = 400) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=80`;
export const CATEGORY_IMAGES: Record<string, string> = {
  "Classic Pizzas": u("1574071318508-1cdbab80d002"),
  "Vegetarian Pizzas": u("1511689660979-10d2b1aada49"),
  "Meat Lovers": u("1628840042765-356cda07504e"),
  "Specialty / Gourmet Pizzas": u("1565299624946-b28f40a0ae38"),
  "Sides & Appetizers": u("1619535860434-ba1d8fa12536"),
  "Beverages & Desserts": u("1551024709-8f23befc6f87"),
};

export const fallbackSvg = (color = "#9E1B1B") =>
  `data:image/svg+xml;utf8,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><rect width="120" height="120" fill="#FDF8F1"/><circle cx="60" cy="60" r="46" fill="#F2B134"/><circle cx="60" cy="60" r="39" fill="#FDE7B5"/><g fill="${color}"><circle cx="45" cy="45" r="6"/><circle cx="72" cy="52" r="5"/><circle cx="55" cy="78" r="7"/><circle cx="82" cy="82" r="4.5"/></g></svg>`
  )}`;

export const SIDEBAR_NAV = {
  vendor: [
    ["", "Overview"],
    ["/items", "My Menu Items"],
    ["/add", "Add Menu Item"],
    ["/orders", "Customer Orders"],
    ["/subscription", "Subscription"],
    ["/profile", "Profile Settings"],
  ],
  customer: [
    ["", "Overview"],
    ["/orders", "My Orders"],
    ["/profile", "Profile Settings"],
  ],
  admin: [
    ["", "Overview"],
    ["/users", "Manage Users"],
    ["/items", "Manage Menu Items"],
    ["/transactions", "Transactions"],
    ["/profile", "Profile Settings"],
  ],
} as const;

export type Role = keyof typeof SIDEBAR_NAV;
