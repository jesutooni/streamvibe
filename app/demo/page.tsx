import type { Metadata } from "next";
import { MessagePage } from "@/components/layout/message-page";

export const metadata: Metadata = { title: "This is a demo", robots: { index: false } };

export default function DemoPage() {
  return (
    <MessagePage title="This is a demo">
      <p>
        StreamVibe is a portfolio project, not a real streaming service. It has no social accounts
        or legal documents, so the link you followed leads here instead.
      </p>
      <p>Nothing here takes payment or creates an account.</p>
    </MessagePage>
  );
}
