import React from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { ManShieldProvider } from "@/context/ManShieldContext";
import { clearAllLocalData } from "@/lib/db";
import HomePage from "@/app/page"; 
import SafetyCenterPage from "@/app/safety/page";
import LegalGuidesPage from "@/app/guides/page";
import SupportDirectoryPage from "@/app/directory/page";

vi.mock("next/navigation", () => ({
  usePathname: () => "/",
  useRouter: () => ({ push: vi.fn() }),
}));

function renderWithProvider(ui: React.ReactElement) {
  return render(<ManShieldProvider>{ui}</ManShieldProvider>);
}

describe("ManShield core screens", () => {
  beforeEach(async () => {
    await clearAllLocalData();
  });

  it("renders Home Dashboard with welcome copy, 112/14416 emergency links, and honest empty activity", async () => {
    renderWithProvider(<HomePage />);

    expect( 
      screen.getByRole("heading", { name: /Your safety matters\./i })
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        /A private space for safety resources, guidance and personal documentation\./i
      )
    ).toBeInTheDocument();

    const call112 = screen.getByRole("link", { name: /Call 112/i });
    expect(call112).toHaveAttribute("href", "tel:112");

    const call14416 = screen.getByRole("link", { name: /Call 14416/i });
    expect(call14416).toHaveAttribute("href", "tel:14416");

    expect(
      await screen.findByText(/No local activity recorded yet/i)
    ).toBeInTheDocument();
  });

  it("renders all 7 Safety Center sections and opens detailed guide sheet", () => {
    renderWithProvider(<SafetyCenterPage />);

    const titles = [
      "Immediate danger",
      "Domestic abuse",
      "Online harassment",
      "Cyber blackmail",
      "Stalking",
      "Threats and intimidation",
      "Personal safety planning",
    ];
    for (const title of titles) {
      expect(screen.getByRole("heading", { name: title })).toBeInTheDocument();
    }

    fireEvent.click(screen.getByRole("heading", { name: "Cyber blackmail" }));
    expect(
      screen.getByRole("dialog", { name: "Cyber blackmail" })
    ).toBeInTheDocument();
    expect(screen.getAllByText(/StopNCII\.org/i).length).toBeGreaterThan(0);
  });

  it("renders Legal Guides with explicit disclaimer and gender-specific statute accuracy", () => {
    renderWithProvider(<LegalGuidesPage />);

    expect(
      screen.getAllByText(/does not constitute individual legal advice/i).length
    ).toBeGreaterThan(0);
    expect(
      screen.getByText(/do NOT automatically apply to men/i)
    ).toBeInTheDocument();
  });

  it("filters verified Pune support directory listings accurately", () => {
    renderWithProvider(<SupportDirectoryPage />);

    expect(
      screen.getByText(/District Legal Services Authority \(DLSA\), Pune/i)
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Connecting Trust \(Connecting NGO\), Pune/i)
    ).toBeInTheDocument();

    const search = screen.getByLabelText(/Search support directory/i);
    fireEvent.change(search, { target: { value: "Cyber Police" } });

    expect(
      screen.getByText(/Pune City Cyber Police Station/i)
    ).toBeInTheDocument();
    expect(
      screen.queryByText(/Connecting Trust \(Connecting NGO\), Pune/i)
    ).not.toBeInTheDocument();
  });
});
