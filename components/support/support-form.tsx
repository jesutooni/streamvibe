"use client";

import { Check, ChevronDown, CircleCheck } from "lucide-react";
import Link from "next/link";
import { useId, useRef, useState, type FormEvent, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { Button } from "@/components/ui/button";
import { countries, defaultCountry, type CountryCode } from "@/config/countries";
import { DEMO_PAGE } from "@/config/site";
import { cn } from "@/lib/cn";
import {
  type SupportErrors,
  type SupportField,
  supportFields,
  supportLimits,
  validateSupport,
} from "@/lib/support-form";
import { useHydrated } from "@/lib/use-hydrated";
import { CountryFlag } from "./country-flag";

const inputStyle =
  "w-full rounded-control border border-black-15 bg-black-08 px-4 text-base text-white placeholder:text-ellipsis placeholder:text-grey-60 max-xl:placeholder:text-sm aria-invalid:border-red-60 2xl:px-5 2xl:text-lg";
const inputHeight = "h-[53px] 2xl:h-[67px]";

function CountrySelect() {
  const [code, setCode] = useState<CountryCode>(defaultCountry);
  return (
    <div className="relative flex w-[78px] shrink-0 items-center justify-between rounded-control border border-black-15 bg-black-08 px-2 has-focus-visible:outline-2 has-focus-visible:outline-offset-3 has-focus-visible:outline-white 2xl:w-[98px] 2xl:px-3">
      <CountryFlag code={code} className="h-6 w-9 rounded-[2px] 2xl:h-[30px] 2xl:w-[45px]" />
      <ChevronDown aria-hidden className="size-4 text-grey-60 2xl:size-5" />
      {/* The real select sits on top, unseen, so phones and keyboards get their own picker. */}
      <select
        name="country"
        aria-label="Country code"
        autoComplete="off"
        value={code}
        onChange={(event) => setCode(event.target.value as CountryCode)}
        className="absolute inset-0 cursor-pointer bg-black-10 text-base opacity-0"
      >
        {countries.map(({ code: value, name, dialCode }) => (
          <option key={value} value={value}>
            {name} ({dialCode})
          </option>
        ))}
      </select>
    </div>
  );
}

function SentMessage({ onReset }: { onReset: () => void }) {
  return (
    <div className="flex min-h-[420px] flex-1 flex-col items-center justify-center text-center">
      <CircleCheck aria-hidden className="size-12 text-red-60" />
      <h2 tabIndex={-1} className="mt-5 text-card font-semibold outline-none">
        Your form is complete, but nothing was sent
      </h2>
      <p className="mt-2 max-w-md text-body text-grey-60">
        This is a portfolio demo without a support team. Your details were not sent or saved, and they have been
        cleared from this page.
      </p>
      <Button variant="secondary" className="mt-8" onClick={onReset}>
        Fill In Another
      </Button>
    </div>
  );
}

export function SupportForm() {
  const id = useId();
  const panel = useRef<HTMLDivElement>(null);
  const hydrated = useHydrated();
  const [errors, setErrors] = useState<SupportErrors>({});
  const [done, setDone] = useState(false);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const found = validateSupport(new FormData(event.currentTarget));
    setErrors(found);
    const firstInvalid = supportFields.find((field) => found[field]);
    if (firstInvalid) {
      event.currentTarget.querySelector<HTMLElement>(`[name="${firstInvalid}"]`)?.focus();
      return;
    }
    flushSync(() => setDone(true));
    panel.current?.querySelector("h2")?.focus();
  }

  /** Clears an error once it's fixed, without raising new ones mid-typing. */
  function handleChange(event: FormEvent<HTMLFormElement>) {
    if (Object.keys(errors).length === 0) return;
    const found = validateSupport(new FormData(event.currentTarget));
    setErrors(
      Object.fromEntries(supportFields.flatMap((field) => (errors[field] && found[field] ? [[field, found[field]]] : []))),
    );
  }

  function reset() {
    flushSync(() => setDone(false));
    panel.current?.querySelector("input")?.focus();
  }

  const control = (field: SupportField) => ({
    id: `${id}-${field}`,
    name: field,
    required: true,
    "aria-invalid": errors[field] ? true : undefined,
    "aria-describedby": errors[field] ? `${id}-${field}-error` : undefined,
  });

  const errorText = (field: SupportField) =>
    errors[field] && (
      <p id={`${id}-${field}-error`} className="mt-2 text-sm text-red-60 2xl:text-base">
        {errors[field]}
      </p>
    );

  const row = (field: SupportField, label: string, children: ReactNode, className?: string) => (
    <div className={className}>
      <label htmlFor={`${id}-${field}`} className="mb-3 block w-fit text-base font-semibold 2xl:mb-4 2xl:text-lg">
        {label}
      </label>
      {children}
      {errorText(field)}
    </div>
  );

  return (
    <div
      ref={panel}
      id="contact"
      className="flex min-w-0 flex-col rounded-panel border border-black-15 bg-black-06 p-6 xl:p-10 2xl:p-[50px]"
    >
      {done ? (
        <SentMessage onReset={reset} />
      ) : (
        <form
          noValidate
          aria-label="Contact support"
          onSubmit={handleSubmit}
          onChange={handleChange}
          className="grid gap-5 sm:grid-cols-2 xl:gap-y-10 2xl:gap-y-[50px]"
        >
          {row(
            "firstName",
            "First Name",
            <input
              {...control("firstName")}
              placeholder="Enter First Name"
              autoComplete="given-name"
              maxLength={supportLimits.name}
              className={cn(inputStyle, inputHeight)}
            />,
          )}
          {row(
            "lastName",
            "Last Name",
            <input
              {...control("lastName")}
              placeholder="Enter Last Name"
              autoComplete="family-name"
              maxLength={supportLimits.name}
              className={cn(inputStyle, inputHeight)}
            />,
          )}
          {row(
            "email",
            "Email",
            <input
              {...control("email")}
              type="email"
              placeholder="Enter your Email"
              autoComplete="email"
              maxLength={supportLimits.email}
              className={cn(inputStyle, inputHeight)}
            />,
          )}
          {row(
            "phone",
            "Phone Number",
            <div className="flex gap-3">
              <CountrySelect />
              <input
                {...control("phone")}
                type="tel"
                placeholder="Enter Phone Number"
                autoComplete="tel-national"
                maxLength={supportLimits.phone}
                className={cn(inputStyle, inputHeight, "min-w-0 max-xl:px-2.5")}
              />
            </div>,
          )}
          {row(
            "message",
            "Message",
            <textarea
              {...control("message")}
              placeholder="Enter your Message"
              maxLength={supportLimits.message}
              className={cn(inputStyle, "block h-[110px] min-h-[110px] resize-y py-3.5 xl:h-32 2xl:h-[161px] 2xl:py-5")}
            />,
            "sm:col-span-2",
          )}
          <div className="flex flex-col gap-5 sm:col-span-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="flex items-center gap-2">
                <span className="relative flex size-6 shrink-0 2xl:size-7">
                  <input
                    {...control("terms")}
                    type="checkbox"
                    // Unseen and larger than the box drawn below it, to be easier to tap.
                    className="peer absolute -top-2.5 -left-2.5 z-10 size-11 cursor-pointer opacity-0 2xl:size-12"
                  />
                  <span
                    aria-hidden
                    className="size-full rounded-[4px] border border-black-30 bg-black-08 outline-offset-3 outline-white peer-checked:border-red-45 peer-checked:bg-red-45 peer-focus-visible:outline-2 peer-aria-invalid:border-red-60"
                  />
                  <Check
                    aria-hidden
                    className="pointer-events-none absolute inset-0 m-auto hidden size-4 stroke-3 peer-checked:block"
                  />
                </span>
                <label htmlFor={`${id}-terms`} className="cursor-pointer py-1 text-base text-grey-60 pointer-coarse:py-2.5 2xl:text-lg">
                  I agree with{" "}
                  <Link href={DEMO_PAGE} className="underline underline-offset-4 hoverable:hover:text-white">
                    Terms of Use
                  </Link>{" "}
                  and{" "}
                  <Link href={DEMO_PAGE} className="underline underline-offset-4 hoverable:hover:text-white">
                    Privacy Policy
                  </Link>
                </label>
              </div>
              {errorText("terms")}
            </div>
            {/* Before React loads, the browser would submit the form itself and put the values in the URL. */}
            <Button type="submit" disabled={!hydrated} className="disabled:opacity-100">
              Send Message
            </Button>
          </div>
        </form>
      )}
    </div>
  );
}
