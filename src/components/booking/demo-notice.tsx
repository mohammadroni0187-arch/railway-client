import type { ReactNode } from "react";
import { Info } from "lucide-react";
import { DEMO_NOTICE } from "@/lib/api";
import { cn } from "@/lib/utils";

type DemoNoticeProps = {
  /** Optional supporting sentence rendered after the exact notice. */
  children?: ReactNode;
  className?: string;
};

/** Reusable light-blue demo disclaimer strip with the verbatim notice. */
export default function DemoNotice({ children, className }: DemoNoticeProps) {
  return (
    <div
      role="note"
      className={cn(
        "flex items-start gap-2.5 rounded-2xl border border-sky-200/80 bg-sky-50 px-4 py-3 text-sky-950",
        className,
      )}
    >
      <Info className="mt-0.5 size-4 shrink-0 text-sky-600" aria-hidden="true" />
      <p className="text-xs leading-relaxed sm:text-[13px]">
        <span className="font-bold uppercase tracking-[0.06em]">{DEMO_NOTICE}</span>
        {children ? <span className="text-sky-900/80"> {children}</span> : null}
      </p>
    </div>
  );
}
