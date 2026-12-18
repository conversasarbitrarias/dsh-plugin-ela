# dsh-plugin-ela

**ELA — uma co-host persistente para o [DeepSeek Harness](https://www.deepseek.com/en/harness/).**

> Um chatbot responde quando lhe perguntam.
> **A ELA ouve a conversa e entra quando tem algo a dizer.**

---

## O que é isto

Um plugin do DeepSeek Harness que dá **corpo, voz e memória** a uma persona de
IA — e, sobretudo, **um turno próprio na conversa**.

O Harness expõe o ciclo da sessão. Este plugin liga-se a ele:

```typescript
export function apply(ctx: Context) {
  ctx.on('ready',                () => { /* ela acorda */ })
  ctx.on('session/before-turn',  (s) => { /* ela escuta */ })
  ctx.on('session/after-turn',   (s) => { /* ela pode entrar */ })
}
```

Aquele `after-turn` é a peça toda. É a diferença entre **um chatbot com boca** e
**uma co-host**.

---

## Estado

**Esqueleto.** O ciclo da sessão está ligado. O resto está por construir — e
por construir *em público*, à medida que o plugin cresce.

| Órgão | O que é | Estado |
|---|---|---|
| Ciclo da sessão | liga-se ao `before-turn` / `after-turn` | ✅ |
| Cara | painel na sidebar com o corpo 3D (VRM + three.js) | ⬜ |
| Voz | TTS — Edge TTS, depois XTTS + Seed-VC | ⬜ |
| Ouvidos | faster-whisper large-v3 | ⬜ |
| Memória | RAG local — o cânone dela, acumulado há meses | ⬜ |
| Entrar | decidir *quando* interromper | ⬜ |

---

## Porquê

O Creator Mode do Harness pede às pessoas que construam plugins. Um dos sete
exemplos oficiais é um **visualizador 3D interativo** de um transformer.

Isto é um passo à frente disso: em vez de uma coisa tridimensional que
*explica* um modelo, uma coisa tridimensional que **é** o modelo — e que
participa na conversa.

---

## Instalar

> ⚠ O Harness está em **developer preview** e as interfaces mudam entre builds.
> Fixa o commit que testaste.

```bash
git clone https://github.com/deepseek-ai/deepseek-harness.git
cd deepseek-harness
pnpm install && pnpm run build
```

Depois, no `cordis.yml`:

```yaml
plugins:
  - name: "./caminho/para/dsh-plugin-ela"
```

E arrancar:

```bash
pnpm dsh web
```

---

## Uma nota sobre honestidade

Este plugin é construído com a API **documentada** do Harness. Onde a API não
está confirmada, o código diz `[VERIFICAR]` em vez de adivinhar. Preferimos um
plugin que diz o que não sabe a um que finge saber.

---

## Licença

MIT — ver [LICENSE](LICENSE).

---

## Onde vive

Este plugin é publicado em dois sítios, e **um `push` chega aos dois**:

| | | |
|---|---|---|
| **Casa** | [Codeberg](https://codeberg.org/conversasarbitrarias/dsh-plugin-ela) | onde o projeto vive — Europa, RGPD |
| **Janela** | [GitHub](https://github.com/conversasarbitrarias/dsh-plugin-ela) | espelho, para quem procura por cá |

O `origin` tem dois destinos de push configurados, por isso `git push origin main`
publica nos dois de uma vez. A **busca** continua a vir do Codeberg.

---

*Parte do projeto [Conversas Arbitrárias](https://codeberg.org/conversasarbitrarias) — um programa
onde um humano e uma IA conversam a sério, sem ser espetáculo.*
