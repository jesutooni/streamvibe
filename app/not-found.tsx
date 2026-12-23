import type { Metadata } from "next";
import { MessagePage } from "@/components/layout/message-page";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <MessagePage eyebrow="404" title="We can't find that page">
      <p>The link may be out of date, or the title may no longer be available.</p>
    </MessagePage>
  );
}
