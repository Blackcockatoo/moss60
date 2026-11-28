import { LUCAS_DIGITS } from "./sequences.ts";

export interface LucasSector {
  index: number;
  digit: number;
  loci: number;
  degrees: number;
  startDeg: number;
  endDeg: number;
  start: number;
  end: number;
}

/** Each Lucas digit owns that many of the sixty 6° loci. */
export function lucasSectors(): LucasSector[] {
  let cursor = 0;
  return LUCAS_DIGITS.map((digit, index) => {
    const degrees = digit * 6;
    const sector: LucasSector = {
      index,
      digit,
      loci: digit,
      degrees,
      startDeg: cursor,
      endDeg: cursor + degrees,
      start: (cursor * Math.PI) / 180,
      end: ((cursor + degrees) * Math.PI) / 180,
    };
    cursor += degrees;
    return sector;
  });
}

export function sectorDegreeSum(): number {
  return lucasSectors().reduce((sum, sector) => sum + sector.degrees, 0);
}

export function sectorAt(angle: number): LucasSector {
  const deg = ((angle * 180) / Math.PI) % 360;
  const wrapped = deg < 0 ? deg + 360 : deg;
  return lucasSectors().find((sector) => wrapped >= sector.startDeg && wrapped < sector.endDeg) ?? lucasSectors()[0]!;
}
