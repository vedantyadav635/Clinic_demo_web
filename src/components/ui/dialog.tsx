import { Dialog as D } from "radix-ui";
import { X } from "lucide-react";
export function Dialog({
  title,
  children,
  close,
  center = false,
}: {
  title: string;
  children: React.ReactNode;
  close: () => void;
  center?: boolean;
}) {
  return (
    <D.Root open onOpenChange={close}>
      <D.Portal>
        <D.Overlay className="fixed inset-0 bg-slate-950/40 z-40" />
        <D.Content
          aria-describedby={undefined}
          className={"panel " + (center ? "center" : "")}
        >
          <div className="row justify-between">
            <D.Title>{title}</D.Title>
            <D.Close aria-label="Close">
              <X />
            </D.Close>
          </div>
          {children}
        </D.Content>
      </D.Portal>
    </D.Root>
  );
}
