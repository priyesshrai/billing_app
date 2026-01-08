import { cn } from "@/lib/utils";
import React, { ComponentProps } from "react";

export default function Label({
  className,
  ...props
}: ComponentProps<"label">) {
  return (
    <label className={cn("font-medium text-base text-gray-700")} {...props} />
  );
}
