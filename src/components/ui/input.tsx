import * as React from "react";
import { cn } from "@/lib/utils";

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        "h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-900 shadow-sm outline-none transition-all duration-200 placeholder:text-slate-400 hover:border-slate-300 focus-visible:border-navy-700 focus-visible:ring-4 focus-visible:ring-navy-700/10 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:opacity-60 motion-reduce:transition-none",
        className,
      )}
      {...props}
    />
  );
}

export { Input };