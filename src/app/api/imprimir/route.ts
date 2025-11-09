import { NextRequest, NextResponse } from "next/server";
import printer from "printer";

export async function POST(req: NextRequest) {
  try {
    const { nome, preco } = await req.json();

    console.log(printer.getPrinters());

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Erro geral:", error);
    return NextResponse.json({ error: "Erro interno" }, { status: 500 });
  }
}
