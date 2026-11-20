# CubeTimer (React + Capacitor Android)

Timer de speedcubing vertical (portrait) para Android e Web, inspirado no [Tagda Timer](https://tagdatimer.me/).

## Recursos

- **Inspeção WCA de 15s:** ativa por padrão, com barra de progresso visual, alertas de 8s, 12s, `+2` (15s–17s) e `DNF` automático (>17s).
- **Modo Resolvendo:** oculta os dígitos durante a solve (`Resolvendo...`) e revela o tempo final ao parar, com celebração de **Novo PB** e **Novo Ao5 PB**.
- **Cubo 3D Interativo (`cubing/twisty`):** renderização WebGL com `hint-facelets="floating"`, rotação orbital livre em 3D, alternância `3D | 2D` e reset de câmera (`↻`) para `3x3x3`, `2x2x2`, `4x4x4` e `Pyraminx`.
- **Histórico de Scrambles:** navegação `‹ anterior`, `copiar` e `próximo ›`.
- **Sessões por Cubo:** cada sessão é vinculada ao cubo escolhido pelo usuário, com menu dropdown animado.
- **Telemetria Completa (Bento Dock):** cartões `TEMPOS` e `STATS` com `Ao5`, `Ao12`, `Mo3`, `Melhor`, `Atual`, `Média`, desvio padrão (`±σ`) e gráfico sparkline de evolução.
- **Temas & Modo Zen:** 6 modos de tema (incluindo *Tagda Aurora*), seletor de cor de destaque, *Glow* e *Modo Zen*.

## Como rodar localmente

```bash
npm install
npm run dev
```

## Testes e Build Android (Capacitor)

```bash
npm test
npm run build
npx cap sync android
```
