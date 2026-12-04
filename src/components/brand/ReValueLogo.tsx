import React from "react";
import Image from "next/image";
import { cn } from "@/lib/cn";

export function ReValueLogo({
  variant = "dark",
  markOnly = false,
  className,
  priority = false,
}: {
  /** "dark" renders Deep Forest ink for light surfaces; "light" renders Warm Ivory for dark surfaces. */
  variant?: "dark" | "light";
  markOnly?: boolean;
  className?: string;
  priority?: boolean;
}) {
  if (markOnly) {
    return (
      <Image
        src={
          variant === "light"
            ? "/images/brand/revalue-mark-light.png"
            : "/images/brand/revalue-mark-dark.png"
        }
        alt="ReValue"
        width={32}
        height={32}
        priority={priority}
        className={cn("h-7 w-7 object-contain", className)}
      />
    );
  }

  return (
    <Image
      src={
        variant === "light"
          ? "/images/brand/revalue-logo-light.png"
          : "/images/brand/revalue-logo-dark.png"
      }
      alt="ReValue"
      width={142}
      height={36}
      priority={priority}
      className={cn("h-7 w-auto object-contain sm:h-8", className)}
    />
  );
}
