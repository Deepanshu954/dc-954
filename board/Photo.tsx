import { type Picture, widthsOf } from './pictures.ts';

type Props = {
  picture: Picture;
  /** A taller view of the same thing, for phones. */
  tall?: Picture;
  /** How wide the picture is on screen, so the browser can pick a file. */
  sizes: string;
  /** Empty when the text beside the picture already says it all. */
  alt: string;
  className?: string;
  /** Pictures wait until they're nearly in view. The ones at the top of the page load at once. */
  loading?: 'lazy' | 'eager';
  fetchPriority?: 'high' | 'auto';
};

export function Photo({ picture, tall, sizes, alt, className, loading = 'lazy', fetchPriority }: Props) {
  const largest = picture.at(-1)!;

  const image = (
    <img
      className={className}
      src={largest.src}
      srcSet={widthsOf(picture)}
      sizes={sizes}
      width={largest.width}
      height={largest.height}
      alt={alt}
      loading={loading}
      decoding="async"
      fetchPriority={fetchPriority}
    />
  );

  if (!tall) return image;

  return (
    <picture>
      <source
        media="(max-width: 759px)"
        srcSet={widthsOf(tall)}
        sizes={sizes}
        width={tall.at(-1)!.width}
        height={tall.at(-1)!.height}
      />
      {image}
    </picture>
  );
}
