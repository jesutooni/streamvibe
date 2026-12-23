"use client";

import { Star } from "lucide-react";
import { useId, useRef, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import { reviewLimits, type LocalReview } from "@/stores/app-store";

type Draft = Pick<LocalReview, "name" | "rating" | "text">;
type Errors = Partial<Record<keyof Draft, string>>;

const inputStyle =
  "mt-2 w-full rounded-control border border-black-15 bg-black-06 px-4 py-3 text-base text-white placeholder:text-grey-60 aria-invalid:border-red-60";

function validate({ name, rating, text }: Draft): Errors {
  return {
    ...(!name && { name: "Enter your name." }),
    ...(!rating && { rating: "Choose a star rating." }),
    ...(!text && { text: "Write a few words about it." }),
  };
}

export function ReviewForm({ onSubmit }: { onSubmit: (review: Draft) => void }) {
  const id = useId();
  const form = useRef<HTMLFormElement>(null);
  const [rating, setRating] = useState(0);
  const [errors, setErrors] = useState<Errors>({});

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const draft = { name: String(data.get("name")).trim(), rating, text: String(data.get("text")).trim() };
    const found = validate(draft);
    setErrors(found);
    const firstInvalid = (["name", "rating", "text"] as const).find((field) => found[field]);
    if (firstInvalid) form.current?.querySelector<HTMLElement>(`[name="${firstInvalid}"]`)?.focus();
    else onSubmit(draft);
  }

  const describe = (field: keyof Draft) => ({
    "aria-invalid": errors[field] ? true : undefined,
    "aria-describedby": errors[field] ? `${id}-${field}-error` : undefined,
  });
  const errorText = (field: keyof Draft) =>
    errors[field] && (
      <p id={`${id}-${field}-error`} className="mt-1.5 text-sm text-red-60">
        {errors[field]}
      </p>
    );

  return (
    <form ref={form} noValidate onSubmit={handleSubmit} className="mt-6 space-y-5">
      <div>
        <label htmlFor={`${id}-name`} className="text-body font-medium">
          Name
        </label>
        <input
          id={`${id}-name`}
          name="name"
          required
          maxLength={reviewLimits.name}
          autoComplete="name"
          className={inputStyle}
          {...describe("name")}
        />
        {errorText("name")}
      </div>
      <fieldset>
        <legend className="text-body font-medium">Rating</legend>
        <div className="mt-1 -ml-2 flex">
          {[1, 2, 3, 4, 5].map((value) => (
            <label
              key={value}
              className="cursor-pointer rounded-control p-2 has-focus-visible:outline-2 has-focus-visible:outline-white"
            >
              <input
                type="radio"
                name="rating"
                value={value}
                required
                checked={rating === value}
                onChange={() => setRating(value)}
                className="sr-only"
                {...describe("rating")}
              />
              <Star
                aria-hidden
                className={cn("size-7 stroke-none", value <= rating ? "fill-red-45" : "fill-grey-60")}
              />
              <span className="sr-only">{value === 1 ? "1 star" : `${value} stars`}</span>
            </label>
          ))}
        </div>
        {errorText("rating")}
      </fieldset>
      <div>
        <label htmlFor={`${id}-text`} className="text-body font-medium">
          Review
        </label>
        <textarea
          id={`${id}-text`}
          name="text"
          required
          rows={5}
          maxLength={reviewLimits.text}
          className={cn(inputStyle, "resize-y")}
          {...describe("text")}
        />
        {errorText("text")}
      </div>
      <Button type="submit" className="w-full">
        Save Review
      </Button>
    </form>
  );
}
