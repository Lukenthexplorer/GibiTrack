import { Nav } from "@/components/Nav";
import { ComicForm } from "@/components/ComicForm";
import { getCatalogOptions } from "@/lib/data/catalog";

export default async function NewComicPage() {
  const catalog = await getCatalogOptions();

  return (
    <div>
      <Nav />
      <ComicForm mode="add" initial={{ status: "OWNS" }} catalog={catalog} cancelHref="/" />
    </div>
  );
}
