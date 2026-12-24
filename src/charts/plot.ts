import { byId, formatNumber } from '../dom';

export type Point = [q: number, p: number];

/** style.css에 정의된 선 종류. d: 수요, s: 공급, mr: 한계수입·규제가격, old: 이동 전 */
export type LineClass = 'd' | 's' | 'mr' | 'guide' | 'd old' | 's old';

export const COLORS = {
  blue: '#90bbef',
  green: '#a6d6b7',
  orange: '#efb181',
  purple: '#c7b5e7',
} as const;

export interface PlotOptions {
  xMax?: number;
  yMax?: number;
  xLabel?: string;
  yLabel?: string;
}

const LEFT = 48;
const TOP = 35;
const WIDTH = 352;
const HEIGHT = 220;
const BOTTOM = TOP + HEIGHT;
const RIGHT = LEFT + WIDTH;

/** 경제 좌표(수량, 가격)로 그린 도형을 모아 render()에서 SVG에 한 번에 넣는다. */
export class Plot {
  private readonly parts: string[] = [];
  private readonly xMax: number;
  private readonly yMax: number;
  private readonly clip: string;

  constructor(
    private readonly id: string,
    { xMax = 100, yMax = 110, xLabel = '수량 Q', yLabel = '가격 P' }: PlotOptions = {},
  ) {
    this.xMax = xMax;
    this.yMax = yMax;
    this.clip = `clip-path="url(#clip-${id})"`;
    this.parts.push(
      `<defs><clipPath id="clip-${id}"><rect x="${LEFT}" y="${TOP}" width="${WIDTH}" height="${HEIGHT}"/></clipPath></defs>`,
      `<path class="ax" fill="none" d="M${LEFT} ${TOP}V${BOTTOM}H${RIGHT}"/>`,
      `<text x="48" y="20" text-anchor="middle">${yLabel}</text>`,
      `<text x="400" y="288" text-anchor="end">${xLabel}</text>`,
      `<text x="39" y="270">0</text>`,
    );
  }

  private x(q: number): number {
    return LEFT + (q / this.xMax) * WIDTH;
  }

  private y(p: number): number {
    return BOTTOM - (p / this.yMax) * HEIGHT;
  }

  label(q: number, p: number, text: string, dx = 5, dy = -6): void {
    this.parts.push(`<text x="${this.x(q) + dx}" y="${this.y(p) + dy}">${text}</text>`);
  }

  line([q1, p1]: Point, [q2, p2]: Point, cls: LineClass = 'd'): void {
    this.parts.push(
      `<line class="${cls}" x1="${this.x(q1)}" y1="${this.y(p1)}" x2="${this.x(q2)}" y2="${this.y(p2)}" ${this.clip}/>`,
    );
  }

  area(points: Point[], color: string, opacity = 0.7): void {
    const coords = points.map(([q, p]) => `${this.x(q)},${this.y(p)}`).join(' ');
    this.parts.push(
      `<polygon points="${coords}" fill="${color}" opacity="${opacity}" ${this.clip}/>`,
    );
  }

  /** 점과 두 축까지의 안내선을 그린다. */
  point(q: number, p: number, text = '', dx = 6, dy = -8): void {
    this.line([q, 0], [q, p], 'guide');
    this.line([0, p], [q, p], 'guide');
    this.parts.push(`<circle class="dot" cx="${this.x(q)}" cy="${this.y(p)}" r="4.5"/>`);
    if (text) this.label(q, p, text, dx, dy);
  }

  ticks(quantities: number[], prices: number[]): void {
    for (const q of quantities) this.label(q, 0, formatNumber(q), -8, 16);
    for (const p of prices) this.label(0, p, formatNumber(p), -33, 4);
  }

  render(): void {
    byId<SVGSVGElement>(this.id).innerHTML = this.parts.join('');
  }
}
