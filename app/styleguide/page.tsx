import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTrending } from "@/lib/tmdb/queries";
import { Styleguide } from "./styleguide";

export const metadata: Metadata = { title: "Styleguide", robots: { index: false } };

export default async function StyleguidePage() {
  if (process.env.NODE_ENV === "production") notFound();

  const [movies, shows] = await Promise.all([getTrending("movie"), getTrending("show")]);
  return (
    <Styleguide movies={movies.ok ? movies.data.slice(0, 12) : []} shows={shows.ok ? shows.data.slice(0, 12) : []} />
  );
}
