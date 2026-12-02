export const GAME_CONFIG = {
  WIDTH: 800,
  HEIGHT: 450,
  SECTOR_WIDTH: 1600,
  WORLD_WIDTH: 4800,
  FLOOR_TOP: 215,
  FLOOR_BOTTOM: 432,
  PLAYER_SCALE: 1.4,
  ENEMY_SCALE: 1.65,
  BOSS_SCALE: 1.65,
  LANE_TOLERANCE: 34,
  GRAVITY_Z: 1350,
};

export const CAREER_RANKS = [
  { level: 1, title: 'Estagiário', xpRequired: 0, maxHpBonus: 0, atkBonus: 0 },
  { level: 2, title: 'Assistente Júnior', xpRequired: 120, maxHpBonus: 20, atkBonus: 3 },
  { level: 3, title: 'Analista Pleno', xpRequired: 280, maxHpBonus: 40, atkBonus: 6 },
  { level: 4, title: 'Coordenador', xpRequired: 500, maxHpBonus: 65, atkBonus: 10 },
  { level: 5, title: 'Gerente Geral', xpRequired: 800, maxHpBonus: 100, atkBonus: 15 },
];

export const SECTORS = [
  {
    id: 1,
    name: 'SETOR 1: BAIA DO ESTÁGIO',
    subtitle: 'Sobreviva às demandas absurdas do 1º andar',
    bgKey: 'bg_sector1',
    waves: [
      {
        triggerX: 180,
        enemies: [
          { type: 'coworker', x: 580, y: 270 },
          { type: 'coworker', x: 640, y: 350 },
        ],
      },
      {
        triggerX: 680,
        enemies: [
          { type: 'coworker', x: 960, y: 255 },
          { type: 'supervisor', x: 1030, y: 330 },
          { type: 'coworker', x: 990, y: 390 },
        ],
      },
    ],
  },
  {
    id: 2,
    name: 'SETOR 2: SALA DE REUNIÕES & RH',
    subtitle: 'Feedback negativo se resolve no braço',
    bgKey: 'bg_sector2',
    waves: [
      {
        triggerX: 180,
        enemies: [
          { type: 'supervisor', x: 580, y: 270 },
          { type: 'hr_analyst', x: 650, y: 360 },
        ],
      },
      {
        triggerX: 700,
        enemies: [
          { type: 'coworker', x: 960, y: 250 },
          { type: 'supervisor', x: 1020, y: 320 },
          { type: 'hr_analyst', x: 1060, y: 390 },
        ],
      },
    ],
  },
  {
    id: 3,
    name: 'SETOR 3: DIRETORIA EXECUTIVA',
    subtitle: 'Hora da avaliação final com o Sr. Alípio',
    bgKey: 'bg_sector3',
    waves: [
      {
        triggerX: 200,
        enemies: [
          { type: 'supervisor', x: 600, y: 280 },
          { type: 'hr_analyst', x: 640, y: 370 },
        ],
      },
      {
        triggerX: 680,
        boss: { type: 'director', x: 1120, y: 325 },
        enemies: [
          { type: 'coworker', x: 980, y: 250 },
        ],
      },
    ],
  },
];
