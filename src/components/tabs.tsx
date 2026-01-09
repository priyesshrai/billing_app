"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Dispatch, SetStateAction } from "react";
import { ADMIN_TAB } from "@/lib/constant";
import { cn } from "@/lib/utils";

export default function Tabs({
  setOpen,
}: {
  setOpen: Dispatch<SetStateAction<boolean>>;
}) {
  const pathname = usePathname();

  return (
    <div className="flex flex-col gap-1 pl-5 pt-5 overflow-y-auto flex-1">
      {ADMIN_TAB.map((tab) => {
        const isActive = pathname.startsWith(tab.page);
        const Icon = tab.icon;
        return (
          <Link
            key={tab.page}
            href={tab.page}
            onClick={() => setOpen(false)}
            className={cn(
              "flex items-center gap-2 rounded-l-full px-5 py-3 text-sm transition-all",
              isActive
                ? "bg-white text-zinc-800 font-medium shadow-sm"
                : "text-white opacity-80 hover:opacity-100 hover:bg-white/10"
            )}
          >
            <Icon size={16} strokeWidth={2} />
            <span>{tab.name}</span>
          </Link>
        );
      })}
    </div>
  );
}
