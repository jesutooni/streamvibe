import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { site } from "@/config/site";

export const alt = site.name;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Read while building, so the image is made once.
const logo = await readFile(join(process.cwd(), "public/brand/logo.svg"), "base64");

/** Share image for pages without a backdrop of their own. */
export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          width: "100%",
          height: "100%",
          background: "linear-gradient(222deg, #3d0505, #141414 45%)",
        }}
      >
        {/* eslint-disable-next-line jsx-a11y/alt-text -- drawn into a PNG, not a page */}
        <img src={`data:image/svg+xml;base64,${logo}`} width={664} height={200} />
      </div>
    ),
    size,
  );
}
