/**
 * Validation patterns shared by env parsing, the Contentful content model
 * (scripts/contentful) and the CMS mappers, so all three agree.
 * Kept free of imports so the Node scripts can load it directly.
 */

/** WhatsApp number: digits only, country code first, no "+" (e.g. 919812345678). */
export const WHATSAPP_NUMBER_PATTERN = /^[1-9]\d{9,14}$/;

/** URL slug: lowercase words joined by single hyphens (e.g. "thank-you-pouches"). */
export const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/** A link URL editors may type: https/http, mailto:, tel:, or a site path ("/shop"). */
export const LINK_URL_PATTERN =
  /^(?:https?:\/\/\S+|mailto:\S+|tel:\+?[\d\s-]+|\/\S*)$/;
