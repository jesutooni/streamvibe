import type { Metadata } from "next";
import { DetailPage, DetailUnavailable } from "@/components/detail/detail-page";
import { popularTitleParams, resolveTitle, titleMetadata } from "@/lib/detail-page";

type Props = PageProps<"/movie/[id]">;

// Finishing the page before responding lets an unknown id return a real 404 status.
export const ensureStatic = "navigation";
export const instant = false;
export const generateStaticParams = () => popularTitleParams("movie");

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return titleMetadata("movie", (await params).id);
}

export default async function MoviePage({ params }: Props) {
  const title = await resolveTitle("movie", (await params).id);
  return title.ok ? <DetailPage title={title.data} /> : <DetailUnavailable type="movie" />;
}
