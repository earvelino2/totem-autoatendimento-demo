# Totem de Autoatendimento · Demo

Interface de um totem de autoatendimento: o cliente consulta as faturas pelo CPF, paga com Pix ou cartão e sai com o comprovante impresso. Feita para tela de toque vertical em local público, em português, inglês e espanhol, com modo acessível.

**[Abrir a demonstração](https://earvelino2.github.io/totem-autoatendimento-demo/)**

![Testes e deploy](https://github.com/earvelino2/totem-autoatendimento-demo/actions/workflows/deploy.yml/badge.svg)

![Página da demonstração com o totem](docs/capa.png)

<p>
  <img src="docs/cpf.png" width="19%" alt="Digitação do CPF no teclado do totem" />
  <img src="docs/faturas.png" width="19%" alt="Faturas em aberto do cliente" />
  <img src="docs/pix.png" width="19%" alt="Pagamento com Pix" />
  <img src="docs/cartao.png" width="19%" alt="Pagamento com cartão: o leitor do totem acende esperando o cartão" />
  <img src="docs/pagamento.png" width="19%" alt="Pagamento confirmado e comprovante saindo da impressora" />
</p>

**Bastidores**: ao lado do totem, a máquina de estados desenhada a partir do código, com a tela atual acesa, e o registro ao vivo de cada ação despachada ([abrir já com o painel](https://earvelino2.github.io/totem-autoatendimento-demo/#bastidores)).

![Painel de bastidores com o diagrama da máquina de estados e o registro de ações](docs/bastidores.png)

> Projeto de portfólio. A marca "Lumora", os clientes, os CPFs, os boletos, os códigos Pix e o cartão (bandeira genérica, só os 4 últimos dígitos, sorteados) são fictícios; nada aqui é pagável.

## Funcionalidades

- **CPF no teclado da tela**, com máscara, validação dos dígitos verificadores e retorno visual a cada toque
- **Faturas em aberto** com total, quantidade de vencidas e situação de cada uma
- **Pix**: QR Code decorativo, "copia e cola" com botão de copiar, validade com contagem regressiva e pagamento simulado
- **Cartão**: débito ou crédito; o leitor do gabinete acende e pulsa esperando o cartão. Por aproximação (botão de demo ou toque no próprio leitor) vai direto para a autorização; pelo chip, pede a senha num teclado próprio. Há um botão para simular recusa, com mensagem amigável e caminho para tentar outro cartão ou pagar com Pix
- **Impressora simulada**: o boleto ou o comprovante (Pix ou cartão) sai pela abertura do totem, no idioma em que foi pedido
- **Três idiomas** (PT, EN, ES) trocados a qualquer momento, com dicionário próprio e sem biblioteca
- **Modo acessível**: texto maior e alto contraste num toque; foco vai para o título a cada troca de tela, anúncios para leitor de tela (`aria-live`) e teclado do computador no teclado numérico (números, Backspace, Delete/Esc, Enter). Verificado com axe-core (WCAG 2.1 AA) em todas as telas do fluxo
- **Modo descanso**: parado na tela inicial, o totem mostra um carrossel com as vantagens; qualquer toque volta ao início, e idioma e modo acessível voltam ao padrão para o próximo cliente
- **Sons** de tecla, cartão lido, sucesso e impressão gerados com Web Audio (nenhum arquivo de áudio), desligados por padrão
- **Privacidade**: só o primeiro nome e o CPF parcialmente oculto; depois de 60 s sem toque, um aviso com contagem regressiva encerra o atendimento
- **Estados tratados**: carregamento, cliente sem faturas, CPF não encontrado e sistema fora do ar
- Animações de transição e microinterações que respeitam `prefers-reduced-motion`
- **Bastidores**: painel opcional com o diagrama da máquina de estados e o registro das ações (CPF mascarado, senha nunca registrada), carregado sob demanda

Na página há atalhos com CPFs de teste; ao clicar, o CPF é digitado no totem e a consulta começa sozinha.

## Decisões técnicas

- **Máquina de estados** ([`estado/atendimento.js`](src/estado/atendimento.js)): uma tabela diz de quais telas cada ação parte e para qual leva; ação fora de lugar (toque duplo, resposta do banco depois de o cliente cancelar) é ignorada. Os testes percorrem a tabela inteira, e o diagrama do painel de bastidores é gerado dela.
- **Registro sem dados sensíveis** ([`estado/registro.js`](src/estado/registro.js)): um reducer em volta do atendimento anota cada ação já resumida e mascarada.
- **i18n mínimo** ([`i18n/`](src/i18n)): dicionário plano com plural e variáveis; os testes garantem que as três línguas têm as mesmas chaves e as mesmas variáveis, e que toda tela tem anúncio para leitor de tela.
- **Modo acessível sem duplicar estilos**: os tamanhos e cores do Tailwind 4 são variáveis CSS, então o modo só as redefine dentro da tela do totem.
- **Camadas de API isoladas** ([`faturasApi.js`](src/services/faturasApi.js), [`cartaoApi.js`](src/services/cartaoApi.js)): as telas não sabem de onde vêm os dados nem quem autoriza o cartão; num totem real só esses arquivos mudam (o cartão passaria pelo pinpad e pelo TEF).
- **Respostas atrasadas descartadas**: se o cliente volta ao início durante uma consulta, o resultado que chega depois é ignorado.
- **Valores em centavos**, sem ponto flutuante.
- **Tela em resolução fixa** (540×960, metade de um monitor vertical Full HD) escalada para caber em qualquer navegador.
- **Sem bibliotecas de UI**: ícones, QR Code, diagrama e ilustrações são SVG inline. A única dependência de produção é o React.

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

No cartão, a senha é qualquer sequência de 4 a 6 números.

## Licença

[MIT](LICENSE)
