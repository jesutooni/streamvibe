import { DEMO_PAGE } from "./site";

export interface NavLink {
  label: string;
  href: string;
}

export const mainNav: NavLink[] = [
  { label: "Home", href: "/" },
  { label: "Movies & Shows", href: "/browse" },
  { label: "Support", href: "/support" },
  { label: "Subscriptions", href: "/subscriptions" },
];

/** Path prefixes that count as part of a nav item, besides its own href. */
const sectionPrefixes: Record<string, string[]> = {
  "/browse": ["/movie", "/show", "/watch"],
};

export function isActiveLink(href: string, pathname: string) {
  if (href === "/") return pathname === "/";
  return [href, ...(sectionPrefixes[href] ?? [])].some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
}

export const footerColumns: { title: string; links: NavLink[] }[] = [
  {
    title: "Home",
    links: [
      { label: "Categories", href: "/#categories" },
      { label: "Devices", href: "/#devices" },
      { label: "Pricing", href: "/#pricing" },
      { label: "FAQ", href: "/#faq" },
    ],
  },
  {
    title: "Movies",
    links: [
      { label: "Genres", href: "/browse#movie-genres" },
      { label: "Trending", href: "/browse#movie-trending" },
      { label: "New Release", href: "/browse#movie-new" },
      { label: "Popular", href: "/browse#movie-popular" },
    ],
  },
  {
    title: "Shows",
    links: [
      { label: "Genres", href: "/browse?tab=shows#show-genres" },
      { label: "Trending", href: "/browse?tab=shows#show-trending" },
      { label: "New Release", href: "/browse?tab=shows#show-new" },
      { label: "Popular", href: "/browse?tab=shows#show-popular" },
    ],
  },
  { title: "Support", links: [{ label: "Contact Us", href: "/support" }] },
  {
    title: "Subscription",
    links: [
      { label: "Plans", href: "/subscriptions" },
      { label: "Features", href: "/subscriptions#compare" },
    ],
  },
];

export const socialLinks = [
  { label: "Facebook", icon: "facebook", href: DEMO_PAGE },
  { label: "Twitter", icon: "twitter", href: DEMO_PAGE },
  { label: "LinkedIn", icon: "linkedin", href: DEMO_PAGE },
] as const;

export const legalLinks: NavLink[] = [
  { label: "Terms of Use", href: DEMO_PAGE },
  { label: "Privacy Policy", href: DEMO_PAGE },
  { label: "Cookie Policy", href: DEMO_PAGE },
];
