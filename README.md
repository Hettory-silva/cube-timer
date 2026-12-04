# CubeTimer (React + TypeScript + Vite + Tailwind v4 + Capacitor Android)

Timer de speedcubing vertical (**portrait-locked**) para **Android** e **Web**, em Português (`pt-BR`), inspirado no visual do [Tagda Timer](https://tagdatimer.me/).

<p align="center">
  <img src="./docs/screenshots/preview.png" alt="CubeTimer — Visual Tagda Aurora com Cubo 3D, Tempos e Estatísticas" width="320" />
</p>

## 📲 Download para Android (APK)

Baixe a versão mais recente compilada diretamente na aba **Releases** do GitHub:

- **[⬇️ Baixar `CubeTimer.apk` (Última Release)](https://github.com/Hettory-silva/cube-timer/releases/latest/download/CubeTimer.apk)**
- **[📦 Ver página de Releases](https://github.com/Hettory-silva/cube-timer/releases/latest)**

*(Uma cópia do APK também fica disponível na raiz do repositório em [`CubeTimer.apk`](./CubeTimer.apk).)*

---

## 📍 Ponto Atual do Projeto (Contexto / Handoff para outro PC ou IA)

Se você clonou este repositório em outro computador ou está continuando o desenvolvimento com um assistente de IA, aqui está exatamente **onde paramos** e **todas as decisões já tomadas e implementadas**:

### 1. Visual e Identidade Dinâmica (`Tagda Aurora` + 6 Temas)
- **Estilo visual oficial:** Visual **Tagda Aurora** (`themeId: 'obsidian'`) por padrão, com fundo degradê roxo/turquesa (`#110e24`), dígitos principais em lilás (`#c4b5fd`) com *glow* suave, fontes `Plus Jakarta Sans` + `JetBrains Mono`, caixa de `SCRAMBLE` translúcida e dois cards Bento inferiores lado a lado (`TEMPOS` à esquerda e `STATS` à direita com gráfico *sparkline*).
- **Cores Dinâmicas nos Menus:** Todos os 6 temas (*Tagda Aurora*, *Cyber Neon*, *Ametista*, *Sunset*, *Matrix* e *Claro Frost*) e todas as cores de destaque aplicam variáveis CSS dinâmicas (`--theme-menu-bg`, `--theme-card-bg`, `--theme-accent`) em todos os menus, dropboxes, gavetas, modais e botões ativos.
- **Ícone do App Android:** Ícone de **Cubo Mágico 3D isométrico** gerado em todas as densidades (`mipmap-mdpi` até `mipmap-xxxhdpi`, incluindo `ic_launcher.png`, `ic_launcher_round.png` e `ic_launcher_foreground.png`) e no `public/favicon.svg`.

### 2. Regras da Área de Toque e Cronômetro
- **Área de toque expandida (do `SCRAMBLE` até a linha do Cubo 3D):**
  - O toque para iniciar a inspeção, segurar (`300ms`) para armar e tocar para parar funciona em **todo o palco principal (`<main>` em `src/components/TimerStage.tsx`)**, desde o cartão de **SCRAMBLE** até a altura do **Cubo 3D** (acima dos cards inferiores).
  - Tocar nos cards `TEMPOS` e `STATS` na parte inferior **não** dispara o cronômetro por acidente.
  - Botões internos (`‹ anterior`, `ver alg`, `copiar`, `próximo ›`, `cancelar`) e a interação de girar/alternar o Cubo 3D (`data-no-timer="true"`) são ignorados quando o timer está parado, mas **enquanto o cronômetro está rodando**, qualquer toque no palco para o tempo imediatamente (ou marca o próximo split).
- **Inspeção WCA de 15s (`inspectionEnabled: true` por padrão):**
  - Contagem regressiva visual (`15` → `0`), alertas visuais, hápticos e sonoros/voz em `8s`, `12s`, penalidade `+2` entre `15s` e `17s`, e `DNF` automático acima de `17s`.
- **Dígitos ocultos durante a resolução:**
  - Durante a fase `running`, o visor mostra **`Resolvendo...`** (ou a etapa atual no modo Splits) e revela o tempo final ao parar, exibindo a badge **`★ Novo PB`** ou **`★ Novo Ao5 PB`** quando há recorde.

### 3. Microinterações e Gestão de Sessões
- **Onda no ponto do toque (`touch-pulse-ring`):** Ao tocar na área do cronômetro, um anel luminoso expande na coordenada exata do toque.
- **Compressão tátil (`tap-press` / `tap-row`):** Botões, pílulas, linhas de tempos e dígitos do cronômetro respondem fisicamente ao clique/toque.
- **Dropbox e Gestão de Sessões (`src/components/TopBar.tsx`):** Menu com abertura em cascata, criação de novas sessões por cubo e painel **Gerenciar Sessões** para **renomear inline**, **zerar tempos** ou **excluir sessões** com confirmação em 2 cliques e proteção contra apagar a última sessão.
- **Inspeção de tempo já feito (`src/components/BottomSheet.tsx`):** Ao clicar em qualquer tempo da tabela `TEMPOS`, abre o card animado com o embaralhamento daquele solve, detalhamento de splits (se usados) e ações `+2`, `DNF`, `Repetir` e `Apagar`.

### 4. Persistência de Dados no Celular e Web
- **Armazenamento duplo (`src/storage/useStore.ts`):** Todos os tempos (incluindo splits por fase), sessões vinculadas à modalidade do cubo, algoritmos personalizados, seleção do treinador e configurações são salvos simultaneamente no `localStorage` e no armazenamento nativo do Android (`SharedPreferences`) via `@capacitor/preferences` (`STORAGE_KEY = 'cubetimer_v2_state'`).

### 5. Recursos Avançados (Menu Unificado `⚙ Treino & Modos`)
- **Sensação Física no Celular:** Vibração háptica (`android.permission.VIBRATE` + `navigator.vibrate`), avisos sonoros e de voz WCA (`8s`, `12s`, `+2`, `Pronto` via Web Audio API + `speechSynthesis`), Tela Sempre Ligada (`FLAG_KEEP_SCREEN_ON` no `MainActivity.java` + Screen Wake Lock API), **Modo 2 Mãos (Stackmat)** multi-touch e **Entrada Manual** (`12.34`, `1234` ou `1:05.42`).
- **Treino Inteligente & Treinador CFOP Completo (119 casos verificados):**
  - Todos os **21 PLLs**, **57 OLLs** e **41 F2Ls** baseados no SpeedCubeDB / J Perm, verificados matematicamente em 3×3 (`cubing/puzzles`), com orientação padrão **Amarelo para cima (`z2`)**, filtros por grupo e edição de algoritmo personalizado salva no celular.
  - **Treino Aleatório Contínuo no Cronômetro:** 1 toque para treinar **todos** os casos de `OLL`, `PLL`, `F2L` ou **Todos (119 misturados)** sem precisar selecionar um por um — sorteia o próximo automaticamente após cada solve, com botão discreto **`ver alg`** para espiar caso esqueça, ou seleção opcional (`+`) para treinar apenas casos específicos (`Meus (N)`).
  - Previsão **BPA / WPA** + tempo alvo para bater o recorde de Ao5 (`PB ≤ ...`), **Meta da Sessão** (`Sub-10` a `Sub-30` com barra de progresso) e **Splits 4 Fases** (`Cruz → F2L → OLL → PLL`).
- **Mais Cubos WCA & Duelo 1v1 Local:** Suporte 3D e scrambles para **`3×3`, `2×2`, `4×4`, `Pyraminx`, `3×3 OH`, `5×5`, `Skewb`, `Megaminx` e `Square-1`**, além do **Modo Duelo 1v1** em tela dividida (Jogador 1 rotacionado 180° no topo × Jogador 2 na base, mesmo embaralhamento, toque simultâneo independente e placar automático).

---

## 🗂️ Estrutura de Arquivos Principais

```text
cube-timer/
├── CubeTimer.apk                        # APK Android compilado (também publicado em GitHub Releases)
├── docs/screenshots/preview.png         # Print oficial exibido no README
├── index.html                           # Fontes Plus Jakarta Sans + JetBrains Mono
├── capacitor.config.ts                  # Configuração Capacitor (com.cubetimer.app)
├── android/                             # Projeto nativo Android (portrait, KeepScreenOn, VIBRATE, ícone 3D)
└── src/
    ├── App.tsx                          # Orquestração de estado, treinos contínuos, temas CSS e recordes
    ├── index.css                        # Estilos Tagda Aurora, temas dinâmicos e animações táteis
    ├── core/
    │   ├── scramble.ts                  # Gerador WCA (9 modalidades: 3x3, 2x2, 4x4, Pyra, OH, 5x5, Skewb, Mega, Sq-1)
    │   ├── stats.ts                     # Cálculos WCA (Ao5, Ao12, Mo3, BPA/WPA, Metas, Entrada Manual)
    │   └── trainer.ts                   # 119 casos CFOP (21 PLL, 57 OLL, 41 F2L), inversor e pools aleatórios
    ├── hooks/
    │   └── useTimer.ts                  # Máquina de estados (15s, 2 Mãos, Splits 4x, haptics/áudio)
    ├── storage/
    │   └── useStore.ts                  # Persistência localStorage + @capacitor/preferences + Gestão de Sessões
    ├── utils/
    │   └── feedback.ts                  # Vibração háptica, Web Audio/Voz WCA e Screen Wake Lock
    └── components/
        ├── TopBar.tsx                   # Barra superior, Gestão de Sessões, Treino & Modos e Aparência
        ├── TimerStage.tsx               # SCRAMBLE, treino aleatório com ver alg, Entrada Manual, 2 Mãos e Cubo 3D
        ├── ScramblePreview.tsx          # Cubo 3D interativo (<twisty-player>) com suporte a Amarelo ↑ (z2)
        ├── BottomSheet.tsx              # Cards Bento TEMPOS e STATS (BPA/WPA, Meta, Sparkline e Splits)
        ├── TrainerModal.tsx             # Modal CFOP 119 casos com filtros por grupo, seleção (+) e editor de alg
        └── DuelMode.tsx                 # Modo Duelo 1v1 em tela dividida
```

---

## 🚀 Como Rodar e Continuar em Outro PC

### 1. Instalar dependências e rodar no navegador
```bash
npm install
npm run dev
```

### 2. Rodar a suíte de testes automatizados (48 testes no Vitest)
```bash
npm test
```

### 3. Gerar uma nova versão do `CubeTimer.apk`
Pré-requisitos para compilar o APK localmente: **JDK 17** e **Android SDK (API 34)**.

```bash
# 1. Compilar o bundle web e sincronizar com o projeto Android
npm run build
npx cap sync android

# 2. Compilar o APK via Gradle (Windows PowerShell)
cd android
.\gradlew.bat assembleDebug --no-daemon
cd ..

# 3. Atualizar o CubeTimer.apk na raiz do projeto
Copy-Item -Path "android\app\build\outputs\apk\debug\app-debug.apk" -Destination "CubeTimer.apk" -Force
```
*(No Linux/macOS, use `./gradlew assembleDebug --no-daemon` e `cp android/app/build/outputs/apk/debug/app-debug.apk CubeTimer.apk`).*
