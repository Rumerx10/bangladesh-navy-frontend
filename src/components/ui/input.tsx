import * as React from "react";

import { cn } from "@/src/lib/utils";

interface IInputProps extends React.ComponentProps<"input"> {
  showErrorMessage?: boolean;
  error?: string;
}
const Input = React.forwardRef<HTMLInputElement, IInputProps>(
  ({ className, type, showErrorMessage, error, ...props }, ref) => {
    return (
      // min-w-0: an input's own minimum is about 20 characters wide, which
      // would push it out of a narrow flex row or grid cell.
      <div className="w-full min-w-0">
        <input
          type={type}
          className={cn(
            `flex h-11 w-full min-w-0 rounded-md border text-ellipsis border-light-silver bg-card px-3 py-1 text-base transition-colors file:border-0 focus:outline-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-50 md:text-sm ${
              error
                ? "border border-rose-500"
                : "focus:ring-light-silver focus:border-light-silver"
            }`,
            className
          )}
          ref={ref}
          {...props}
        />
        {showErrorMessage && error && (
          <div className="text-rose-500 text-xs mt-1 pl-2 wrap-break-word">
            {error}
          </div>
        )}
      </div>
    );
  }
);
Input.displayName = "Input";

export { Input };
