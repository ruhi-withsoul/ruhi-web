import type { Enquiry } from "./details";

/**
 * A checked enquiry with its reference, built only on the server
 * (sendEnquiry) and handed to the enquiry provider.
 */
export type EnquiryDraft = {
  /** "ENQ-" and four unambiguous characters, e.g. "ENQ-7K3M". */
  ref: string;
  enquiry: Enquiry;
};
