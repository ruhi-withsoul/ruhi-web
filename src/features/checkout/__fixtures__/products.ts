import type { Product } from "@/lib/cms";
import { makeProduct } from "@/test/product";

/*
 * Catalogue fixtures for checkout tests, shaped like the seed content:
 * a priced box, a pouch with options, a price-on-request favour with a
 * minimum order, and a sold-out box.
 */

export const box: Product = makeProduct({
  id: "box",
  name: "The Ruhi Box",
  slug: "the-ruhi-box",
  price: 125000,
  leadTimeDays: 1,
});

export const pouch: Product = makeProduct({
  id: "pouch",
  name: "Cashew Thank-you Pouch",
  slug: "cashew-thank-you-pouch",
  price: 35000,
  leadTimeDays: 1,
  variants: [
    { id: "100g", label: "100 g", price: null, sku: null },
    { id: "200g", label: "200 g", price: 65000, sku: null },
  ],
});

export const favours: Product = makeProduct({
  id: "favours",
  name: "Wedding Favour Pouch",
  slug: "wedding-favour-pouch",
  price: null,
  priceOnRequest: true,
  minOrderQty: 25,
  leadTimeDays: 10,
  availability: "madeToOrder",
});

export const soldOutBox: Product = makeProduct({
  id: "sold-out",
  name: "Rose and Chocolate Box",
  slug: "rose-and-chocolate-box",
  price: 185000,
  leadTimeDays: null,
  availability: "soldOut",
});

export const catalogue: Product[] = [box, pouch, favours, soldOutBox];
