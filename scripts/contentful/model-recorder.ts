import type Migration from "contentful-migration";
import type { IFieldOptions } from "contentful-migration";
import catalogue from "./migrations/0001-catalogue.ts";
import pages from "./migrations/0002-pages.ts";
import siteLinks from "./migrations/0003-site-links.ts";
import sectionTones from "./migrations/0004-section-tones.ts";
import launchReadiness from "./migrations/0005-launch-readiness.ts";
import fillings from "./migrations/0006-fillings.ts";

/** Test helper: run migrations against a recorder instead of a space. */

type RecordedType = {
  fields: Map<string, IFieldOptions>;
  help: Map<string, string | undefined>;
  /** Display field named in createContentType, before any field exists. */
  displayFieldAtCreate?: string;
  displayField?: string;
};

function recordModel(...migrations: ((m: Migration) => void)[]) {
  const types = new Map<string, RecordedType>();
  const api = (type: RecordedType) => ({
    createField(fieldId: string, options: IFieldOptions) {
      if (type.fields.has(fieldId)) throw new Error(`${fieldId} created twice`);
      type.fields.set(fieldId, options);
    },
    editField(fieldId: string) {
      const options = type.fields.get(fieldId);
      if (!options) throw new Error(`${fieldId} edited before it was created`);
      const chain = {
        items(items: IFieldOptions["items"]) {
          options.items = items;
          return chain;
        },
        validations(validations: IFieldOptions["validations"]) {
          options.validations = validations;
          return chain;
        },
      };
      return chain;
    },
    displayField(fieldId: string) {
      type.displayField = fieldId;
    },
    changeFieldControl(
      fieldId: string,
      _ns: string,
      _widget: string,
      settings?: { helpText?: string },
    ) {
      type.help.set(fieldId, settings?.helpText);
    },
  });
  const migration = {
    createContentType(id: string, options?: { displayField?: string }) {
      if (types.has(id)) throw new Error(`${id} created twice`);
      const type: RecordedType = {
        fields: new Map(),
        help: new Map(),
        displayFieldAtCreate: options?.displayField,
        displayField: options?.displayField,
      };
      types.set(id, type);
      return api(type);
    },
    editContentType(id: string) {
      const type = types.get(id);
      if (!type) throw new Error(`${id} edited before it was created`);
      return api(type);
    },
  } as unknown as Migration;
  migrations.forEach((run) => run(migration));
  return types;
}

/** The full content model, as all migrations define it. */
export const contentModel = () =>
  recordModel(
    catalogue,
    pages,
    siteLinks,
    sectionTones,
    launchReadiness,
    fillings,
  );
