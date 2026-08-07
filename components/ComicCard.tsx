import Link from "next/link";
import type { CollectionStatus } from "@/generated/prisma/enums";
import { formatRating } from "@/lib/format";
import { QuickStatusTag } from "@/components/QuickStatusTag";

export interface ComicCardData {
  userComicId: string;
  editionId: string;
  title: string;
  seriesTitle: string;
  issueNumber: string | null;
  publisherName: string | null;
  coverImageUrl: string | null;
  status: CollectionStatus;
  rating: number | null;
}

export function ComicCard({ comic }: { comic: ComicCardData }) {
  return (
    <div className="comic-card">
      <Link
        href={`/hq/${comic.editionId}`}
        className="comic-card-link-overlay"
        aria-label={`${comic.title}, ${comic.seriesTitle}`}
      />
      <div className="comic-card-cover">
        {comic.coverImageUrl ? (
          <img src={comic.coverImageUrl} alt={`Capa: ${comic.title}`} className="halftone" />
        ) : (
          <div
            className="halftone"
            style={{
              width: "100%",
              height: "100%",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 11,
              textAlign: "center",
              padding: "var(--space-2)",
              color: "color-mix(in srgb, var(--color-text) 55%, transparent)",
            }}
          >
            Capa: {comic.title}
          </div>
        )}
        <QuickStatusTag userComicId={comic.userComicId} status={comic.status} />
        {comic.rating != null && (
          <span className="comic-card-rating-pill">{formatRating(comic.rating)}</span>
        )}
      </div>
      <div className="comic-card-body">
        <p className="card-title" style={{ margin: 0 }}>{comic.title}</p>
        <p className="card-meta" style={{ margin: 0 }}>
          {comic.seriesTitle}
          {comic.issueNumber ? ` · #${comic.issueNumber}` : ""}
        </p>
        {comic.publisherName && (
          <p style={{ margin: 0, fontSize: 11, color: "color-mix(in srgb, var(--color-text) 55%, transparent)" }}>
            {comic.publisherName}
          </p>
        )}
        {comic.rating != null && (
          <div className="comic-card-rating-bar">
            <span style={{ width: `${comic.rating * 10}%` }} />
          </div>
        )}
      </div>
    </div>
  );
}
