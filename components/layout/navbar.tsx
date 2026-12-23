import { Search } from "lucide-react";
import { Suspense } from "react";
import { getRecentReleases } from "@/lib/tmdb/queries";
import { Logo } from "./logo";
import { MobileMenu } from "./mobile-menu";
import { navIconButton } from "./nav-icon-button";
import { NavLinks, NavLinksView } from "./nav-links";
import { Notifications } from "./notifications";
import { SearchDialog } from "./search-dialog";

/** Overlays the page. Pages without a hero add `pt-(--nav-height)`. */
export async function Navbar() {
  const releases = await getRecentReleases();

  return (
    <header className="absolute inset-x-0 top-0 z-30">
      <div className="container-page flex h-(--nav-height) items-center justify-between lg:grid lg:grid-cols-[1fr_auto_1fr]">
        <Logo />
        <nav
          aria-label="Main"
          className="hidden rounded-panel border-3 border-black-12 bg-black-06 p-[5px] lg:block 2xl:border-4 2xl:p-1.5"
        >
          {/* The path isn't known while prerendering dynamic routes. */}
          <Suspense fallback={<NavLinksView layout="pill" pathname={null} />}>
            <NavLinks layout="pill" />
          </Suspense>
        </nav>
        <div className="-mr-2.5 hidden justify-end lg:flex 2xl:gap-1">
          <SearchDialog>
            <button type="button" aria-label="Search" className={navIconButton}>
              <Search aria-hidden strokeWidth={1.75} />
            </button>
          </SearchDialog>
          <Notifications releases={releases.ok ? releases.data : null} />
        </div>
        <div className="lg:hidden">
          <MobileMenu />
        </div>
      </div>
    </header>
  );
}
