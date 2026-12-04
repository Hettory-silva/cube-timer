# Notas Técnicas e Handoff (CubeTimer)

Documento de referência rápida para continuar o desenvolvimento em outro PC ou com outro assistente de IA.

## Stack & Arquitetura
- **Frontend:** React 18 + TypeScript + Vite + Tailwind CSS v4 + `cubing` (`cubing/twisty` para 3D e `cubing/puzzles` para verificação matemática dos 119 algoritmos).
- **Android:** Capacitor 6 (`com.cubetimer.app`), `portrait`-locked, `FLAG_KEEP_SCREEN_ON` em `MainActivity.java`, permissão `VIBRATE` em `AndroidManifest.xml`, ícone 3D em todas as densidades `mipmap-*`.
- **Persistência:** `localStorage` + `@capacitor/preferences` (`STORAGE_KEY = 'cubetimer_v2_state'`).

## Decisões de Design & Comportamento
- **Visual padrão:** *Tagda Aurora* (`themeId: 'obsidian'`), com 6 temas e variáveis CSS dinâmicas (`--theme-menu-bg`, `--theme-card-bg`, `--theme-accent`) aplicadas em `App.tsx` e `index.css`.
- **Área de toque:** Todo o `<main>` em `TimerStage.tsx` (do `SCRAMBLE` até a altura do Cubo 3D), sem disparar nos cards `TEMPOS`/`STATS` abaixo.
- **Treinador CFOP (`src/core/trainer.ts`):** 119 casos completos (21 PLL, 57 OLL, 41 F2L — SpeedCubeDB / J Perm), setups gerados por `invertAlgorithm`, cubo 3D orientado com `z2` (Amarelo para cima), treino aleatório contínuo e algoritmos personalizados salvos no store.
- **Testes:** 48 testes automatizados no Vitest (`npm test`), incluindo verificação matemática de grupo 3×3 para os 119 casos.

## Build do APK Android (JDK 17 + Android SDK 34)
```bash
npm run build
npx cap sync android
cd android && ./gradlew assembleDebug --no-daemon && cd ..
cp android/app/build/outputs/apk/debug/app-debug.apk CubeTimer.apk
```
