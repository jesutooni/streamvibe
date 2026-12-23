import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";
import { PlanComparison } from "@/components/plans/plan-comparison";
import { SupportForm } from "@/components/support/support-form";
import { validateSupport } from "@/lib/support-form";
import { useAppStore } from "@/stores/app-store";

const valid = {
  firstName: "Ada",
  lastName: "Obi",
  email: "ada@example.com",
  phone: "0712 345-678",
  message: "Hello",
  terms: "on",
};

function check(changes: Partial<typeof valid> = {}) {
  const data = new FormData();
  for (const [name, value] of Object.entries({ ...valid, ...changes })) if (value) data.set(name, value);
  return validateSupport(data);
}

describe("validateSupport", () => {
  it("accepts a complete form", () => {
    expect(check()).toEqual({});
  });

  it("asks for every missing field, treating spaces as empty", () => {
    expect(Object.keys(validateSupport(new FormData()))).toEqual(Object.keys(valid));
    expect(check({ firstName: "   " })).toEqual({ firstName: "Enter your first name." });
  });

  it("rejects malformed emails and phone numbers", () => {
    for (const email of ["ada", "ada@example", "a da@example.com", "ada@.com", "ada@example..com"]) {
      expect(check({ email }), email).toHaveProperty("email");
    }
    for (const phone of ["12345", "phone", "+254712345678", "123456789012345"]) {
      expect(check({ phone }), phone).toHaveProperty("phone");
    }
    expect(check({ phone: "(071) 234.5678", email: "a.b+c@mail.example.co.uk" })).toEqual({});
  });
});

describe("SupportForm", () => {
  it("points to the first problem, clears errors as they are fixed, then says nothing was sent", async () => {
    const user = userEvent.setup();
    render(<SupportForm />);
    const field = (name: string) => screen.getByRole("textbox", { name });

    await user.type(field("Email"), "ada");
    await user.click(screen.getByRole("button", { name: "Send Message" }));
    expect(field("First Name")).toHaveFocus();
    expect(field("First Name")).toHaveAccessibleDescription("Enter your first name.");
    expect(field("Email")).toHaveAccessibleDescription("Enter an email address like name@example.com.");
    expect(screen.getByRole("checkbox")).toBeInvalid();

    await user.type(field("First Name"), "Ada");
    expect(field("First Name")).toBeValid();
    expect(field("Email")).toBeInvalid();
    await user.type(field("Email"), "@example.com");
    await user.type(field("Last Name"), "Obi");
    await user.selectOptions(screen.getByRole("combobox", { name: "Country code" }), "Kenya (+254)");
    await user.type(field("Phone Number"), "712345678");
    await user.type(field("Message"), "Hello");
    await user.click(screen.getByRole("checkbox", { name: /I agree/ }));
    await user.click(screen.getByRole("button", { name: "Send Message" }));

    const done = screen.getByRole("heading", { name: /nothing was sent/ });
    expect(done).toHaveFocus();

    await user.click(screen.getByRole("button", { name: "Fill In Another" }));
    expect(field("First Name")).toHaveFocus();
    expect(field("First Name")).toHaveValue("");
  });
});

describe("PlanComparison", () => {
  beforeEach(() => useAppStore.setState({ plan: null, billingPeriod: "monthly" }));

  it("follows the billing period and shows one plan at a time on mobile", async () => {
    const user = userEvent.setup();
    render(<PlanComparison />);
    const table = screen.getByRole("table");
    expect(within(table).getByRole("row", { name: /^Price/ })).toHaveTextContent("Price₦900/Month₦1,200/Month₦1,499/Month");

    const panel = () => screen.getByRole("tabpanel");
    expect(panel()).toHaveTextContent("₦1,200/Month");
    await user.click(screen.getByRole("tab", { name: "Premium" }));
    expect(panel()).toHaveTextContent("Watch on four devices simultaneously");

    useAppStore.setState({ billingPeriod: "yearly" });
    await waitFor(() => expect(panel()).toHaveTextContent("₦14,990/Year"));
    expect(within(table).getByRole("row", { name: /^Price/ })).toHaveTextContent("₦9,000/Year");
  });
});
