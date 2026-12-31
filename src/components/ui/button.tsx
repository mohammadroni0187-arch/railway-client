import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl text-sm font-semibold transition-all duration-200 outline-none focus-visible:ring-2 focus-visible:ring-navy-700/40 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-60 active:scale-[0.99] motion-reduce:transition-none [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default:
          "bg-navy-900 text-white shadow-md shadow-navy-900/20 hover:bg-navy-800 hover:shadow-lg hover:shadow-navy-900/25",
        accent:
          "bg-accent text-white shadow-md shadow-accent/25 hover:brightness-95",
        teal:
          "bg-teal-600 text-white shadow-md shadow-teal-600/25 hover:bg-teal-700 hover:shadow-lg hover:shadow-teal-700/25",
        outline:
          "border border-slate-200 bg-white text-navy-900 hover:border-navy-700/40 hover:bg-navy-100/50",
        ghost: "text-slate-500 hover:bg-slate-100 hover:text-navy-900",
      },
      size: {
        default: "h-11 px-5",
        sm: "h-9 px-3",
        icon: "size-9",
      },
    },
    defaultVariants: { variant: "default", size: "default" },
  },
);

type ButtonProps = React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants>;

function Button({ className, variant, size, ...props }: ButtonProps) {
  return (
    <button
      data-slot="button"
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    />
  );
}

export { Button, buttonVariants };