# Totem de Autoatendimento · Demo

Interface de um totem de autoatendimento: o cliente consulta as faturas pelo CPF, paga com Pix e sai com o comprovante impresso. Feita para tela de toque vertical em local público.

**[Abrir a demonstração](https://earvelino2.github.io/totem-autoatendimento-demo/)**

![Testes e deploy](https://github.com/earvelino2/totem-autoatendimento-demo/actions/workflows/deploy.yml/badge.svg)

![Página da demonstração com o totem](docs/capa.png)

<p>
  <img src="docs/cpf.png" width="24%" alt="Digitação do CPF no teclado do totem" />
  <img src="docs/faturas.png" width="24%" alt="Faturas em aberto do cliente" />
  <img src="docs/pix.png" width="24%" alt="Pagamento com Pix" />
  <img src="docs/pagamento.png" width="24%" alt="Pagamento confirmado e comprovante saindo da impressora" />
</p>

> Projeto de portfólio. A marca "Lumora", os clientes, os CPFs, os boletos e os códigos Pix são fictícios; nada aqui é pagável.

## Funcionalidades

- **CPF no teclado da tela**, com máscara, validação dos dígitos verificadores e retorno visual a cada toque
- **Faturas em aberto** com total, quantidade de vencidas e situação de cada uma
- **Pix**: QR Code decorativo, "copia e cola" com botão de copiar, validade com contagem regressiva e pagamento simulado
- **Impressora simulada**: o boleto ou o comprovante sai pela abertura do totem
- **Privacidade**: só o primeiro nome e o CPF parcialmente oculto; depois de 60 s sem toque, um aviso com contagem regressiva encerra o atendimento
- **Estados tratados**: carregamento, cliente sem faturas, CPF não encontrado e sistema fora do ar
- Animações de transição e microinterações que respeitam `prefers-reduced-motion`

Na página há atalhos com CPFs de teste; ao clicar, o CPF é digitado no totem e a consulta começa sozinha.

## Decisões técnicas

- **Máquina de estados** ([`estado/atendimento.js`](src/estado/atendimento.js)): cada ação só vale a partir das telas previstas, então toques duplos ou respostas atrasadas não levam a estados impossíveis. Testada isoladamente.
- **Camada de API isolada** ([`faturasApi.js`](src/services/faturasApi.js)): as telas não sabem de onde vêm os dados; num totem real só esse arquivo muda.
- **Respostas atrasadas descartadas**: se o cliente volta ao início durante uma consulta, o resultado que chega depois é ignorado.
- **Valores em centavos**, sem ponto flutuante.
- **Tela em resolução fixa** (540×960, metade de um monitor vertical Full HD) escalada para caber em qualquer navegador.
- **Sem bibliotecas de UI**: ícones, QR Code e ilustrações são SVG inline.

## Tecnologias

React 19 · Vite · Tailwind CSS 4 · Vitest · Oxlint · GitHub Actions · GitHub Pages

## Como rodar

```bash
npm install
npm run dev      # desenvolvimento
npm test         # testes
npm run lint     # lint
npm run build    # produção em dist/
```

| CPF de teste | Cenário |
|---|---|
| `123.456.789-09` | Três faturas, duas vencidas |
| `987.654.321-00` | Cliente em dia |
| `111.444.777-35` | Sem faturas em aberto |
| `246.813.579-28` | Sistema fora do ar |

Qualquer outro CPF válido retorna "não encontrado". As datas são relativas ao dia de hoje, então sempre há faturas vencidas e a vencer.

## Licença

[MIT](LICENSE)
