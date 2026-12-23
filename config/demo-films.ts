/*
 * Openly licensed films that stand in for every title. Licences were checked on
 * each film's own site. These are public test streams, so they may disappear.
 */
export interface DemoFilm {
  title: string;
  creator: string;
  licence: string;
  licenceUrl: string;
  website: string;
  /** HLS playlist. */
  streamUrl: string;
}

const LICENCE = { licence: "CC BY 3.0", licenceUrl: "https://creativecommons.org/licenses/by/3.0/" };

export const demoFilms: DemoFilm[] = [
  {
    title: "Tears of Steel",
    creator: "Blender Foundation",
    ...LICENCE,
    website: "https://mango.blender.org",
    streamUrl:
      "https://demo.unified-streaming.com/k8s/features/stable/video/tears-of-steel/tears-of-steel.ism/.m3u8",
  },
  {
    title: "Big Buck Bunny",
    creator: "Blender Foundation",
    ...LICENCE,
    website: "https://peach.blender.org",
    streamUrl: "https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8",
  },
];

/** The same title always gets the same film. `key` comes from `titleKey`. */
export function demoFilmFor(key: string): DemoFilm {
  let hash = 0;
  for (const character of key) hash = (hash * 31 + character.charCodeAt(0)) >>> 0;
  return demoFilms[hash % demoFilms.length];
}
