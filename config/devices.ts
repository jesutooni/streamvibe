export type DeviceIconName = "phone" | "tablet" | "tv" | "laptop" | "console" | "vr";

export interface Device {
  icon: DeviceIconName;
  title: string;
  description: string;
}

// StreamVibe is a website, so none of these promise a native app.
export const devices: Device[] = [
  {
    icon: "phone",
    title: "Smartphones",
    description:
      "Open StreamVibe in the browser on your Android phone or iPhone. The layout and player controls adapt to small screens.",
  },
  {
    icon: "tablet",
    title: "Tablet",
    description:
      "Browse and watch on an iPad or Android tablet, in portrait or landscape, with controls sized for touch.",
  },
  {
    icon: "tv",
    title: "Smart TV",
    description:
      "Use your TV's built-in web browser, or connect a laptop and play in fullscreen on the big screen.",
  },
  {
    icon: "laptop",
    title: "Laptops",
    description:
      "Watch in any modern browser on Windows, macOS or Linux, with keyboard shortcuts for every player control.",
  },
  {
    icon: "console",
    title: "Gaming Consoles",
    description:
      "Visit StreamVibe in your console's web browser, where it has one. There is nothing to download or install.",
  },
  {
    icon: "vr",
    title: "VR Headsets",
    description:
      "Open the site in your headset's browser and watch on a large virtual screen, wherever you are sitting.",
  },
];
