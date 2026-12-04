import Form from "next/form";
import { Search } from "lucide-react";

export default function SearchBox() {
  return (
    <Form action="/agro" role="search" className="relative">
      <Search className="texto-suave absolute left-3.5 top-3.5 size-4" />
      <input name="q" type="search" placeholder="Buscar notícias" aria-label="Buscar notícias" className="campo pl-10" />
    </Form>
  );
}
