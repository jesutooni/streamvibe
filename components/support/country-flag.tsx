import { AE, AU, BR, CA, DE, FR, GB, GH, IN, JP, KE, NG, US, ZA } from "country-flag-icons/react/3x2";
import type { CountryCode } from "@/config/countries";

const flags = { AE, AU, BR, CA, DE, FR, GB, GH, IN, JP, KE, NG, US, ZA } satisfies Record<CountryCode, unknown>;

/** Drawn as SVG because Windows has no flag emoji. */
export function CountryFlag({ code, className }: { code: CountryCode; className?: string }) {
  const Flag = flags[code];
  return <Flag aria-hidden className={className} />;
}
