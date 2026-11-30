# Expediente Brutal

Protótipo funcional e jogável de um **Beat 'em Up 2D corporativo** feito em **Phaser 3 + JavaScript** para **PC e Mobile**.

## Como rodar localmente

```bash
npm install
npm run dev
```

Abra o endereço exibido no terminal (por padrão `http://localhost:5173`) no navegador do PC ou do celular na mesma rede Wi-Fi.

## Controles

### PC
- **Mover**: `W A S D` ou Setas (toque duplo para frente/trás ou `Shift` para **Correr**)
- **Soco / Combo 3x**: `J` ou `Z`
- **Chute Forte**: `K` ou `X`
- **Defender**: `L` ou `C`
- **Pular / Ataque Aéreo**: `Espaço` (+ `J`/`K` no ar)
- **Pausar**: `P` ou `Esc`

### Mobile
- **Joystick Virtual** no canto inferior esquerdo (arraste até a borda para correr)
- **Botões Arcade**: `SOCO`, `CHUTE`, `PULO`, `DEF` no canto inferior direito
- Botão `🎮 TOUCH` no topo central para ativar/ocultar os controles virtuais a qualquer momento.

## Arquitetura

- `src/scenes/` — `BootScene`, `PreloadScene`, `MenuScene`, `GameScene`, `UIScene`, `GameOverScene`
- `src/entities/` — `Player` (O Estagiário), `Enemy`, `Boss` (Sr. Alípio), `NPC`
- `src/systems/` — `CombatSystem`, `EnemyAI`, `ProgressionSystem`, `InputSystem`, `AudioSystem`
- `src/ui/` — `HUD`, `TouchControls`, `Menus`
- `src/utils/` — `AssetHelper`, `AnimationHelper`
- `assets/` — Spritesheets pixel art, objetos de escritório, efeitos e cenários dos 3 setores.
