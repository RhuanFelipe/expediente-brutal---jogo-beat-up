---
trigger: always_on
---

# Regras do Projeto — Expediente Brutal

> **Escopo:** Estas regras aplicam-se exclusivamente ao projeto `c:\Rhuan\expediente-brutal`.

## Stack e Build

- Engine: **Phaser 3** (`^3.80.1`) com **JavaScript (ES Modules)** e **Vite**.
- No Windows PowerShell, utilize `npm.cmd run build` para validar o projeto após alterações.

## Continuidade dos Cenários (Sem Loading)

- Todos os setores definidos em `SECTORS` (`src/config.js`) operam em um **único mundo contínuo** (`WORLD_WIDTH = SECTOR_WIDTH * SECTORS.length`, com `SECTOR_WIDTH = 1600`).
- Fundos (`bg_sector1`, `bg_sector2`, `bg_sector3`), obstáculos (props) e ondas de inimigos de todos os setores são montados em sequência horizontal contínua dentro de `GameScene`.
- **Nunca** adicione telas de loading, `fadeOut` ou `scene.restart` na passagem entre setores. A mudança de setor (`sector-changed`) deve ocorrer continuamente conforme o `player.x` avança pelo cenário.

## Paleta Visual dos Cenários (Kirby SNES)

- Os fundos em `assets/backgrounds/` (`office_sector1.png`, `office_sector2.png`, `office_sector3.png`) utilizam paleta vibrante/pastel inspirada nos jogos do **Kirby de Super Nintendo**:
  - **Setor 1:** tons *Green Greens* (azul-turquesa, rosa pastel e piso creme/manteiga).
  - **Setor 2:** tons *Grape Garden* (lavanda, violeta suave, rosa algodão-doce e detalhes menta).
  - **Setor 3:** tons *Fountain of Dreams* (índigo estrelado, roxo vibrante, dourado e piso rosado).

## Padrão de Sprites e Animações

- **Preservar o personagem original:** ao melhorar sprites existentes (`assets/sprites/.../frame_*.svg`), mantenha a silhueta, proporções e identidade visual originais; não substitua o design do personagem.
- **Definição e acabamento SVG:** os frames do Player usam `Scale2x` (`viewBox="0 0 160 160"` renderizado em `80x80` com `shape-rendering="crispEdges"`), reforço de contraste/saturação e rim-light sutil nas bordas.
- **Padrão dos sapatos (Player):** todos os frames seguem o modelo de `assets/sprites/player/frame_03.svg` — faixa azul-ardósia fina e uniforme (`#3f5a75`) com sola inferior escura (`#04060e`).
- **Cache-busting:** sempre que qualquer sprite ou asset for modificado, incremente a query de versão `v` em `src/utils/AssetHelper.js`.
