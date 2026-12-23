// A ride is one file that holds all of its pictures. board/camera/film.js packs it:
// four bytes for the length of the index, the index as [frame, size] pairs, and then the pictures.

/** Reads a ride while it arrives, and hands over every picture as soon as it's complete. */
export async function unpack(file: ReadableStream<Uint8Array>, onPicture: (frame: number, picture: Blob, all: number) => void) {
  const reader = file.getReader();
  let rest = new Uint8Array();

  /** Waits until this many bytes have arrived, and takes them off the front. */
  async function take(size: number) {
    const taken = new Uint8Array(size);

    for (let filled = 0; filled < size; ) {
      if (rest.length === 0) {
        const { value, done } = await reader.read();
        if (done) throw new Error('The ride stopped halfway');
        rest = value as Uint8Array<ArrayBuffer>;
      }

      const part = rest.subarray(0, size - filled);
      taken.set(part, filled);
      filled += part.length;
      rest = rest.subarray(part.length);
    }

    return taken;
  }

  const indexSize = new DataView((await take(4)).buffer).getUint32(0, true);
  const index: [frame: number, size: number][] = JSON.parse(new TextDecoder().decode(await take(indexSize)));

  for (const [frame, size] of index) onPicture(frame, new Blob([await take(size)], { type: 'image/avif' }), index.length);
}
