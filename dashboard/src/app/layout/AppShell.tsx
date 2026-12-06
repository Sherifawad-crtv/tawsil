import { useState } from "react";
import { Outlet } from "react-router";
import { MenuIcon } from "../components/icons";
import Sidebar from "./Sidebar";
import RouteErrorBoundary from "./RouteErrorBoundary";

export default function AppShell() {
  const [navOpen, setNavOpen] = useState(false);

  return (
    <div className="min-h-screen flex md:gap-3 md:p-3 bg-grey-light">
      <Sidebar open={navOpen} onClose={() => setNavOpen(false)} />

      <div className="flex-1 flex flex-col min-w-0">
        <header className="md:hidden h-14 flex-shrink-0 flex items-center justify-between gap-4 px-3.5 border-b border-border bg-white">
          <button
            className="md:hidden p-2 -ml-2 rounded-lg hover:bg-grey-light cursor-pointer"
            onClick={() => setNavOpen(true)}
            aria-label="Open menu"
          >
            <MenuIcon size={20} className="text-navy" />
          </button>

        </header>

        {/* Fluid: a max-width here centred the content, which on wide screens
            pulled it away from both the sidebar and the header above it. */}
        <main className="flex-1 min-w-0 px-3.5 md:px-0 py-4 md:py-0">
          <RouteErrorBoundary>
            <Outlet />
          </RouteErrorBoundary>
        </main>
      </div>
    </div>
  );
}
