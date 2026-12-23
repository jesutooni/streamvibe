"use client";

import { CircleAlert, Clapperboard } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Button } from "./button";

interface StateMessageProps {
  title: string;
  description?: string;
  icon?: ReactNode;
  action?: ReactNode;
  className?: string;
}

function StateMessage({ title, description, icon, action, className }: StateMessageProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center gap-2 rounded-panel border border-black-15 bg-black-10 px-6 py-12 text-center",
        className,
      )}
    >
      <span className="mb-2 text-grey-60 [&_svg]:size-8" aria-hidden>
        {icon}
      </span>
      <p className="text-small-heading font-semibold">{title}</p>
      {description && <p className="max-w-md text-body text-grey-60">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function EmptyState({ icon = <Clapperboard />, ...props }: StateMessageProps) {
  return <StateMessage icon={icon} {...props} />;
}

interface ErrorStateProps extends Omit<StateMessageProps, "action" | "title"> {
  title?: string;
  onRetry?: () => void;
}

export function ErrorState({
  title = "Something went wrong",
  description = "This part of the page couldn't be loaded.",
  icon = <CircleAlert />,
  onRetry,
  ...props
}: ErrorStateProps) {
  return (
    <div role="alert">
      <StateMessage
        title={title}
        description={description}
        icon={icon}
        action={
          onRetry && (
            <Button variant="secondary" onClick={onRetry}>
              Try again
            </Button>
          )
        }
        {...props}
      />
    </div>
  );
}
