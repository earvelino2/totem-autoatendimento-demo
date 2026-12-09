/**
 * Base fictícia usada pela demonstração. Nenhum dado aqui é real:
 * os CPFs são números de teste com dígitos verificadores válidos.
 *
 * As datas são relativas ao dia de hoje para a demo sempre mostrar
 * faturas vencidas e a vencer, não importa quando for aberta.
 */

function dataRelativa(dias, hoje = new Date()) {
  const d = new Date(Date.UTC(hoje.getFullYear(), hoje.getMonth(), hoje.getDate() + dias))
  return d.toISOString().slice(0, 10)
}

/** Linha digitável fictícia, determinística a partir de uma semente. */
function linhaDigitavelFicticia(semente) {
  let x = semente
  let linha = ''
  while (linha.length < 47) {
    x = (x * 1103515245 + 12345) % 2147483648
    linha += String(x % 10)
  }
  return linha
}

export const CPFS_DE_TESTE = {
  comFaturas: '12345678909',
  emDia: '98765432100',
  semFaturas: '11144477735',
  servicoIndisponivel: '24681357928',
}

export function montarBase(hoje = new Date()) {
  return {
    [CPFS_DE_TESTE.comFaturas]: {
      nome: 'Maria Aparecida Souza',
      plano: 'Fibra 600 Mega',
      faturas: [
        {
          id: 'FT-10421',
          referencia: 'Plano Fibra 600 Mega',
          vencimento: dataRelativa(-35, hoje),
          valorCentavos: 9990,
          linhaDigitavel: linhaDigitavelFicticia(10421),
        },
        {
          id: 'FT-10587',
          referencia: 'Plano Fibra 600 Mega',
          vencimento: dataRelativa(-5, hoje),
          valorCentavos: 9990,
          linhaDigitavel: linhaDigitavelFicticia(10587),
        },
        {
          id: 'FT-10733',
          referencia: 'Plano Fibra 600 Mega + Ponto adicional',
          vencimento: dataRelativa(25, hoje),
          valorCentavos: 12480,
          linhaDigitavel: linhaDigitavelFicticia(10733),
        },
      ],
    },
    [CPFS_DE_TESTE.emDia]: {
      nome: 'João Pedro Lima',
      plano: 'Fibra 1 Giga',
      faturas: [
        {
          id: 'FT-20114',
          referencia: 'Plano Fibra 1 Giga',
          vencimento: dataRelativa(12, hoje),
          valorCentavos: 14990,
          linhaDigitavel: linhaDigitavelFicticia(20114),
        },
      ],
    },
    [CPFS_DE_TESTE.semFaturas]: {
      nome: 'Ana Beatriz Rocha',
      plano: 'Fibra 400 Mega',
      faturas: [],
    },
  }
}
