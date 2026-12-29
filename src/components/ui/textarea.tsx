import * as React from "react";
import { cn } from "@/lib/utils";

export function Textarea({
  className,
  ...props
}: React.ComponentProps<"textarea">) {
  return (
    <textarea
      className={cn(
        "min-h-28 w-full rounded-[4px] border border-rule bg-sheet px-3 py-2 text-sm text-ink placeholder:text-plate",
        className,
      )}
      {...props}
    />
  );
}
