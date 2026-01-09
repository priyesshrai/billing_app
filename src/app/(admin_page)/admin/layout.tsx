import SideBar from "@/components/side_bar";
import TopBar from "@/components/topbar";
import { ReactNode } from "react";

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <main className="flex min-h-screen">
      <SideBar />
      <section className="flex-1 lg:pl-62.5 pl-0 bg-gray-50 w-full">
        <TopBar />
        {children}
      </section>
    </main>
  );
}
