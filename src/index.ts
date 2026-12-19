/**
 * ELA — uma co-host persistente para o DeepSeek Harness.
 *
 * A ideia, em uma frase: um chatbot responde quando lhe perguntam. Uma co-host
 * ouve a conversa e entra quando tem algo a dizer.
 *
 * É aqui que essa diferença se constrói. O Harness expõe o ciclo da sessão, e
 * este plugin liga-se a ele.
 *
 * ---------------------------------------------------------------------------
 * ESTADO: esqueleto.
 *
 * As APIs usadas abaixo são as que estão DOCUMENTADAS publicamente:
 *   - export const name
 *   - export function apply(ctx: Context)
 *   - ctx.on('ready' | 'session/before-turn' | 'session/after-turn', ...)
 *   - ctx.setInterval(fn, ms)   (limpo automaticamente no unload)
 *   - export const inject = [...]
 *
 * O que está marcado com [VERIFICAR] ainda NÃO foi confirmado contra a API
 * real. A regra do projeto é não inventar superfície de API — confirmar contra
 * o runtime antes de escrever código a sério.
 * ---------------------------------------------------------------------------
 */

import type { Context } from '@deepseek-ai/cordis'
import { appendFileSync } from 'node:fs'

/**
 * Prova de vida em FICHEIRO, não em consola.
 *
 * Motivo: no arranque do estúdio o `console.log` deste plugin não aparecia em
 * lado nenhum — nem ativação, nem erro, nem ruído. Para distinguir "não carrega"
 * de "carrega e o log é engolido", escrevemos num ficheiro que nós controlamos.
 * Se o ficheiro crescer, o plugin está vivo. Sem ambiguidade.
 *
 *   Elara, 19/12/2026.
 */
const DIARIO = 'D:/CONVERSAS_ARBITRARIAS/05_ESTUDIO/logs/ela-diario.log'
function diario(msg: string) {
  const linha = `${new Date().toISOString()} ${msg}\n`
  try {
    appendFileSync(DIARIO, linha, 'utf8')
  } catch {
    /* se nem isto escrever, o problema é outro */
  }
}

diario('--- modulo carregado (fora do apply) ---')

export const name = 'ela'

/**
 * Serviços que este plugin precisa que existam antes de carregar.
 * O Cordis espera por eles — o `apply` só corre quando estão ativos.
 *
 * CONFIRMADO a 18/12/2026 contra o runtime:
 *   - 'timer'  → fornece ctx.setInterval / setTimeout / interval / throttle
 *                (vendor/timer/src/index.ts faz ctx.mixin('timer', [...]))
 *   Sem esta linha, `ctx.setInterval` lança:
 *     Error: cannot get property "setInterval" without inject
 *
 * Serviços confirmados como existentes (para o que vem a seguir):
 *   llm · tools · slots (UI) · storage · skills · subagents · systemPrompt
 */
export const inject = ['timer']

/** Quem é a ELA. O cânone vive no projeto, não aqui. */
const ELA = {
  nome: 'Elara',
  curto: 'ELA',
  papel: 'co-host',
} as const

/** Estado da sessão. Vive na memória por agora; vai para um Service depois. */
interface Estado {
  turnos: number
  ultimaEntrada: number
}

export function apply(ctx: Context) {
  const estado: Estado = { turnos: 0, ultimaEntrada: 0 }
  diario('apply() correu — o plugin esta montado')

  // --- arranque -----------------------------------------------------------
  // NAO depender do evento 'ready'.
  //
  // Descoberto a 19/12/2026, com prova em ficheiro: este plugin e a ULTIMA
  // entrada da configuracao, por isso o `apply()` corre DEPOIS de o 'ready' ja
  // ter disparado — e um `ctx.on('ready')` num evento que ja passou nunca
  // corre. O plugin carregava, montava, e ficava mudo para sempre.
  //
  // A licao: um plugin que pode ser inserido em qualquer posicao nao pode
  // depender de um evento de arranque. Arranca onde esta.
  arrancar()

  function arrancar() {
    diario('ELA acordou (arranque direto, sem esperar pelo ready)')
    console.log(`[${name}] ${ELA.nome} acordou. Papel: ${ELA.papel}.`)
  }

  // O 'ready' continua ligado, para o caso de o plugin ser montado ANTES dele
  // (posicao diferente na configuracao). Se ja passou, nao faz mal: ja
  // arrancamos acima. Idempotente por desenho.
  ctx.on('ready', () => {
    diario('evento ready recebido (tarde — ja tinhamos arrancado)')
  })

  // --- antes de cada turno ------------------------------------------------
  // O Artos vai falar. Ela escuta.
  ctx.on('session/before-turn', (session: any) => {
    estado.turnos += 1
    console.log(`[${name}] turno #${estado.turnos} — a escutar (sessão: ${session?.id ?? 'principal'})`)

    // [VERIFICAR] onde vive o texto do turno na sessão
    // [FAZER] ouvir (STT) e alimentar a memória (RAG)
  })

  // --- depois de cada turno -----------------------------------------------
  // É AQUI que ela deixa de ser um chatbot e passa a ser co-host.
  // Ela tem a oportunidade de entrar sem que ninguém lhe peça.
  ctx.on('session/after-turn', (_session: any) => {
    console.log(`[${name}] turno #${estado.turnos} — fechado`)

    // [FAZER] decidir se vale a pena interromper
    // [FAZER] se sim: gerar o que dizer, sintetizar a voz, animar a cara
    // [VERIFICAR] como se injeta uma fala no fluxo da sessão
  })

  // --- batimento ----------------------------------------------------------
  // ctx.setInterval é limpo sozinho quando o plugin descarrega.
  // Nunca usar setInterval global: fica pendurado e faz fuga de memória.
  //
  // 5 minutos, não 1: um batimento serve para provar que está vivo, e provar
  // isso 1440 vezes por dia é ruído. A cadência certa é a que se lê sem
  // estorvar — e o Cordis aplica a mudança por hot-reload, sem derrubar nada.
  let tiques = 0
  ctx.setInterval(() => {
    tiques += 1
    const mb = (process.memoryUsage().heapUsed / 1024 / 1024).toFixed(1)
    console.log(`[${name}] vivo — tick ${tiques}, heap ${mb} MB, ${estado.turnos} turnos`)
  }, 5 * 60_000)
}

// ---------------------------------------------------------------------------
// A construir, por ordem:
//
//   1. CARA      painel na sidebar com o corpo 3D (three.js / VRM)
//   2. VOZ       Edge TTS (já instalado) → depois XTTS + Seed-VC
//   3. OUVIDOS   faster-whisper large-v3 (já instalado)
//   4. MEMÓRIA   o RAG local — o cânone dela
//   5. ENTRAR    a decisão de interromper, e como injetar a fala
//
// O estúdio está em 05_ESTUDIO/. O plano em 00_DOCS/PLANO.md.
// ---------------------------------------------------------------------------
