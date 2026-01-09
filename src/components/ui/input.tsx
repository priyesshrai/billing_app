import React, { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

type InputProps = ComponentProps<"input"> & {
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
};
export default function Input({
  className,
  type,
  leftIcon,
  rightIcon,
  ...props
}: InputProps) {
  return (
    <div className="relative w-full">
      {leftIcon && (
        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">
          {leftIcon}
        </span>
      )}
      {rightIcon && (
        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 cursor-pointer">
          {rightIcon}
        </span>
      )}
      <input
        type={type}
        className={cn(
          "file:text-foreground placeholder:text-muted-foreground selection:bg-primary selection:text-primary-foreground h-9 w-full min-w-0 rounded-md border bg-transparent px-3 py-2 text-base shadow-xs transition-[color,box-shadow] outline-none file:inline-flex file:h-7 file:border-0 file:bg-transparent file:text-sm file:font-medium disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 md:text-sm",
          "border-gray-300 focus:ring-2 focus:ring-zinc-400 focus:border-zinc-400 text-slate-500",
          "aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive",
          leftIcon && "pl-10",
          rightIcon && "pr-10",
          className
        )}
        {...props}
      />
    </div>
  );
}
