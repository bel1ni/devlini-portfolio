import { notFound } from "next/navigation";

// Endereço que não existe cai aqui e mostra a página de erro do BELAGRO.
export default function Resto() {
  notFound();
}
