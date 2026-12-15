/** Target dot size in CSS pixels. The real size is rounded to whole screen pixels so every dot comes out equal. */
export const CELL = 2;

export type DitherState = {
  cell: number;
  width: number;
  height: number;
  ink: number;
  still: boolean;
  pointer: [x: number, y: number];
  zones: [left: number, top: number, right: number, bottom: number, keep: number][];
};
