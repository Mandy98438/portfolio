import type { Status } from "@/lib/types";

const PIP: Record<Status, string> = {
  active: "live rounded-full bg-current",
  shipped: "bg-current",
  draft: "border-dashed",
  archived: "",
};

export function StatusTag({ status }: { status: Status }) {
  return (
    <span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase">
      <span aria-hidden className={`size-2 border border-current ${PIP[status]}`} />
      {status === "draft" ? "write-up soon" : status}
    </span>
  );
}
