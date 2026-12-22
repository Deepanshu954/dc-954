import localFont from 'next/font/local';

// Saira is for everything people read. This file can change width as well as weight.
export const saira = localFont({
  src: '../node_modules/@fontsource-variable/saira/files/saira-latin-wdth-normal.woff2',
  weight: '100 900',
  declarations: [{ prop: 'font-stretch', value: '50% 125%' }],
  variable: '--font-saira',
});

// B612 Mono is for status codes and labels printed on parts. It was drawn for aircraft cockpit screens.
export const b612 = localFont({
  src: '../node_modules/@fontsource/b612-mono/files/b612-mono-latin-400-normal.woff2',
  weight: '400',
  variable: '--font-b612',
  preload: false,
});
