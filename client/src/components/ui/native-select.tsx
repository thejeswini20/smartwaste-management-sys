import { forwardRef, type SelectHTMLAttributes } from "react";
import { cn } from "../../lib/utils";
import { formFieldSelectClass } from "../../lib/form-field-classes";

/** Styled native `<select>` matching `Input` dark/light behavior */
export const NativeSelect = forwardRef<
  HTMLSelectElement,
  SelectHTMLAttributes<HTMLSelectElement>
>(({ className, children, ...props }, ref) => (
  <select ref={ref} className={cn(formFieldSelectClass, className)} {...props}>
    {children}
  </select>
));
NativeSelect.displayName = "NativeSelect";
