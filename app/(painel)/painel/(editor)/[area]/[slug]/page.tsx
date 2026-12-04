import { redirect } from "next/navigation";
import { AreaDoItem } from "@/components/painel/areas";

export default async function Item({ params }: { params: Promise<{ area: string; slug: string }> }) {
  const { area, slug } = await params;
  if (area !== "projetos" && area !== "blog") redirect("/painel");
  return <AreaDoItem area={area} slug={slug} />;
}
