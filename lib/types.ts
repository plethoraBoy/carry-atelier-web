export type CartItem = {
  key: string;
  slug: string;
  color: string;
  qty: number;
};

export type ShippingInfo = {
  email: string;
  firstName: string;
  lastName: string;
  address: string;
  apartment?: string;
  city: string;
  region: string;
  postal: string;
  country: string;
  phone?: string;
  shippingMethod: "standard" | "express" | "courier";
  note?: string;
};

export type Order = {
  id: string;
  createdAt: string;
  items: Array<{
    slug: string;
    name: string;
    color: string;
    price: number;
    qty: number;
    image: string;
  }>;
  shipping: ShippingInfo;
  subtotal: number;
  shippingCost: number;
  discount: number;
  tax: number;
  total: number;
  promo?: string;
  status: "confirmed";
  estimatedDelivery: string;
};
