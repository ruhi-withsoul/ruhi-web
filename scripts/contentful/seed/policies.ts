import { doc, h2, ol, p, ul, type RichTextDocument } from "./rich-text.ts";

/**
 * Policy pages and the Contact details, seeded as UNPUBLISHED drafts for
 * the owner to review. Plain words in the brand voice, no legal padding.
 *
 * Facts only the business can supply are marked with `fill(…)`, which
 * reads "[to fill: …]". A test checks these markers only ever appear in
 * draft entries, so none can reach the live site through the seed.
 */

export const FILL_MARKER = "[to fill:";
export const fill = (what: string) => `${FILL_MARKER} ${what}]`;

export type PolicySeed = {
  slug: string;
  /** The page title, footer link label and the section's heading. */
  title: string;
  /** Meta description. */
  description: string;
  body: RichTextDocument;
};

const whatsApp = (number: string, text = "Message us on WhatsApp") => ({
  link: `https://wa.me/${number}`,
  text,
});

export function policySeeds(whatsappNumber: string): PolicySeed[] {
  const ask = whatsApp(whatsappNumber);
  return [
    {
      slug: "shipping-and-delivery",
      title: "Shipping and delivery",
      description:
        "Where Ruhi delivers, how the delivery day is set, and what delivery costs.",
      body: doc(
        p(
          "Every order is packed by hand in Kerala. Here is where we deliver and how the day is set.",
        ),
        h2("Where we deliver"),
        p("We deliver across Kochi and Thrissur."),
        p(
          "Elsewhere in Kerala, ask us before you order. We will tell you if we can reach you, and when.",
        ),
        p("We don't deliver outside Kerala yet."),
        h2("When it arrives"),
        p(
          "Each product page says how many days we need to make it. Your delivery day comes after that.",
        ),
        p(
          "When you send your order, we confirm the delivery day with you on WhatsApp. Nothing is sent until you have agreed it.",
        ),
        p(
          "Fresh flowers are picked on the day we deliver, so we fix that day with you in advance.",
        ),
        h2("What delivery costs"),
        p(
          "The charge depends on where you are and the size of the order. We tell you the charge on WhatsApp before you pay. Nothing is added later.",
        ),
        h2("If no one is home"),
        p(
          "Tell us who can receive the order, or a safe place to leave it. If no one is there, we will call you and agree a new time. A second delivery may cost extra; we will always ask first.",
        ),
        h2("Questions"),
        p(
          ask,
          ", or see our ",
          { link: "/contact", text: "Contact page" },
          ".",
        ),
      ),
    },
    {
      slug: "returns-and-refunds",
      title: "Returns and refunds",
      description:
        "What Ruhi can take back, how to tell us about a problem, and how refunds are made.",
      body: doc(
        p(
          "We want every order to arrive as it should. If something is not right, tell us and we will put it right.",
        ),
        h2("What we can take back"),
        p(
          "Chocolates, cashews and other food can't be returned once delivered. Personalised items, with names, dates or your message, can't be returned either: they are made for you alone.",
        ),
        p(
          "We will always replace or refund an order that arrives damaged, or that is not what you ordered.",
        ),
        h2("Tell us within 24 hours"),
        ol(
          [ask, " within 24 hours of delivery."],
          "Send a photo of the item and its packaging.",
          "Tell us your order reference. It begins RUHI- and is in your order message.",
        ),
        p("Please keep the item and its packaging until we have replied."),
        h2("How refunds are made"),
        p(
          "When we agree a refund, we send it to the account or UPI ID you paid from, within ",
          fill("7"),
          " working days. We will tell you on WhatsApp when it is on its way.",
        ),
        p(
          "If you would rather have a replacement, we will set a new delivery day with you.",
        ),
        h2("Cancelling an order"),
        p(
          "You can cancel at no cost until we start making your order. Once we have started on a made-to-order or personalised piece, we may keep part of the price to cover what is already made. We will always tell you how much first.",
        ),
      ),
    },
    {
      slug: "privacy",
      title: "Privacy",
      description:
        "What Ruhi knows about you, what we do with it, and how to ask us to delete it.",
      body: doc(
        p(
          "In short: we know very little about you, and use it only to make and deliver your order.",
        ),
        h2("What this website keeps"),
        p(
          "Nothing about you is stored by this website. Your bag and the details you type at checkout stay in your own browser. At checkout our server checks the prices and hands your order to WhatsApp; it does not save your details.",
        ),
        p("This website sets no cookies for visitors."),
        h2("What you share on WhatsApp"),
        p(
          "Your order message has your name, delivery area, preferred date and any note you add. WhatsApp also shows us your phone number. We use these only to confirm, make and deliver your order, and to reply to you.",
        ),
        p(
          "We keep order messages in our WhatsApp Business account as our record of the order. We don't sell your details, or share them with anyone except the person who delivers your order.",
        ),
        h2("Counting visits"),
        p(
          "We count visits with Vercel Web Analytics, which uses no cookies and does not identify you. We see which pages are read and how often something is added to a bag. Never your name, number or address.",
        ),
        p(
          "We also measure how quickly pages load, with Vercel Speed Insights, so we can keep the site fast.",
        ),
        h2("Seeing or deleting your details"),
        p(
          "To ask what we hold about you, or to have it deleted, ",
          whatsApp(whatsappNumber, "message us on WhatsApp"),
          " or email ",
          fill("contact email"),
          ". We will reply within 7 days. We delete your order messages unless the law asks us to keep a record of the sale, for example for tax.",
        ),
        h2("If this changes"),
        p("We will update this page. Last updated: ", fill("date"), "."),
      ),
    },
    {
      slug: "terms",
      title: "Terms",
      description: "The terms for ordering from Ruhi, in plain words.",
      body: doc(
        p(
          "These are the terms for ordering from Ruhi. We have kept them short.",
        ),
        h2("Who we are"),
        p(
          "Ruhi is run by ",
          fill("registered business name"),
          ", ",
          fill("address"),
          ". You can reach us on WhatsApp or at ",
          fill("contact email"),
          ".",
        ),
        h2("How ordering works"),
        ol(
          "You choose what you would like here and send your order on WhatsApp.",
          "We reply to confirm what is inside, the price, the delivery charge and the day.",
          "Your order is confirmed once we have both agreed it and your payment has reached us.",
        ),
        h2("Prices"),
        p(
          "Prices are in Indian rupees. You pay the price shown when you send your order, plus the delivery charge we confirm with you. For products marked price on request, we send a quote on WhatsApp.",
        ),
        h2("Made by hand"),
        p(
          "Everything is made by hand, so each piece differs a little from the photos. Flowers are seasonal: if one is not available, we suggest a close match and ask you before we use it.",
        ),
        p(
          "We write the names and messages you send us exactly as you send them. Please check the spelling when we confirm your order.",
        ),
        h2("Delivery, returns and refunds"),
        ul(
          [{ link: "/shipping-and-delivery", text: "Shipping and delivery" }],
          [{ link: "/returns-and-refunds", text: "Returns and refunds" }],
        ),
        h2("If something goes wrong"),
        p(
          "If we can't deliver an order we have confirmed, we refund what you paid, in full. Beyond that, our responsibility is limited to the price of the order.",
        ),
        h2("Complaints"),
        p(
          "Our grievance officer is ",
          fill("name"),
          ", ",
          fill("role"),
          ". Write to ",
          fill("grievance email"),
          ". We acknowledge every complaint within 48 hours and resolve it within one month.",
        ),
        p(
          "These terms are governed by the laws of India. The courts at ",
          fill("city"),
          ", Kerala, have jurisdiction.",
        ),
      ),
    },
  ];
}

/** The Contact page's details section (the page itself already exists). */
export function contactDetailsBody(whatsappNumber: string): RichTextDocument {
  return doc(
    p("We are a small studio in Kerala. We read every message ourselves."),
    h2("WhatsApp"),
    p(
      "The quickest way to reach us. ",
      whatsApp(whatsappNumber),
      ". We reply within ",
      fill("e.g. a few hours"),
      " during our hours.",
    ),
    h2("Instagram"),
    p("See our latest work at ", fill("Instagram link"), "."),
    h2("Email"),
    p(fill("contact email")),
    h2("Hours"),
    p(fill("e.g. Monday to Saturday, 10 am to 7 pm")),
    h2("Grievance officer"),
    p(
      "For complaints: ",
      fill("name"),
      ", ",
      fill("role"),
      ". Email ",
      fill("grievance email"),
      ", phone ",
      fill("phone"),
      ". We acknowledge every complaint within 48 hours.",
    ),
    p("Registered business: ", fill("business name and address"), "."),
  );
}
