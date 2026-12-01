"use client";

import type { ComponentProps } from "react";
import { useFormStatus } from "react-dom";

export default function SubmitButton(props: ComponentProps<"button">) {
  const { pending } = useFormStatus();
  return (
    <button {...props} type="submit" disabled={pending || props.disabled} aria-busy={pending} />
  );
}
