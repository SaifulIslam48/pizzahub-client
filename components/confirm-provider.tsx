"use client";
import * as React from "react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

type Opts = { title: string; text: string; confirmText?: string; danger?: boolean };
const Ctx = React.createContext<(o: Opts) => Promise<boolean>>(async () => false);
export const useConfirm = () => React.useContext(Ctx);

export function ConfirmProvider({ children }: { children: React.ReactNode }) {
  const [opts, setOpts] = React.useState<Opts | null>(null);
  const resolver = React.useRef<(v: boolean) => void>(() => {});

  const confirm = React.useCallback((o: Opts) => new Promise<boolean>((resolve) => {
    resolver.current = resolve;
    setOpts(o);
  }), []);

  const close = (v: boolean) => {
    resolver.current(v);
    setOpts(null);
  };

  return (
    <Ctx.Provider value={confirm}>
      {children}
      <Dialog open={!!opts} onOpenChange={(o) => !o && close(false)}>
        <DialogContent>
          <DialogTitle>{opts?.title}</DialogTitle>
          <DialogDescription>{opts?.text}</DialogDescription>
          <div className="dlg-actions">
            <Button variant="outline" size="sm" onClick={() => close(false)}>Cancel</Button>
            <Button variant={opts?.danger ? "destructive" : "default"} size="sm" onClick={() => close(true)}>{opts?.confirmText || "Confirm"}</Button>
          </div>
        </DialogContent>
      </Dialog>
    </Ctx.Provider>
  );
}
