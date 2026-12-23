import type { Metadata } from "next";
import { DetailPage, DetailUnavailable } from "@/components/detail/detail-page";
import { popularTitleParams, resolveTitle, titleMetadata } from "@/lib/detail-page";

type Props = PageProps<"/show/[id]">;

// Finishing the page before responding lets an unknown id return a real 404 status.
export const ensureStatic = "navigation";
export const instant = false;
export const generateStaticParams = () => popularTitleParams("show");

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return titleMetadata("show", (await params).id);
}

export default async function ShowPage({ params }: Props) {
  const title = await resolveTitle("show", (await params).id);
  return title.ok ? <DetailPage title={title.data} /> : <DetailUnavailable type="show" />;
}
