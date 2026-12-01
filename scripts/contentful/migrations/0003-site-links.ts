import type Migration from "contentful-migration";
import { addFields, linkTo, maxLength } from "../model.ts";

/**
 * Footer link groups (a new "Link group" type, listed on the site settings)
 * and an optional link for the announcement bar.
 * Applied once by `pnpm cms:migrate`. Never edit after it has run.
 */
export default function siteLinks(migration: Migration) {
  const group = migration.createContentType("linkGroup", {
    name: "Link group",
    description:
      "A titled list of links, shown as one column in the footer, e.g. “Help”.",
    displayField: "title",
  });
  addFields(group, [
    {
      id: "title",
      name: "Title",
      type: "Symbol",
      required: true,
      validations: maxLength(30),
      help: "One or two words above the links, e.g. “Shop” or “Help”.",
    },
    {
      id: "links",
      name: "Links",
      type: "Array",
      items: { type: "Link", linkType: "Entry", validations: linkTo("link") },
      validations: [
        {
          size: { max: 8 },
          message: "Eight at most, so the column stays short.",
        },
      ],
      help: "The links, in order. A group with no links is hidden on the site, so you can set one up ahead of time.",
    },
  ]);

  const settings = migration.editContentType("siteSettings");
  addFields(settings, [
    {
      id: "footerLinkGroups",
      name: "Footer links",
      type: "Array",
      items: {
        type: "Link",
        linkType: "Entry",
        validations: linkTo("linkGroup"),
      },
      validations: [
        {
          size: { max: 4 },
          message: "Four columns at most, so the footer stays calm.",
        },
      ],
      help: "Columns of links in the footer, in order, e.g. Shop, Ruhi, Help. Empty groups are hidden.",
    },
    {
      id: "announcementLink",
      name: "Announcement link",
      type: "Link",
      linkType: "Entry",
      validations: linkTo("link"),
      help: "Optional. Where the announcement leads, e.g. the wedding favours page. Only shown when there is an announcement.",
    },
  ]);
}
