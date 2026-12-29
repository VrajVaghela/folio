import * as React from "react";
import { cn } from "@/lib/utils";

export function Input({ className, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      className={cn(
        "h-10 w-full rounded-[4px] border border-rule bg-sheet px-3 text-sm text-ink placeholder:text-plate",
        className,
      )}
      {...props}
    />
  );
}
