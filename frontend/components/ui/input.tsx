import * as React from "react";

import { cn } from "@/lib/utils";

function Input({ className, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      className={cn(
        "w-full rounded-[0.7rem] border border-[rgb(243_239_230/14%)] bg-[#1b1f28] px-3 py-2.5 text-[#f3efe6] outline-none focus-visible:ring-2 focus-visible:ring-[#2f6f6a]",
        className,
      )}
      {...props}
    />
  );
}

export { Input };
