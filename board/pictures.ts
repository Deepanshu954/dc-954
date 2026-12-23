// Still pictures of the finished board. They were taken once from the 3D files in assets/,
// so the page gets the look without running any 3D. board/camera/README.md says how.

import type { StaticImageData } from 'next/image';

import tallLitLarge from './pictures/board-tall-lit-1200.webp';
import tallLitSmall from './pictures/board-tall-lit-800.webp';
import tallStandbyLarge from './pictures/board-tall-standby-1200.webp';
import tallStandbySmall from './pictures/board-tall-standby-800.webp';
import wideLitSmall from './pictures/board-wide-lit-1600.webp';
import wideLitLarge from './pictures/board-wide-lit-2560.webp';
import wideStandbySmall from './pictures/board-wide-standby-1600.webp';
import wideStandbyLarge from './pictures/board-wide-standby-2560.webp';
import cellsDarkLarge from './pictures/cells-dark-1600.webp';
import cellsDarkSmall from './pictures/cells-dark-900.webp';
import cellsLitLarge from './pictures/cells-lit-1600.webp';
import cellsLitSmall from './pictures/cells-lit-900.webp';
import memoryTallLit from './pictures/memory-tall-lit-1000.webp';
import memoryTallStandby from './pictures/memory-tall-standby-1000.webp';
import memoryWideLitSmall from './pictures/memory-wide-lit-1200.webp';
import memoryWideLitLarge from './pictures/memory-wide-lit-2240.webp';
import memoryWideStandbySmall from './pictures/memory-wide-standby-1200.webp';
import memoryWideStandbyLarge from './pictures/memory-wide-standby-2240.webp';
import mysticLarge from './pictures/mystic-india-1600.webp';
import mysticSmall from './pictures/mystic-india-900.webp';
import sentinelLitLarge from './pictures/sentinel-lit-1600.webp';
import sentinelLitSmall from './pictures/sentinel-lit-900.webp';
import sentinelStandbyLarge from './pictures/sentinel-standby-1600.webp';
import sentinelStandbySmall from './pictures/sentinel-standby-900.webp';
import skylineLitSmall from './pictures/skyline-lit-1200.webp';
import skylineLitLarge from './pictures/skyline-lit-2240.webp';
import skylineStandbySmall from './pictures/skyline-standby-1200.webp';
import skylineStandbyLarge from './pictures/skyline-standby-2240.webp';
import tinyscaleSmall from './pictures/tinyscale-lit-1200.webp';
import tinyscaleLarge from './pictures/tinyscale-lit-2240.webp';

/** The same picture in different widths, the largest last. The browser picks one that fits the screen. */
export type Picture = StaticImageData[];

// The whole board, in both moods: standby is cool and dim, lit is the board at work.
export const boardWide = { lit: [wideLitSmall, wideLitLarge], standby: [wideStandbySmall, wideStandbyLarge] };
export const boardTall = { lit: [tallLitSmall, tallLitLarge], standby: [tallStandbySmall, tallStandbyLarge] };

export const tinyscalePicture = [tinyscaleSmall, tinyscaleLarge];
export const sentinelPicture = { lit: [sentinelLitSmall, sentinelLitLarge], standby: [sentinelStandbySmall, sentinelStandbyLarge] };
export const mysticPicture = [mysticSmall, mysticLarge];

// The 700 cells, all of them lit and all of them dark. The page lights them one by one.
export const cellsPicture = { lit: [cellsLitSmall, cellsLitLarge], dark: [cellsDarkSmall, cellsDarkLarge] };

// Looking along the five memory slots, from the board's edge.
export const memory = {
  wide: { lit: [memoryWideLitSmall, memoryWideLitLarge], standby: [memoryWideStandbySmall, memoryWideStandbyLarge] },
  tall: { lit: [memoryTallLit], standby: [memoryTallStandby] },
};

// The antenna in front of the board, again in both moods.
export const skyline = { lit: [skylineLitSmall, skylineLitLarge], standby: [skylineStandbySmall, skylineStandbyLarge] };

export const widthsOf = (picture: Picture) => picture.map(({ src, width }) => `${src} ${width}w`).join(', ');
