import { getLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";

export default async function NaoEncontrada() {
  const en = (await getLocale()) === "en";
  return (
    <div className="pag">
      <h1>{en ? "This page doesn't exist" : "Esta página não existe"}</h1>
      <p className="lead">
        {en ? "The address may have changed." : "O endereço pode ter mudado."}
      </p>
      <p className="acoes">
        <Link className="bt" href="/">
          {en ? "Go to the home page" : "Ir para o início"}
        </Link>
      </p>
    </div>
  );
}
