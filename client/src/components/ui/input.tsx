import { forwardRef, type InputHTMLAttributes } from "react";
import { cn } from "../../lib/utils";
import { formFieldInputClass } from "../../lib/form-field-classes";

export const Input = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement>>(
  ({ className, type = "text", ...props }, ref) => (
    <input
      type={type}
      ref={ref}
      className={cn(formFieldInputClass, className)}
      {...props}
    />
  )
);
Input.displayName = "Input";
