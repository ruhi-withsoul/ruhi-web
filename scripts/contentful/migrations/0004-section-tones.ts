import type Migration from "contentful-migration";
import { addFields } from "../model.ts";

/** Each section type and the colour it starts with. Spelled out: migrations are history. */
const SECTION_DEFAULT_TONES = {
  sectionHero: "cream",
  sectionProductGrid: "cream",
  sectionCollectionGrid: "blush",
  sectionStory: "cream",
  sectionTestimonials: "blush",
  sectionWhatsAppCallout: "maroon",
} as const;

/**
 * A colour (tone) on every section, a pre-filled message on the WhatsApp
 * section, and help text for images that now sit in arch frames.
 * Applied once by `pnpm cms:migrate`. Never edit after it has run.
 */
export default function sectionTones(migration: Migration) {
  for (const [typeId, tone] of Object.entries(SECTION_DEFAULT_TONES)) {
    addFields(migration.editContentType(typeId), [
      {
        id: "tone",
        name: "Colour",
        type: "Symbol",
        defaultValue: { "en-IN": tone },
        validations: [{ in: ["cream", "blush", "maroon", "plum"] }],
        widget: "radio",
        help: "The band's background. cream: the main page colour. blush: a soft panel. maroon or plum: a dark band, used sparingly (one per page). Alternate so neighbours differ.",
      },
    ]);
  }

  addFields(migration.editContentType("sectionWhatsAppCallout"), [
    {
      id: "prefillMessage",
      name: "Pre-filled message",
      type: "Symbol",
      defaultValue: {
        "en-IN": "Hello Ruhi, I would like to ask about an order.",
      },
      validations: [
        { size: { max: 200 }, message: "Keep it under 200 characters" },
      ],
      help: "Already typed in WhatsApp when someone taps the button; they can change it before sending. Empty uses: Hello Ruhi, I would like to ask about an order.",
    },
  ]);

  // The hero image now sits in a portrait arch beside the text.
  migration
    .editContentType("sectionHero")
    .changeFieldControl("image", "builtin", "assetLinkEditor", {
      helpText:
        "The large photo, shown in a tall arch frame. Portrait 4:5, at least 1200 px wide, subject in the centre. Optional: without one, the logo and tagline show instead.",
    });

  // Collection cards crop the header image to a portrait arch.
  migration
    .editContentType("collection")
    .changeFieldControl("heroImage", "builtin", "assetLinkEditor", {
      helpText:
        "Shown wide at the top of the collection page, and cropped to a tall arch on collection cards. Keep the subject in the centre.",
    });
}
