import { forwardRef, type TextareaHTMLAttributes } from "react";
import { cn } from "../../lib/utils";
import { formFieldTextareaClass } from "../../lib/form-field-classes";

export const Textarea = forwardRef<
  HTMLTextAreaElement,
  TextareaHTMLAttributes<HTMLTextAreaElement>
>(({ className, ...props }, ref) => (
  <textarea ref={ref} className={cn(formFieldTextareaClass, className)} {...props} />
));
Textarea.displayName = "Textarea";
