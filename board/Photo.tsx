import { type Picture, widthsOf } from './pictures.ts';

type Props = {
  picture: Picture;
  /** How wide the picture is on screen, so the browser can pick a file. */
  sizes: string;
  /** Empty when the text beside the picture already says it all. */
  alt: string;
  className?: string;
};

export function Photo({ picture, sizes, alt, className }: Props) {
  const largest = picture[picture.length - 1]!;

  return (
    <img
      className={className}
      src={largest.src}
      srcSet={widthsOf(picture)}
      sizes={sizes}
      width={largest.width}
      height={largest.height}
      alt={alt}
      loading="lazy"
      decoding="async"
    />
  );
}
