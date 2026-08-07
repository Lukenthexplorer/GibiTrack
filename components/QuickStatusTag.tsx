"use client";

import { useTransition } from "react";
import type { CollectionStatus } from "@/generated/prisma/enums";
import { setStatusAction } from "@/lib/actions/comics";
import { STATUS_LABEL, STATUS_TAG_CLASS } from "@/lib/format";

const NEXT_STATUS: Record<CollectionStatus, CollectionStatus> = {
  WANTS: "OWNS",
  OWNS: "OWNS_READ",
  OWNS_READ: "WANTS",
};

export function QuickStatusTag({
  userComicId,
  status,
}: {
  userComicId: string;
  status: CollectionStatus;
}) {
  const [isPending, startTransition] = useTransition();

  return (
    <button
      type="button"
      className={`${STATUS_TAG_CLASS[status]} comic-card-status tag-button-reset`}
      style={{ opacity: isPending ? 0.6 : 1 }}
      title="Clique para avançar o status"
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        startTransition(() => {
          setStatusAction(userComicId, NEXT_STATUS[status]);
        });
      }}
    >
      {STATUS_LABEL[status]}
    </button>
  );
}
