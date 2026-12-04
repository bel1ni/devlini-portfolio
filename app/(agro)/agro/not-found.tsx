import Link from "next/link";

export default function NaoEncontrada() {
  return (
    <div className="prosa">
      <h1>Esta página não existe</h1>
      <p>A notícia pode ter saído do ar.</p>
      <p>
        <Link href="/agro">Ver as notícias de hoje</Link>
      </p>
    </div>
  );
}
