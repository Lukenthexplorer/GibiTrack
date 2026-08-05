"use client";

import { useTransition } from "react";
import type { CollectionStatus } from "@/generated/prisma/enums";
import { setStatusAction } from "@/lib/actions/comics";
import { STATUS_LABEL } from "@/lib/format";

const OPTIONS: CollectionStatus[] = ["OWNS", "WANTS", "OWNS_READ"];

export function StatusSegmentedControl({
  userComicId,
  status,
}: {
  userComicId: string;
  status: CollectionStatus;
}) {
  const [isPending, startTransition] = useTransition();

  return (
    <div className="seg" style={{ opacity: isPending ? 0.6 : 1 }}>
      {OPTIONS.map((option) => (
        <label key={option} className="seg-opt">
          <input
            type="radio"
            name="statusd"
            value={option}
            checked={status === option}
            disabled={isPending}
            onChange={() => startTransition(() => setStatusAction(userComicId, option))}
          />
          <span>{STATUS_LABEL[option]}</span>
        </label>
      ))}
    </div>
  );
}
