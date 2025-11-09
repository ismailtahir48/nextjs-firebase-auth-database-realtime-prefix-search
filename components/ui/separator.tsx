import * as React from "react";

import { cn } from "@/lib/utils";

export const Separator = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, orientation = "horizontal", role = "separator", ...props }, ref) => (
  <div
    ref={ref}
    role={role}
    className={cn(
      "shrink-0 bg-zinc-100 dark:bg-zinc-800",
      orientation === "horizontal" ? "h-px w-full" : "h-full w-px",
      className
    )}
    {...props}
  />
));
Separator.displayName = "Separator";


