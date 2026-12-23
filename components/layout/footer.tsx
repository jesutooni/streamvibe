import Link from "next/link";
import { SocialIcon } from "@/components/icons";
import { footerColumns, legalLinks, socialLinks } from "@/config/nav";
import { site } from "@/config/site";

const linkStyle = "transition-colors hoverable:hover:text-white";
/** Fingers need more room than the design's spacing gives. */
const touchStyle = "pointer-coarse:inline-flex pointer-coarse:min-h-11 pointer-coarse:min-w-11 pointer-coarse:items-center";

function Credit({ name, url }: { name: string; url?: string }) {
  if (!url) return name;
  return (
    <a href={url} target="_blank" rel="noreferrer" className={`underline underline-offset-4 ${linkStyle}`}>
      {name}
    </a>
  );
}

export function Footer() {
  return (
    <footer className="mt-(--section-gap) bg-black-06 pt-[50px] pb-5 md:pt-20 xl:pb-10 2xl:pt-[100px] 2xl:pb-[50px]">
      <div className="container-page">
        <div className="grid grid-cols-2 gap-x-5 gap-y-[30px] md:grid-cols-3 lg:grid-cols-[repeat(5,1fr)_auto] 2xl:gap-x-[30px]">
          {footerColumns.map((column) => (
            <nav key={column.title} aria-label={`Footer: ${column.title}`}>
              <h2 className="text-small-heading font-semibold">{column.title}</h2>
              <ul className="mt-2 text-body text-grey-60 xl:mt-3.5">
                {column.links.map((link) => (
                  <li key={link.label}>
                    <Link href={link.href} className={`inline-block py-1 xl:py-[5px] ${touchStyle} ${linkStyle}`}>
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
          <div>
            <h2 className="text-small-heading font-semibold">Connect With Us</h2>
            <ul className="mt-4 flex flex-wrap gap-2.5 2xl:mt-6 2xl:gap-3.5">
              {socialLinks.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    aria-label={link.label}
                    className="flex size-11 items-center justify-center rounded-control border border-black-15 bg-black-10 transition-colors 2xl:size-14 hoverable:hover:bg-black-15"
                  >
                    <SocialIcon name={link.icon} className="size-5 2xl:size-6" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-[50px] border-t border-black-15 pt-5 text-sm text-grey-60 xl:mt-20 2xl:mt-[100px] 2xl:text-lg">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <p>
              © {site.copyrightYear} {site.name}, All Rights Reserved
            </p>
            <ul className="flex">
              {legalLinks.map((link) => (
                <li
                  key={link.label}
                  className="border-black-15 not-first:ml-4 not-first:border-l not-first:pl-4"
                >
                  <Link href={link.href} className={`inline-block py-1 ${touchStyle} ${linkStyle}`}>
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-5 flex flex-col gap-4 md:flex-row md:items-end md:justify-between md:gap-10">
            <div className="space-y-1">
              <p>{site.demoNotice}</p>
              <p>
                Design by <Credit {...site.designer} />. Built by <Credit {...site.developer} />.
              </p>
            </div>
            <div className="flex flex-col gap-2 md:max-w-sm md:items-end md:text-right">
              {/* eslint-disable-next-line @next/next/no-img-element -- a static SVG needs no optimisation */}
              <img src="/brand/tmdb.svg" alt="TMDB" width={92} height={12} className="h-3 w-[92px]" />
              <p>{site.tmdbNotice}</p>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
