import { redirect } from "next/navigation";
import { AreaDaLista, AreaDeTextos } from "@/components/painel/areas";

export default async function Area({ params }: { params: Promise<{ area: string }> }) {
  const { area } = await params;
  if (area === "inicio") return <AreaDeTextos area={area} titulo="Página inicial" />;
  if (area === "curriculo") return <AreaDeTextos area={area} titulo="Currículo" />;
  if (area === "sobre") return <AreaDeTextos area={area} titulo="Sobre" />;
  if (area === "projetos") return <AreaDaLista area={area} titulo="Projetos" />;
  if (area === "blog") return <AreaDaLista area={area} titulo="Blog" />;
  redirect("/painel");
}
