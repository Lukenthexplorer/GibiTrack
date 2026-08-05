/**
 * Contract for a future external metadata/cover source (e.g. ComicVine,
 * Google Books). No provider is implemented yet — Series/Edition already
 * carry an `externalIds` JSON field and Edition carries `isbn`, so a
 * provider can be plugged in later (search a title, pull cover/synopsis/
 * credits into a new Series+Edition) without a schema change.
 */
export interface ExternalComicResult {
  externalId: string;
  title: string;
  seriesTitle?: string;
  issueNumber?: string;
  publisherName?: string;
  year?: number;
  synopsis?: string;
  coverImageUrl?: string;
  isbn?: string;
}

export interface ExternalComicProvider {
  id: string; // ex.: "comicvine" — chave usada em externalIds
  searchByTitle(query: string): Promise<ExternalComicResult[]>;
  getById(externalId: string): Promise<ExternalComicResult | null>;
}
