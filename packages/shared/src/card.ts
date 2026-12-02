import type { ThemeKey } from "./themes";

/**
 * Modelo do CARD: o documento que o editor produz e o player lê.
 *
 * É este JSON que fica em `Experience.content`. O tema fica FORA das páginas
 * de propósito (conceito, seção 7): trocar `theme` re-estiliza tudo sem mexer
 * no conteúdo.
 *
 * Coordenadas: todas as posições e tamanhos estão em "unidades da folha"
 * (ver CARD_FORMATS). O editor e o player convertem para porcentagem, então o
 * card fica igual em qualquer tela.
 */

export const CARD_SCHEMA_VERSION = 1 as const;

/** Limite de páginas por card. Mini-game também conta como página. */
export const CARD_MAX_PAGES = 10;
export const CARD_MAX_ELEMENTS_PER_PAGE = 40;
export const CARD_TEXT_MAX_LENGTH = 600;
export const CARD_TITLE_MAX_LENGTH = 80;

/** Formatos de folha. Por enquanto só o retangular em pé. */
export const CARD_FORMATS = {
  rect: { width: 330, height: 540, label: "Retangular" },
} as const;
export type CardFormat = keyof typeof CARD_FORMATS;

/* ---------------------------------------------------------------- *
 * Elementos pré-definidos
 * ---------------------------------------------------------------- */

/** Os 14 desenhos da biblioteca de elementos. */
export const CARD_ICONS = [
  "flower",
  "heart",
  "star",
  "tree",
  "gate",
  "key",
  "sun",
  "moon",
  "house",
  "butterfly",
  "envelope",
  "book",
  "leaf",
  "grass",
] as const;
export type CardIcon = (typeof CARD_ICONS)[number];

export const CARD_ICON_LABELS: Record<CardIcon, string> = {
  flower: "Flor",
  heart: "Coração",
  star: "Estrela",
  tree: "Árvore",
  gate: "Portão",
  key: "Chave",
  sun: "Sol",
  moon: "Lua",
  house: "Casa",
  butterfly: "Borboleta",
  envelope: "Carta",
  book: "Livro",
  leaf: "Folha",
  grass: "Capim",
};

/** Cores de texto: nomes de papéis do tema, não valores fixos. */
export const CARD_COLORS = ["ink", "accent", "soft", "leaf"] as const;
export type CardColor = (typeof CARD_COLORS)[number];

export const CARD_COLOR_LABELS: Record<CardColor, string> = {
  ink: "Tinta",
  accent: "Destaque",
  soft: "Suave",
  leaf: "Folha",
};

/** Cor livre opcional: hex de 6 dígitos (#RRGGBB). */
export const HEX_COLOR = /^#[0-9a-fA-F]{6}$/;

/** As 12 cores do Alento (painel Cores). */
export const ALENTO_COLORS = [
  { id: "paper", label: "papel", hex: "#F5EBDD" },
  { id: "sand", label: "areia", hex: "#EBDDC9" },
  { id: "rose", label: "rosa", hex: "#C9AFA0" },
  { id: "brown", label: "marrom", hex: "#795C54" },
  { id: "sage", label: "sálvia", hex: "#75816A" },
  { id: "wine", label: "vinho", hex: "#843F4C" },
  { id: "ink", label: "tinta", hex: "#4A362F" },
  { id: "yellow", label: "amarelo", hex: "#E3B95F" },
  { id: "white", label: "branco", hex: "#FFFDF7" },
  { id: "pink", label: "rosada", hex: "#D3BBAD" },
  { id: "mist", label: "névoa", hex: "#B9C0AE" },
  { id: "night", label: "noite", hex: "#0A0F33" },
] as const;

/** Fontes do Alento para o texto (além dos papéis title/body/note do tema). */
export const CARD_FONTS = ["Lora", "Caveat", "Inter"] as const;
export type CardFont = (typeof CARD_FONTS)[number];
export const CARD_FONT_FAMILY: Record<CardFont, string> = {
  Lora: '"Lora", Georgia, serif',
  Caveat: '"Caveat", "Segoe Print", cursive',
  Inter: '"Inter", system-ui, sans-serif',
};

/** title = fonte do tema para títulos; body = fonte de leitura; note = anotação. */
export const TEXT_ROLES = ["title", "body", "note"] as const;
export type TextRole = (typeof TEXT_ROLES)[number];

export const TEXT_ALIGNS = ["left", "center", "right"] as const;
export type TextAlign = (typeof TEXT_ALIGNS)[number];

export const TEXT_SIZE_MIN = 10;
export const TEXT_SIZE_MAX = 72;
export const ELEMENT_MIN_WIDTH = 24;
export const ELEMENT_MAX_WIDTH = 400;

interface ElementBase {
  id: string;
  /** Canto superior esquerdo, em unidades da folha. */
  x: number;
  y: number;
  /** Largura. A altura do texto é automática; a do ícone é igual à largura; a da foto segue a proporção. */
  w: number;
  /** Graus, de -180 a 180. */
  rotation: number;
}

export interface TextElement extends ElementBase {
  type: "text";
  text: string;
  role: TextRole;
  align: TextAlign;
  /** Tamanho da fonte em unidades da folha. */
  size: number;
  color: CardColor;
  /** Cor livre (hex). Quando existe, vale no lugar de `color`. */
  customColor?: string;
  /** Fonte do Alento. Quando existe, vale no lugar da fonte do papel (`role`). */
  font?: CardFont;
}

export interface IconElement extends ElementBase {
  type: "icon";
  icon: CardIcon;
}

/** Foto da biblioteca pessoal do criador. A altura vem da proporção (altura ÷ largura). */
export interface ImageElement extends ElementBase {
  type: "image";
  /** id do arquivo (MediaFile) */
  mediaId: string;
  ratio: number;
}

export const IMAGE_RATIO_MIN = 0.1;
export const IMAGE_RATIO_MAX = 10;

/** Formas geométricas do painel Formas. */
export const CARD_SHAPES = ["square", "triangle", "star", "diamond", "hexagon", "rectangle", "circle", "arrow"] as const;
export type CardShape = (typeof CARD_SHAPES)[number];

export const CARD_SHAPE_LABELS: Record<CardShape, string> = {
  square: "Quadrado",
  triangle: "Triângulo",
  star: "Estrela",
  diamond: "Losango",
  hexagon: "Hexágono",
  rectangle: "Retângulo",
  circle: "Círculo",
  arrow: "Seta",
};

/** Altura ÷ largura de cada forma. */
export const CARD_SHAPE_RATIO: Record<CardShape, number> = {
  square: 1, triangle: 0.9, star: 0.95, diamond: 1, hexagon: 0.87, rectangle: 0.6, circle: 1, arrow: 0.5,
};

/** Preenchimento de cada forma quando `fill` não foi escolhido (como nos mockups). */
export const CARD_SHAPE_FILL: Record<CardShape, string> = {
  square: "#C9AFA0", triangle: "#B9C0AE", star: "#E3B95F", diamond: "#D3BBAD",
  hexagon: "#B9C0AE", rectangle: "#C9AFA0", circle: "#843F4C", arrow: "none",
};

export interface ShapeElement extends ElementBase {
  type: "shape";
  shape: CardShape;
  /** Preenchimento livre (hex). Sem ele, vale CARD_SHAPE_FILL. A seta não tem preenchimento: só o traço. */
  fill?: string;
}

export type CardElement = TextElement | IconElement | ImageElement | ShapeElement;

/* ---------------------------------------------------------------- *
 * Mini-games
 * ---------------------------------------------------------------- */

/** Jogos que o player já sabe rodar. */
export const CARD_MINIGAMES = [
  "maze", "puzzle", "garden", "lock", "memory", "hangman",
  "match-pairs", "spot-differences", "tangram", "silhouette", "whack-a-mole",
] as const;
export type CardMinigame = (typeof CARD_MINIGAMES)[number];

export interface MinigameCatalogEntry {
  id: string;
  label: string;
  description: string;
  icon: CardIcon;
  /** false = aparece como "em breve". */
  available: boolean;
}

/** Lista exibida na tela Mini-games e no menu "Adicionar página ou mini-game". */
export const MINIGAME_CATALOG: readonly MinigameCatalogEntry[] = [
  { id: "maze", label: "Labirinto", description: "Achar o caminho até a porta.", icon: "gate", available: true },
  { id: "memory", label: "Jogo da memória", description: "Virar as cartas e achar os pares.", icon: "star", available: true },
  { id: "hangman", label: "Forca", description: "Descobrir a palavra secreta.", icon: "book", available: true },
  { id: "puzzle", label: "Quebra-cabeça", description: "Trocar as peças até formar o desenho.", icon: "flower", available: true },
  { id: "garden", label: "Jardim", description: "Regar os vasinhos até florirem.", icon: "leaf", available: true },
  { id: "lock", label: "Fechadura", description: "Girar os discos e abrir o cadeado.", icon: "key", available: true },
  { id: "match-pairs", label: "Ligue os pares", description: "Ligar cada item ao seu par.", icon: "envelope", available: true },
  { id: "spot-differences", label: "Ache os erros", description: "Encontrar o que mudou entre duas imagens.", icon: "sun", available: true },
  { id: "tangram", label: "Tangram", description: "Encaixar as peças na silhueta.", icon: "house", available: true },
  { id: "silhouette", label: "Acerte a silhueta", description: "Descobrir quem é a sombra.", icon: "moon", available: true },
  { id: "whack-a-mole", label: "Acerte a toupeira", description: "Tocar nas toupeiras antes que sumam.", icon: "grass", available: true },
];

export function isPlayableMinigame(id: string): id is CardMinigame {
  return (CARD_MINIGAMES as readonly string[]).includes(id);
}

export interface MazeConfig {
  title: string;
  instruction: string;
  cols: number;
  rows: number;
}

export interface PuzzleConfig {
  title: string;
  instruction: string;
  /** Desenho que será cortado em peças. */
  icon: CardIcon;
  cols: number;
  rows: number;
}

export interface GardenConfig {
  title: string;
  instruction: string;
  cols: number;
  rows: number;
  /** Segundos de rega para a planta avançar um estágio. */
  secondsPerStage: number;
}

export interface LockConfig {
  title: string;
  instruction: string;
  clues: string[];
  /** Cada dígito de 0 a 9. A quantidade de discos acompanha o tamanho. */
  code: number[];
}

export interface MemoryConfig {
  title: string;
  instruction: string;
  /** Cada ícone vira um par de cartas. */
  icons: CardIcon[];
}

export interface HangmanConfig {
  title: string;
  instruction: string;
  /** Só letras A-Z e espaços (sem acento). */
  word: string;
  hint: string;
  maxErrors: number;
}

export interface MatchPair {
  icon: CardIcon;
  /** Texto que combina com o desenho (ex.: "Nosso primeiro encontro"). */
  text: string;
}

export interface MatchPairsConfig {
  title: string;
  instruction: string;
  pairs: MatchPair[];
}

export interface SpotDifferencesConfig {
  title: string;
  instruction: string;
  cols: number;
  rows: number;
  /** Quantos desenhos mudam de uma cena para a outra. */
  differences: number;
  /** Muda o sorteio da cena (botão "Novo sorteio" no editor). */
  variant: number;
}

/** Silhuetas do tangram (o desenho de cada uma fica em tangram.ts). */
export const TANGRAM_SHAPES = ["house", "heart", "tree", "boat"] as const;
export type TangramShape = (typeof TANGRAM_SHAPES)[number];
export const TANGRAM_SHAPE_LABELS: Record<TangramShape, string> = { house: "Casa", heart: "Coração", tree: "Árvore", boat: "Barco" };

export interface TangramConfig {
  title: string;
  instruction: string;
  shape: TangramShape;
}

export interface SilhouetteConfig {
  title: string;
  instruction: string;
  /** Uma rodada por desenho: a sombra aparece e a pessoa escolhe quem é. */
  icons: CardIcon[];
}

export interface WhackConfig {
  title: string;
  instruction: string;
  /** Quem aparece nos buraquinhos. */
  icon: CardIcon;
  /** Acertos necessários para vencer. */
  hits: number;
  /** Quanto tempo cada um fica visível, em milissegundos. */
  speedMs: number;
}

export interface MinigameConfigMap {
  maze: MazeConfig;
  puzzle: PuzzleConfig;
  garden: GardenConfig;
  lock: LockConfig;
  memory: MemoryConfig;
  hangman: HangmanConfig;
  "match-pairs": MatchPairsConfig;
  "spot-differences": SpotDifferencesConfig;
  tangram: TangramConfig;
  silhouette: SilhouetteConfig;
  "whack-a-mole": WhackConfig;
}

export const MINIGAME_LIMITS = {
  maze: { cols: [3, 10], rows: [3, 12] },
  puzzle: { cols: [2, 4], rows: [2, 4] },
  garden: { cols: [1, 3], rows: [1, 3], secondsPerStage: [0.4, 4] },
  lock: { digits: [2, 5], clues: 5 },
  memory: { pairs: [2, 8] },
  hangman: { letters: [3, 16], maxErrors: [3, 10] },
  matchPairs: { pairs: [2, 5] },
  spot: { cols: [3, 4], rows: [3, 5], differences: [2, 5], variant: [0, 999] },
  silhouette: { rounds: [2, 6] },
  whack: { hits: [3, 15], speedMs: [500, 1500] },
  text: { title: 60, instruction: 160, clue: 120, hint: 80, pairLabel: 24 },
} as const;

/* ---------------------------------------------------------------- *
 * Páginas e documento
 * ---------------------------------------------------------------- */

/** Página montada no canvas: elementos em ordem de empilhamento (o último fica por cima). */
export interface ContentPage {
  id: string;
  kind: "content";
  elements: CardElement[];
}

export type MinigamePage = {
  [G in CardMinigame]: { id: string; kind: "minigame"; game: G; config: MinigameConfigMap[G] };
}[CardMinigame];

export type CardPage = ContentPage | MinigamePage;

/**
 * Tela de entrada (as portas).
 * doorMode "same": toda porta começa na página 1 (a escolhida fica registrada).
 * doorMode "own": a porta N começa na página N e segue em ordem, voltando ao início
 * até passar por todas, como no diário original.
 */
export interface CardCover {
  enabled: boolean;
  title: string;
  subtitle: string;
  doorMode: "same" | "own";
}

/** Final: o céu de estrelas com o título, ou simplesmente terminar na última página. */
export interface CardEnding {
  type: "sky" | "none";
  title: string;
}

export interface CardDocument {
  schemaVersion: typeof CARD_SCHEMA_VERSION;
  format: CardFormat;
  theme: ThemeKey;
  title: string;
  cover: CardCover;
  ending: CardEnding;
  pages: CardPage[];
  /** Dados opcionais de estudo associados a templates de quiz/flashcards. */
  study?: import("./study").StudyContent;
}

/** Forma do `Experience.content` guardado no banco. */
export type CardContent = CardDocument;
