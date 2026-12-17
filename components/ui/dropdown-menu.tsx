"use client";
import * as React from "react";
import * as Dd from "@radix-ui/react-dropdown-menu";
import { cn } from "@/lib/utils";

export const DropdownMenu = Dd.Root;
export const DropdownMenuTrigger = Dd.Trigger;
export const DropdownMenuItem = ({ className, ...p }: React.ComponentPropsWithoutRef<typeof Dd.Item>) => <Dd.Item className={cn("dd-item", className)} {...p} />;

export function DropdownMenuContent({ className, sideOffset = 10, ...props }: React.ComponentPropsWithoutRef<typeof Dd.Content>) {
  return (
    <Dd.Portal>
      <Dd.Content sideOffset={sideOffset} align="end" className={cn("dd", className)} {...props} />
    </Dd.Portal>
  );
}
