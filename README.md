# Totem de Autoatendimento · Demo

Interface de um totem onde o cliente de um provedor de internet consulta as faturas em aberto usando apenas o CPF.

**[Abrir a demonstração](https://earvelino2.github.io/totem-autoatendimento-demo/)**

![Testes e deploy](https://github.com/earvelino2/totem-autoatendimento-demo/actions/workflows/deploy.yml/badge.svg)

<p>
  <img src="docs/inicio.png" width="49%" alt="Tela inicial do totem" />
  <img src="docs/faturas.png" width="49%" alt="Lista de faturas do cliente" />
</p>

> Projeto de portfólio escrito do zero. Todos os dados são fictícios e não há ligação com nenhuma empresa real.

## Contexto

Trabalho com totens de autoatendimento em produção. Esta demo reproduz o fluxo de consulta de faturas com as preocupações de um equipamento que fica em local público e é usado por qualquer pessoa: toque em vez de teclado, mensagens curtas, proteção dos dados e recuperação de erros sem ajuda de um atendente.

## Funcionalidades

- **Teclado numérico na tela**, com máscara de CPF e validação dos dígitos verificadores antes de consultar
- **Lista de faturas** ordenada por vencimento, com total em aberto e situação de cada uma (vencida, vence hoje, a vencer)
- **Detalhe da fatura** com linha digitável e impressão simulada da 2ª via
- **Privacidade:** a tela mostra só o primeiro nome e o CPF parcialmente oculto
- **Encerramento por inatividade:** depois de 60 segundos sem toque aparece um aviso com contagem regressiva e o atendimento volta ao início
- **Estados tratados:** carregamento, cliente sem faturas, CPF não encontrado e sistema indisponível com opção de tentar de novo

## CPFs para testar

| CPF | Cenário |
|-----|---------|
| `123.456.789-09` | Faturas vencidas e a vencer |
| `987.654.321-00` | Cliente em dia |
| `111.444.777-35` | Sem faturas em aberto |
| `246.813.579-28` | Sistema fora do ar |

Qualquer outro CPF válido retorna "não encontrado". As datas das faturas são calculadas a partir do dia de hoje, então a demo sempre mostra faturas vencidas e a vencer.

## Decisões técnicas

- **Fluxo como máquina de estados** (`useReducer` em [`App.jsx`](src/App.jsx)): cada tela só leva às telas previstas, o que evita estados impossíveis num equipamento que não pode travar.
- **Camada de API isolada** ([`faturasApi.js`](src/services/faturasApi.js)): as telas não sabem de onde vêm os dados. Na demo a resposta é simulada com latência; num totem real só esse arquivo muda para chamar o backend.
- **Respostas atrasadas descartadas:** se o cliente volta ao início durante uma consulta, o resultado que chega depois é ignorado.
- **Valores em centavos** para evitar erro de arredondamento com ponto flutuante.
- **Tela em resolução fixa** (proporção de um monitor vertical de totem) escalada para caber em qualquer navegador.
- **Testes** com Vitest para a validação de CPF e para a API simulada, rodando no CI a cada push junto com lint e build.

<p>
  <img src="docs/detalhe.png" width="49%" alt="Detalhe da fatura" />
  <img src="docs/erro.png" width="49%" alt="Tela de erro com opção de tentar de novo" />
</p>

## Tecnologias

React 19 · Vite · Tailwind CSS 4 · Vitest · Oxlint · GitHub Actions · GitHub Pages

## Como rodar

```bash
npm install
npm run dev      # ambiente de desenvolvimento
npm test         # testes
npm run build    # versão de produção em dist/
```

## Estrutura

```
src/
├── App.jsx              # máquina de estados do atendimento
├── components/          # moldura do totem, teclado, botões, aviso de inatividade
├── screens/             # uma tela por etapa do fluxo
├── services/            # acesso às faturas (simulado)
├── hooks/               # detecção de inatividade
├── lib/                 # CPF e formatação de moeda, data e boleto
└── data/                # base fictícia
```

## Licença

[MIT](LICENSE)
