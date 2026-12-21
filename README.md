# Carrinhos Kids

PWA mobile-first para controlar o **aluguel por tempo de carrinhos infantis**: cadastro de carrinhos, cronômetro com alertas (som, vibração e aviso na tela), fechamento de caixa e exportação para WhatsApp/CSV. Funciona 100% offline; os dados ficam no `localStorage` do aparelho.

**Stack:** React 18 · Vite 5 · Tailwind CSS 3 · lucide-react

## Pré-requisitos

- [Node.js](https://nodejs.org) 18 ou superior

## Instalação

```bash
npm install
```

## Executar em desenvolvimento

```bash
npm run dev
```

Abra o endereço mostrado no terminal (ex.: `http://localhost:5173`). Para testar no celular, use o endereço "Network" (celular e PC na mesma rede Wi-Fi).

## Build de produção

```bash
npm run build
npm run preview   # opcional: testa o build localmente
```

Os arquivos finais ficam na pasta `dist/`.

## Instalar no celular (PWA)

Depois de publicar (HTTPS), abra o site no Chrome/Safari e use **"Adicionar à tela inicial"** / **"Instalar app"**.

## Publicação

- **GitHub Pages:** o projeto já inclui `.github/workflows/deploy.yml`. No repositório, vá em *Settings → Pages → Source: GitHub Actions*. A cada `git push` na branch `main` o site é publicado.
- **Vercel / Netlify:** importe o repositório. Build command: `npm run build` · Output directory: `dist`.

O `vite.config.js` usa `base: './'`, então o mesmo build funciona em qualquer um desses destinos.

## Como funciona o cronômetro

Cada aluguel guarda `startedAt` e `endsAt` (timestamps em ms) no `localStorage`. A tela calcula `endsAt - Date.now()` a cada segundo; o intervalo serve só para redesenhar. Por isso o tempo não atrasa se a tela apagar, o app ficar em segundo plano ou a página recarregar.

- **Verde:** tempo normal · **Amarelo:** menos de 2 min · **Vermelho piscando:** tempo esgotado
- Ao esgotar: alarme sonoro (Web Audio API), vibração (`navigator.vibrate`) e banner na tela. O alarme repete a cada 15 s até tocar em **OK**, **+10 min** ou **Finalizar**.
- **+10 min:** soma 10 min e o valor padrão do bloco. Se o tempo já estourou, os 10 min contam a partir de agora.
- **Tela acesa:** botão no topo usa a Wake Lock API (quando o navegador suporta).

## Pagamento e caixa

- Ao tocar em **Finalizar / Devolver**, o app pede a forma de pagamento (**PIX** ou **Dinheiro**).
- O **Caixa** mostra o total e a quantidade de aluguéis por forma de pagamento. O resumo do WhatsApp e o CSV também trazem essa divisão.
- Cada fechamento anterior pode ser excluído pelo ícone de lixeira (com confirmação). Isso apaga só o registro do fechamento, não afeta o caixa aberto.
- **Cancelar aluguel:** cada card tem o botão "Cancelar aluguel". O app pergunta se vai cobrar algum valor; se sim, informe o valor e a forma de pagamento (PIX ou Dinheiro). O carrinho volta a ficar disponível e o cancelamento aparece no Caixa como "CANCELADO". A taxa cobrada entra no total do dia e na forma de pagamento escolhida; cancelamento sem cobrança não altera os valores.
- Aluguéis finalizados em versões antigas, sem forma de pagamento, aparecem como "Não informado".

## Observações

- Navegadores só liberam som após um toque na tela; toque em qualquer lugar ao abrir o app (ou use "Testar som" em Configurações).
- Vibração não é suportada no iPhone (Safari).
- Alarmes só tocam com o app aberto. Mantenha a tela acesa durante o expediente.
- "Tempo locado" no caixa soma o tempo contratado de cada aluguel finalizado.
- Limpar os dados do navegador apaga carrinhos e histórico. Exporte o CSV antes de fechar o caixa.
