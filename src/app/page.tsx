"use client";
import { ModeToggle } from "@/components/toggle";
import { useEffect, useRef, useState } from "react";

const produtos = [
  { codigo: "7892345600266", nome: "Suporte para Computador", preco: 6000 },
  { codigo: "811138036690", nome: "Fit bit Versa 2", preco: 250000 },
  { codigo: "4005900121707", nome: "desodorizante", preco: 4000 },
  { codigo: "5600157262914", nome: "Água Atlantis", preco: 300 },
];

export default function LeitorCodigoGlobal() {
  const [codigo, setCodigo] = useState("");
  const [carrinho, setCarrinho] = useState<{ nome: string; preco: number }[]>([]);
  const bufferRef = useRef("");
  const timeoutIdRef = useRef<NodeJS.Timeout | null>(null);

  const adicionarAoCarrinho = (produto: { nome: string; preco: number }) => {
    setCarrinho((prev) => [...prev, produto]);
  };

  const enviarParaImpressora = () => {
    if (carrinho.length === 0) return;

    const total = carrinho.reduce((acc, item) => acc + item.preco, 0);
    const data = new Date().toLocaleString("pt-AO");

    const linhasProdutos = carrinho
      .map((item, i) => `<p>${i + 1}. ${item.nome} - ${item.preco.toFixed(2)} Kz</p>`)
      .join("");

    const faturaHtml = `
    <html>
      <head>
        <title>Fatura</title>
        <style>
          @media print {
            @page {
              size: auto;
              margin: 0;
            }
            body {
              margin: 0;
              padding: 10px;
              font-family: monospace;
              font-size: 13px;
            }
          }
          body {
            padding: 10px;
            font-family: monospace;
            font-size: 13px;
          }
          h1 {
            text-align: center;
            margin: 0 0 10px 0;
          }
          .linha {
            border-top: 1px dashed #000;
            margin: 8px 0;
          }
        </style>
      </head>
      <body onload="window.print(); setTimeout(() => window.close(), 500)">
        <h1>*** FATURA ***</h1>
        <div class="linha"></div>
        ${linhasProdutos}
        <div class="linha"></div>
        <p><strong>Total:</strong> ${total.toFixed(2)} Kz</p>
        <p><strong>Data:</strong> ${data}</p>
        <p style="text-align:center;">Obrigado pela preferência!</p>
      </body>
    </html>
  `;

    const win = window.open("", "_blank", "width=300,height=600");
    if (win) {
      win.document.write(faturaHtml);
      win.document.close();
      setCarrinho([]); // esvaziar carrinho após imprimir
    } else {
      alert("Popup bloqueado! Permita popups para este site.");
    }
  };

  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      if (e.key === "Enter") {
        const codigoLido = bufferRef.current.trim();
        setCodigo(codigoLido);
        bufferRef.current = "";

        const encontrado = produtos.find((p) => p.codigo === codigoLido);
        if (encontrado) {
          adicionarAoCarrinho(encontrado);
        } else {
          alert("Produto não encontrado!");
        }
        return;
      }

      bufferRef.current += e.key;

      if (timeoutIdRef.current) clearTimeout(timeoutIdRef.current);

      timeoutIdRef.current = setTimeout(() => {
        bufferRef.current = "";
      }, 500);
    };

    window.addEventListener("keypress", handleKeyPress);
    return () => window.removeEventListener("keypress", handleKeyPress);
  }, []);

  return (
    <div className="max-w-md mx-auto mt-10 p-6 bg-white dark:bg-zinc-900 rounded-2xl shadow-lg space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-semibold text-zinc-800 dark:text-zinc-100">Leitor de Código de Barras</h2>
        <ModeToggle />
      </div>

      <div>
        <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1">Código:</label>
        <input
          value={codigo}
          readOnly
          className="w-full px-4 py-2 text-lg bg-zinc-100 dark:bg-zinc-800 dark:text-white rounded-lg border border-zinc-300 dark:border-zinc-700 focus:outline-none"
        />
      </div>

      {carrinho.length > 0 && (
        <div className="bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200 p-4 rounded-lg shadow space-y-2">
          <h3 className="font-bold">Carrinho:</h3>
          <ul className="list-disc pl-5">
            {carrinho.map((item, i) => (
              <li key={i}>
                {item.nome} - {item.preco.toFixed(2)} Kz
              </li>
            ))}
          </ul>
          <p className="mt-2">
            <strong>Total:</strong> {carrinho.reduce((acc, item) => acc + item.preco, 0).toFixed(2)} Kz
          </p>
          <button
            onClick={enviarParaImpressora}
            className="mt-3 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
          >
            Imprimir Fatura
          </button>
        </div>
      )}
    </div>
  );
}
