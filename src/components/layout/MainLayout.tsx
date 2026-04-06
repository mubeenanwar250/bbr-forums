import { ReactNode } from "react";
import { Navbar } from "./Navbar";
import { ForumSidebar } from "./ForumSidebar";

interface MainLayoutProps {
  children: ReactNode;
}

export default function MainLayout({ children }: MainLayoutProps) {
  return (
    <div className="relative flex min-h-screen flex-col">
      <Navbar />
      <div className="flex-1">
        <div className="container flex-1 items-start">
          {/* Desktop Layout */}
          <div className="hidden lg:grid lg:grid-cols-[240px_minmax(0,1fr)] lg:gap-10 w-full">
            <aside className="hidden h-[calc(100vh-5rem)] w-60 shrink-0 overflow-y-auto border-r border-border/40 bg-background dark:bg-[#151515] lg:sticky lg:block lg:top-20">
              <div className="h-full py-8 px-4">
                <ForumSidebar />
              </div>
            </aside>
            <main className="relative py-8">
              <div className="mx-auto w-full min-w-0">
                {children}
              </div>
            </main>
          </div>

          {/* Tablet Layout */}
          <div className="hidden md:grid md:grid-cols-[200px_minmax(0,1fr)] md:gap-6 lg:hidden w-full">
            <aside className="hidden h-[calc(100vh-5rem)] w-48 shrink-0 overflow-y-auto border-r border-border/40 bg-background dark:bg-[#151515] md:sticky md:block md:top-20">
              <div className="h-full py-6 px-3">
                <ForumSidebar />
              </div>
            </aside>
            <main className="relative py-6">
              <div className="mx-auto w-full min-w-0 pr-6">
                {children}
              </div>
            </main>
          </div>

          {/* Mobile Layout */}
          <div className="lg:hidden md:hidden w-full">
            <main className="relative py-4 px-4 sm:px-6">
              <div className="mx-auto w-full min-w-0">
                {children}
              </div>
            </main>
          </div>
        </div>
      </div>
    </div>
  );
}
