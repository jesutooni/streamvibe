import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it } from "vitest";
import { Notifications } from "@/components/layout/notifications";

it("says so when new releases couldn't be loaded", async () => {
  render(<Notifications releases={null} />);
  await userEvent.click(screen.getByRole("button", { name: "New releases" }));
  expect(screen.getByRole("dialog", { name: "New releases" })).toHaveTextContent("We couldn't load new releases");
});
