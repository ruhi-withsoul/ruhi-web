// opentype.js 2.x ships no types; declare only what the seed uses.
declare module "opentype.js" {
  type RenderOptions = { kerning?: boolean; letterSpacing?: number };
  export type PathCommand =
    | { type: "M" | "L"; x: number; y: number }
    | { type: "Q"; x1: number; y1: number; x: number; y: number }
    | {
        type: "C";
        x1: number;
        y1: number;
        x2: number;
        y2: number;
        x: number;
        y: number;
      }
    | { type: "Z" };
  export type Path = { commands: PathCommand[] };
  export type Font = {
    unitsPerEm: number;
    ascender: number;
    descender: number;
    getPath(
      text: string,
      x: number,
      y: number,
      fontSize: number,
      options?: RenderOptions,
    ): Path;
    getAdvanceWidth(
      text: string,
      fontSize: number,
      options?: RenderOptions,
    ): number;
  };
  const opentype: { parse(buffer: ArrayBuffer): Font };
  export default opentype;
}
