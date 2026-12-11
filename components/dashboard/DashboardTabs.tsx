import type { ComponentProps } from "react";
import { TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";

export function DashboardTabsList({ className, ...props }: ComponentProps<typeof TabsList>) {
  return (
    <TabsList
      className={cn("h-auto w-full justify-start gap-2 overflow-x-auto rounded-none bg-[#E7ECF2] p-2", className)}
      {...props}
    />
  );
}

export function DashboardTabsTrigger(props: ComponentProps<typeof TabsTrigger>) {
  return (
    <TabsTrigger
      {...props}
      className={cn(
        "min-h-11 flex-none rounded-full px-6 text-[#193F7F] data-[state=active]:bg-[#193F7F] data-[state=active]:font-semibold data-[state=active]:text-white data-[state=active]:shadow-none",
        props.className,
      )}
    />
  );
}
