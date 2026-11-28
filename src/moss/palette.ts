/** Screen colours. Observatory keeps the black strand in ivory so it reads on a dark field. Paper and drafting draw that strand in true black. */

export type InkTheme = "observatory" | "paper" | "drafting" | "vector" | "glyph" | "instrument";

export interface Ink {
  red: string;
  blue: string;
  ivory: string;
  guide: string;
  neutral: string;
  select: string;
  node: string;
  canvas: string;
  bg: string;
  layer: {
    red: string;
    blue: string;
    black: string;
    guide: string;
    neutral: string;
  };
}

export const PALETTE = {
  red: "#d71932",
  blue: "#174bff",
  ivory: "#f3efe6",
  guide: "#7f8da3",
  neutral: "#8e97a3",
  select: "#e6c36a",
  node: "#f7f4ee",
  canvas: "#0c0f16",
  bg: "#090b10",
} as const;

export const LAYER_COLOR = {
  red: PALETTE.red,
  blue: PALETTE.blue,
  black: PALETTE.ivory,
  guide: PALETTE.guide,
  neutral: PALETTE.neutral,
} as const;

export function paletteFor(theme: InkTheme): Ink {
  if (theme === "paper" || theme === "vector") {
    const ink = theme === "vector" ? "#111111" : "#000000";
    return {
      red: "#d71932",
      blue: "#174bff",
      ivory: ink,
      guide: "#6d6458",
      neutral: "#3e3a34",
      select: "#8a5a12",
      node: "#111111",
      canvas: theme === "vector" ? "#f7f4ee" : "#f7f4ee",
      bg: "#f4f1ea",
      layer: { red: "#d71932", blue: "#174bff", black: ink, guide: "#6d6458", neutral: "#3e3a34" },
    };
  }
  if (theme === "drafting") {
    return {
      red: "#d71932",
      blue: "#174bff",
      ivory: "#000000",
      guide: "#3d5c73",
      neutral: "#1c2830",
      select: "#8a5a12",
      node: "#000000",
      canvas: "#e7f1f8",
      bg: "#d5e4ef",
      layer: { red: "#d71932", blue: "#174bff", black: "#000000", guide: "#3d5c73", neutral: "#1c2830" },
    };
  }
  if (theme === "glyph") {
    return {
      red: "#d71932",
      blue: "#174bff",
      ivory: "#f3efe6",
      guide: "#2a3140",
      neutral: "#8e97a3",
      select: "#e6c36a",
      node: "#f7f4ee",
      canvas: "#07080c",
      bg: "#07080c",
      layer: { red: "#d71932", blue: "#174bff", black: "#f3efe6", guide: "#2a3140", neutral: "#8e97a3" },
    };
  }
  return {
    ...PALETTE,
    layer: { ...LAYER_COLOR },
  };
}
