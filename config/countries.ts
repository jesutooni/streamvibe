export interface Country {
  code: string;
  name: string;
  dialCode: string;
}

/** Countries offered beside the phone field, in alphabetical order. Each needs a flag in `country-flag.tsx`. */
export const countries = [
  { code: "AU", name: "Australia", dialCode: "+61" },
  { code: "BR", name: "Brazil", dialCode: "+55" },
  { code: "CA", name: "Canada", dialCode: "+1" },
  { code: "FR", name: "France", dialCode: "+33" },
  { code: "DE", name: "Germany", dialCode: "+49" },
  { code: "GH", name: "Ghana", dialCode: "+233" },
  { code: "IN", name: "India", dialCode: "+91" },
  { code: "JP", name: "Japan", dialCode: "+81" },
  { code: "KE", name: "Kenya", dialCode: "+254" },
  { code: "NG", name: "Nigeria", dialCode: "+234" },
  { code: "ZA", name: "South Africa", dialCode: "+27" },
  { code: "AE", name: "United Arab Emirates", dialCode: "+971" },
  { code: "GB", name: "United Kingdom", dialCode: "+44" },
  { code: "US", name: "United States", dialCode: "+1" },
] as const satisfies Country[];

export type CountryCode = (typeof countries)[number]["code"];

/** From the design. */
export const defaultCountry: CountryCode = "IN";
