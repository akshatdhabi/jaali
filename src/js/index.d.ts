export type Mode = 'dark' | 'light';
export type Pattern = 'trellis' | 'windows' | 'lehariya' | 'bandhani' | 'stepwell' | 'none';
export type Strength = 'quiet' | 'medium' | 'strong';
export type TileState = '' | 'pop' | 'run';
export type Tokens = Record<
  'ground' | 'tile' | 'raised' | 'line' | 'ink' | 'muted' | 'quiet' | 'accent' | 'accentInk' | 'pop' | 'popInk' | 'run' | 'runInk',
  string
>;
export interface Look { theme: string; mode: Mode; pattern: Pattern; strength: Strength }

export const $: (selector: string, root?: ParentNode) => Element | null;
export const $$: (selector: string, root?: ParentNode) => Element[];
export const EASE: string;
export function clamp(value: number, min?: number, max?: number): number;
export function mix(from: string, to: string, amount: number): string;
export function reduced(): boolean;
export function slide(elements: Element[], direction?: 1 | -1): void;

export const PATTERNS: Pattern[];
export const STRENGTHS: Strength[];
export const THEMES: Record<string, { label: string; dark: Tokens; light: Tokens }>;
export function look(): Look;
export function setLook(changes: Partial<Omit<Look, 'mode'> & { mode: Mode | 'auto' }>, options?: { persist?: boolean }): void;
export function toggleMode(): void;
export function initLook(): void;
export function onLook(fn: (look: Look) => void): () => void;

export interface PatternColours { line: string; a: string; b: string; c: string; on: string }
export interface Light { x: number; y: number; opacity: number }
export interface Backdrop { follow(fn: (() => Light | null) | null): void; stop(): void }
export function patternTile(name: Exclude<Pattern, 'none'>, colours: PatternColours, scale?: number): { image: string; width: number; height: number };
export function colours(): { ground: string; ink: string; a: string; b: string; c: string; on: string };
export function jaaliPattern(host: HTMLElement): Backdrop;
export function print(): () => void;

export function modeButton(button: HTMLButtonElement): () => void;
export function lookPanel(panel: HTMLElement): () => void;
export function touch(): () => void;
export function liveTile(el: HTMLElement): { set(html: string, state?: TileState): void; turn(html?: string, state?: TileState): void };
export function tapTiles(root?: ParentNode): void;
export function roll(el: HTMLElement, value: number): void;
export function pivot(el: HTMLElement, onPick?: (value: string, direction: 1 | -1) => void): { select(value: string): void };
export function sheet(dialog: HTMLDialogElement): { open(source: HTMLElement, content: { title: string; html?: string }): void; close(): void };
export function toast(message: string, options?: { ms?: number }): void;
export function flipWords(root?: ParentNode): () => void;
export function reveal(root?: ParentNode): () => void;

export interface Series { name: string; values: number[] }
export interface ChartOptions {
  kind?: 'line' | 'columns';
  title: string;
  description?: string;
  labels: string[];
  names?: string[];
  series: [Series, Series?];
  format?: (value: number) => string;
  limit?: { value: number; label: string } | null;
  mark?: (index: number) => 'pop' | 'quiet' | '';
  note?: (index: number) => string;
  height?: number;
  ticks?: number;
}
export function chart(el: HTMLElement, options: ChartOptions): { set(changes: Partial<ChartOptions>): void; stop(): void };

export function mount(root?: ParentNode): { pattern: Backdrop | null; stop(): void };
