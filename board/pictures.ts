// Still pictures of the finished board. They were taken once from the 3D files in assets/,
// so the page gets the look without running any 3D. board/pictures/README.md says how.

import type { StaticImageData } from 'next/image';

import antennaLit from './pictures/antenna-lit-900.webp';
import antennaStandby from './pictures/antenna-standby-900.webp';
import tallLitLarge from './pictures/board-tall-lit-1200.webp';
import tallLitSmall from './pictures/board-tall-lit-800.webp';
import tallStandbyLarge from './pictures/board-tall-standby-1200.webp';
import tallStandbySmall from './pictures/board-tall-standby-800.webp';
import wideLitSmall from './pictures/board-wide-lit-1600.webp';
import wideLitLarge from './pictures/board-wide-lit-2560.webp';
import wideStandbySmall from './pictures/board-wide-standby-1600.webp';
import wideStandbyLarge from './pictures/board-wide-standby-2560.webp';
import cellsLarge from './pictures/cells-1600.webp';
import cellsSmall from './pictures/cells-900.webp';
import memory2023Large from './pictures/memory-2023-1440.webp';
import memory2023Small from './pictures/memory-2023-720.webp';
import memory2024Large from './pictures/memory-2024-1440.webp';
import memory2024Small from './pictures/memory-2024-720.webp';
import memory2025Large from './pictures/memory-2025-1440.webp';
import memory2025Small from './pictures/memory-2025-720.webp';
import memory2026Large from './pictures/memory-2026-1440.webp';
import memory2026Small from './pictures/memory-2026-720.webp';
import memory2027Large from './pictures/memory-2027-1440.webp';
import memory2027Small from './pictures/memory-2027-720.webp';
import mysticLarge from './pictures/mystic-india-1600.webp';
import mysticSmall from './pictures/mystic-india-900.webp';
import sentinelLarge from './pictures/sentinel-1600.webp';
import sentinelSmall from './pictures/sentinel-900.webp';
import tinyscaleSmall from './pictures/tinyscale-1200.webp';
import tinyscaleLarge from './pictures/tinyscale-2240.webp';

/** The same picture in different widths. The browser picks one that fits the screen. */
export type Picture = StaticImageData[];

// The whole board, in both moods: standby is cool and dim, lit is the board at work.
export const boardWide = { lit: [wideLitSmall, wideLitLarge], standby: [wideStandbySmall, wideStandbyLarge] };
export const boardTall = { lit: [tallLitSmall, tallLitLarge], standby: [tallStandbySmall, tallStandbyLarge] };

export const tinyscalePicture = [tinyscaleSmall, tinyscaleLarge];
export const sentinelPicture = [sentinelSmall, sentinelLarge];
export const mysticPicture = [mysticSmall, mysticLarge];
export const cellsPicture = [cellsSmall, cellsLarge];
export const antenna = { lit: [antennaLit], standby: [antennaStandby] };

export const memoryPictures: Record<string, Picture> = {
  2023: [memory2023Small, memory2023Large],
  2024: [memory2024Small, memory2024Large],
  2025: [memory2025Small, memory2025Large],
  2026: [memory2026Small, memory2026Large],
  2027: [memory2027Small, memory2027Large],
};

export const widthsOf = (picture: Picture) => picture.map(({ src, width }) => `${src} ${width}w`).join(', ');
