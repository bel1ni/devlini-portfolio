import { NextResponse } from "next/server";
import { addSubscriber } from "@/lib/agro/subscribers";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";

  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json({ error: "Informe um e-mail válido." }, { status: 400 });
  }
  if (!(await addSubscriber(email))) {
    return NextResponse.json(
      { error: "Não foi possível concluir a inscrição. Tente novamente." },
      { status: 500 },
    );
  }
  return NextResponse.json({ ok: true });
}
