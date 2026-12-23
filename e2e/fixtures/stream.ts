import { readFileSync } from "node:fs";
import path from "node:path";
import type { Page } from "@playwright/test";

/*
 * Stands in for the public demo streams, so tests need no network. The clip is
 * four seconds of a moving red square, recorded for this project in Chrome.
 * The playlist repeats it to make a 40 second film.
 */
const CLIP_SECONDS = 4;
const REPEATS = 10;
export const FILM_SECONDS = CLIP_SECONDS * REPEATS;

const read = (name: string) => readFileSync(path.join(__dirname, "stream", name));
const clip = read("clip.m4s");
const init = read("init.mp4");

const master = `#EXTM3U
#EXT-X-MEDIA:TYPE=SUBTITLES,GROUP-ID="subs",NAME="English",LANGUAGE="en",URI="subs.m3u8"
#EXT-X-STREAM-INF:BANDWIDTH=100000,RESOLUTION=640x360,CODECS="avc1.42E01E",SUBTITLES="subs"
low.m3u8
#EXT-X-STREAM-INF:BANDWIDTH=200000,RESOLUTION=1280x720,CODECS="avc1.42E01E",SUBTITLES="subs"
high.m3u8
`;

const video = `#EXTM3U
#EXT-X-VERSION:7
#EXT-X-TARGETDURATION:5
#EXT-X-PLAYLIST-TYPE:VOD
#EXT-X-MAP:URI="init.mp4"
${`#EXTINF:${CLIP_SECONDS},\nclip.m4s\n`.concat("#EXT-X-DISCONTINUITY\n").repeat(REPEATS).replace(/#EXT-X-DISCONTINUITY\n$/, "")}#EXT-X-ENDLIST
`;

const subs = `#EXTM3U
#EXT-X-TARGETDURATION:${FILM_SECONDS}
#EXT-X-PLAYLIST-TYPE:VOD
#EXTINF:${FILM_SECONDS},
subs.vtt
#EXT-X-ENDLIST
`;

const vtt = "WEBVTT\n\n00:00.000 --> 00:39.000\nA red square moves.\n";

const headers = { "access-control-allow-origin": "*" };
const playlist = "application/vnd.apple.mpegurl";

function respond(url: string) {
  if (url.endsWith("/init.mp4")) return { body: init, contentType: "video/mp4" };
  if (url.endsWith("/clip.m4s")) return { body: clip, contentType: "video/iso.segment" };
  if (url.endsWith("/subs.vtt")) return { body: vtt, contentType: "text/vtt" };
  if (url.endsWith("/subs.m3u8")) return { body: subs, contentType: playlist };
  if (/\/(low|high)\.m3u8$/.test(url)) return { body: video, contentType: playlist };
  return { body: master, contentType: playlist };
}

export const STREAM_HOSTS = /^https:\/\/(demo\.unified-streaming\.com|test-streams\.mux\.dev)\//;

export async function mockStream(page: Page) {
  await page.route(STREAM_HOSTS, (route) => route.fulfill({ ...respond(route.request().url()), headers }));
}
