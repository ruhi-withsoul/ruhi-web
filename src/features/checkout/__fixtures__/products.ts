import type { Product } from "@/lib/cms";
import { makeFilling, makeProduct } from "@/test/product";

/*
 * Catalogue fixtures for checkout tests, shaped like the seed content:
 * a priced box, a pouch with options, a price-on-request favour with a
 * minimum order, a sold-out box and a fill-your-own pouch.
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

export const fillYourOwn: Product = makeProduct({
  id: "fyo",
  name: "Fill-your-own Pouch",
  slug: "fill-your-own-pouch",
  price: 12000,
  leadTimeDays: 2,
  availability: "madeToOrder",
  fillings: {
    max: 3,
    options: [
      makeFilling({ id: "cashew", name: "Roasted cashews", price: 9000 }),
      makeFilling({ id: "dates", name: "Dates", price: 6000 }),
      makeFilling({
        id: "pista",
        name: "Pistachios",
        price: 14000,
        soldOut: true,
      }),
    ],
  },
});

export const catalogue: Product[] = [
  box,
  pouch,
  favours,
  soldOutBox,
  fillYourOwn,
];
