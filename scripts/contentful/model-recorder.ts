import type Migration from "contentful-migration";
import type { IFieldOptions } from "contentful-migration";
import catalogue from "./migrations/0001-catalogue.ts";
import pages from "./migrations/0002-pages.ts";

/** Test helper: run migrations against a recorder instead of a space. */

export type RecordedType = {
  fields: Map<string, IFieldOptions>;
  help: Map<string, string | undefined>;
  /** Display field named in createContentType, before any field exists. */
  displayFieldAtCreate?: string;
  displayField?: string;
};

export function recordModel(...migrations: ((m: Migration) => void)[]) {
  const types = new Map<string, RecordedType>();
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
      return {
        createField(fieldId: string, options: IFieldOptions) {
          type.fields.set(fieldId, options);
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
      };
    },
  } as unknown as Migration;
  migrations.forEach((run) => run(migration));
  return types;
}

/** The full content model, as all migrations define it. */
export const contentModel = () => recordModel(catalogue, pages);
