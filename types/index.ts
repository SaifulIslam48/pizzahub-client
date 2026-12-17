export type Vendor = { id: string; name: string; businessName: string; image?: string | null; isPremium: boolean };

export type MenuItem = {
  id: string;
  vendorId: string;
  itemName: string;
  category: string;
  description: string;
  price: number;
  location: string;
  images: string[];
  status: "pending" | "approved" | "rejected" | "inactive";
  isAvailable: boolean;
  createdAt: string;
  vendor?: Vendor;
};

export type Order = {
  id: string;
  status: "pending" | "accepted" | "rejected" | "cancelled";
  deliveryDate: string;
  deliveryAddress: string;
  message: string;
  quantity: number;
  createdAt: string;
  itemId: string;
  item: { id: string; itemName: string; images: string[]; price: number; category: string } | null;
  customer: { id: string; name: string; email: string; image?: string | null } | null;
  vendor: { id: string; name: string; businessName: string; image?: string | null } | null;
};

export type Paged<T> = { items: T[]; total: number; page: number; limit: number; pages: number };

export type Me = {
  id: string;
  name: string;
  email: string;
  image: string | null;
  role: "vendor" | "customer" | "admin";
  isBlocked: boolean;
  businessName: string | null;
  subscriptionPlan: "free" | "premium";
  subscriptionExpiresAt: string | null;
  cancelAtPeriodEnd: boolean;
  itemLimit?: number | null;
};

export type AdminUser = {
  id: string; name: string; email: string; image: string | null; role: string; isBlocked: boolean;
  businessName: string | null; subscriptionPlan: string; subscriptionExpiresAt: string | null; createdAt: string;
};

export type Transaction = {
  id: string; plan: string; amount: number; currency: string; status: string; stripeSessionId: string; createdAt: string;
  vendor: { id: string; name: string; email: string; businessName: string } | null;
};
