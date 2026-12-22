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
import cellsLarge from './pictures/cells-1600.webp';
import cellsSmall from './pictures/cells-900.webp';
import memoryTall from './pictures/memory-tall-1000.webp';
import memoryWideSmall from './pictures/memory-wide-1200.webp';
import memoryWideLarge from './pictures/memory-wide-2240.webp';
import mysticLarge from './pictures/mystic-india-1600.webp';
import mysticSmall from './pictures/mystic-india-900.webp';
import sentinelLarge from './pictures/sentinel-1600.webp';
import sentinelSmall from './pictures/sentinel-900.webp';
import skylineLitSmall from './pictures/skyline-lit-1200.webp';
import skylineLitLarge from './pictures/skyline-lit-2240.webp';
import skylineStandbySmall from './pictures/skyline-standby-1200.webp';
import skylineStandbyLarge from './pictures/skyline-standby-2240.webp';
import tinyscaleSmall from './pictures/tinyscale-1200.webp';
import tinyscaleLarge from './pictures/tinyscale-2240.webp';

/** The same picture in different widths, the largest last. The browser picks one that fits the screen. */
export type Picture = StaticImageData[];

// The whole board, in both moods: standby is cool and dim, lit is the board at work.
export const boardWide = { lit: [wideLitSmall, wideLitLarge], standby: [wideStandbySmall, wideStandbyLarge] };
export const boardTall = { lit: [tallLitSmall, tallLitLarge], standby: [tallStandbySmall, tallStandbyLarge] };

export const tinyscalePicture = [tinyscaleSmall, tinyscaleLarge];
export const sentinelPicture = [sentinelSmall, sentinelLarge];
export const mysticPicture = [mysticSmall, mysticLarge];
export const cellsPicture = [cellsSmall, cellsLarge];

// Looking along the five memory slots, from the board's edge.
export const memory = { wide: [memoryWideSmall, memoryWideLarge], tall: [memoryTall] };

// The antenna in front of the board, again in both moods.
export const skyline = { lit: [skylineLitSmall, skylineLitLarge], standby: [skylineStandbySmall, skylineStandbyLarge] };

export const widthsOf = (picture: Picture) => picture.map(({ src, width }) => `${src} ${width}w`).join(', ');
