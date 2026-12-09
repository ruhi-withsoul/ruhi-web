# Looking after the Ruhi website

A short guide for whoever keeps the shop up to date. Everything here happens in
Contentful, at [app.contentful.com](https://app.contentful.com). You never need to touch
code.

A few things to know first:

- **Nothing is live until you press Publish.** You can save and come back as often as you
  like. A draft is only seen by you.
- **Changes appear on the site within a minute** of publishing. If one doesn't, see
  [If something looks wrong](#if-something-looks-wrong).
- **Every field has a line of help under it.** When in doubt, read it.
- **To see a draft before publishing,** press **Open preview** on the right of the entry.
  It shows the page as it would look, with your unpublished changes.

---

## Adding a product

1. Go to **Content → Add entry → Product**.
2. Fill in:
   - **Name.** What it is, plainly: "Cashew Thank-you Pouch", not "Our Bestselling Delight".
   - **Web address.** Filled in from the name. Leave it unless it is very long. Don't change
     it later: old links would stop working.
   - **Category.** Where it lives in the shop, e.g. Gift Boxes.
   - **Short description.** One line, shown on cards and at the top of the page.
   - **Description.** The fuller story. Short paragraphs: what it is, how it is made, how to
     keep it.
   - **What's inside.** One line each, e.g. "100 g roasted Kerala cashews".
3. Add the **Images** (see below). The first one is the main photo.
4. Set the price, availability and timing (see the next sections).
5. If it contains food, fill in the food details (see
   [Food details](#food-details)).
6. Press **Publish**.

### Photos

Good photos carry the whole site. For each product:

- **Shape:** portrait, **4:5** (for example 2000 × 2500 pixels). The site crops to this
  shape, so anything else loses its edges.
- **Size:** at least **2000 pixels** on the short side. The site makes smaller copies itself.
- **Light:** natural daylight, near a window, no flash. Soft shadows are fine.
- **Backdrop:** **cream or blush** cloth or paper, plain. It sits well with the site's
  colours.
- **Subject:** in the middle, with some space around it. Product cards crop the top into
  an arch, so keep the important part in the centre.
- **More views:** add two or three more images (opened, close up, the card) after the main
  one.

**Alt text.** Every image needs a description for people who can't see it. In
**Media**, open the image and fill in **Description**, e.g. "Cashew pouch tied with a
maroon ribbon, on a blush cloth". Say what is in the picture, in a sentence. Don't start
with "Image of".

### Prices and "price on request"

- **Price (₹):** whole rupees, no symbol or commas: `1250`.
- **Was price (₹):** only for a real reduction. It must be higher than the price, or the
  site hides it.
- **Price on request:** tick it for anything you quote case by case, like wedding favours.
  Leave **Price** empty. The site shows "Price on request" and people ask on WhatsApp.
- **Options:** for sizes or fillings (e.g. 100 g and 200 g), add an **Option** for each. An
  option with its own price shows "From ₹…" on cards. An option with no price costs the
  product's price.

### Minimum order and lead time

- **Minimum order:** the fewest someone can order, e.g. `25` for favours. The quantity
  can't go below it, and the page says so.
- **Days to prepare:** how many days you need before it can go out. The page shows "Ready
  in 2 days", and the checkout won't offer a date sooner than this.
- **Can be personalised:** tick it if you can add names or a message. The page tells people
  to mention it when they order.

### Making a product sold out

Open the product and set **Availability** to **soldOut**, then **Publish**. The product
stays on the site with "Sold out for now" and a button to ask when it's back. It can't be
added to a bag, and anyone who already has it in their bag is told before they send the
order.

When it is back, set **Availability** to **inStock** (ready to send) or **madeToOrder**
(you make it after the order), and publish.

To take a product off the site entirely, press **Unpublish** instead.

### Food details

For anything with chocolates, cashews or other food, set **Contains food** to Yes and
fill in:

- **Ingredients:** as on your label, largest first, e.g. "Cashews (98%), salt, sunflower
  oil".
- **Allergens:** what someone with an allergy must know, e.g. "Contains cashew (a tree
  nut)."
- **Veg or non-veg:** **veg** for the green dot, **nonVeg** for the brown triangle.
- **Best before:** short, e.g. "Best within 30 days".
- **Country of origin:** shown on every product. Empty means India.

The product page shows these in a **Food details** panel, with your FSSAI number from
Site settings. Please copy them from your actual labels. They must match.

---

## Collections

A collection is a hand-picked group, like "Thank-you" or "Wedding Favours". A product can
be in several.

1. **Content → Add entry → Collection.**
2. Give it a **Title**, a one-line **Description** and a **Main image** (wide, subject in
   the centre). Not shown for now: the site and share previews use an illustration.
3. Under **Products**, add products and drag them into the order you want. The collection
   page keeps exactly that order.
4. **Publish.**

## Categories

Categories are the shop's shelves: Gifting › Gift Boxes, and later Clothing › Women and
so on. To add one: **Add entry → Category**, give it a **Name**, and pick **Inside
category** if it belongs under another. **Order** sets its place among its neighbours
(lower comes first). New categories appear in the shop and the menu by themselves.

---

## Editing the home page

The home page is the **Page** called **Home** (web address `home`). It is made of
**sections**, top to bottom:

- **Hero:** the opening: a heading, a line, a photo and up to two links (the first is a
  button). Home and Our Story show an illustration instead of the photo; other pages show
  one when the photo is left empty.
- **Product grid:** featured products, or a category or collection.
- **Collection grid:** cards for the collections you pick, with illustrated flowers. A
  collection's page opens with the same flowers.
- **Story:** a round photo (keep the subject in the centre) beside a few paragraphs. The
  first paragraph is set larger, so keep it to one short sentence. Home and Our Story show
  an illustration instead of the photo; other pages show one when it is left empty.
- **Testimonials:** kind words from customers, with their permission.
- **WhatsApp:** an invitation to message you. First on a page, as on Contact, it opens the
  page with an illustration.
- **Text:** a heading and formatted text (used for policy pages).

To change the order, drag the sections in the **Sections** list. To change a section,
click it, edit, and **Publish** it.

### Colours (tones)

Each section has a **Colour**:

- **cream:** the main page colour. Most sections.
- **blush:** a soft panel, to set a section apart.
- **maroon** or **plum:** a deep band. Use one per page at most, usually the WhatsApp
  section at the end.

Alternate so neighbours differ: cream, blush, cream, maroon reads calmly. Two cream
sections in a row join into one band, which is fine.

---

## Publishing policy pages

The shop has five pages of practical information, set up as **drafts** for you to read
first:

- Shipping and delivery
- Returns and refunds
- Privacy
- Terms
- Contact (its details section)

They are not on the site until you publish them. For each one:

1. Open **Content**, and find the **Page** (e.g. "Privacy"). Its text is in the
   **Section · Text** inside it.
2. Read it through. Change anything that isn't how you work.
3. Look for **[to fill: …]** and replace each one with the real detail (your email,
   hours, the grievance officer's name, and so on). Search the text for "to fill" to find
   them all.
4. **Publish the section first, then the page.** (Or open the page's **References** tab
   and publish everything together.)

Each page appears in the footer, under **Help**, as soon as it is published.

**Track your order** (`/track`) is a page of the site, not of Contentful. To list it in the
footer, add a **Link** under **Help** with the URL `/track` and the label "Track your
order". Customers also reach it from the thank-you page after they order.

For **Contact**, the Contact page already exists. Open it, check that **Contact us**
(the text section) is first in its **Sections**, then fill in and publish that section.

### Business details in the footer

In **Site settings**, fill in:

- **Business name** and **Business address**
- **Contact email** (shown on the Contact page, beside WhatsApp; left empty,
  the page shows ruhi.withsoul@gmail.com) and **Contact phone**
- **Grievance officer · name, role, email** (and phone if you like). Indian e-commerce
  rules ask shops to name the person who handles complaints. The footer line appears once
  name, role and email are all filled in.
- **FSSAI number:** the 14 digits from your licence or registration. It appears in the
  footer and with food details.

Each line appears on the site once it is filled in and published.

---

## If something looks wrong

**A change isn't showing.** Check the entry says **Published** (not Changed or Draft) at
the top right. If you edited a section, publish the section itself, not only the page.
Wait a minute and reload. Still not there? The site refreshes everything once a day
anyway, so it will appear by tomorrow at the latest. If it's urgent, tell the developer.

**A product has disappeared.** A product is left off the site, rather than shown broken,
when it has no published image, no price (and "Price on request" isn't ticked), or its
category isn't published. Open it, check those three, and publish.

**A link in the menu or footer has vanished.** It points to something that isn't
published yet. Publish that page, category or collection.

**A section is missing from a page.** It is empty: a product grid with no matching
products, or a collection grid whose collections are all unpublished.

**Something else.** Don't worry about breaking anything. You can always look back: every
entry has a **Versions** tab where you can see and restore an earlier version. Then
message the developer with the page's web address and what you expected to see.
