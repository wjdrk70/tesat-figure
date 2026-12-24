import { formatNumber } from '../dom';
import { drawEquilibrium } from './equilibrium';
import { COLORS, Plot } from './plot';

function drawDemandMove(id: string, shift: number): void {
  const plot = new Plot(id);
  if (shift) plot.line([0, 80], [80, 0], 'd old');
  plot.line([0, 80 + shift], [80 + shift, 0]);
  plot.label(9, 71 + shift, 'D');
  if (shift) {
    plot.point(30, 50, 'A', -18, -9);
    plot.point(30 + shift, 50, 'B', 6, -9);
  } else {
    plot.point(45, 35, 'A');
    plot.point(25, 55, 'B');
  }
  plot.render();
}

function drawSupplyMove(id: string, shift: number): void {
  const plot = new Plot(id);
  if (shift) plot.line([0, 20], [90, 110], 's old');
  plot.line([0, 20 - shift], [100, 120 - shift], 's');
  plot.label(72, 92 - shift, 'S', 5, -6);
  if (shift) {
    plot.point(30, 50, 'A');
    plot.point(30 + shift, 50, 'B', -20, -9);
  } else {
    plot.point(20, 40, 'A');
    plot.point(45, 65, 'B');
  }
  plot.render();
}

/** 기준점 (40, 50)을 지나는 기울기 slope의 곡선 */
function drawElasticity(id: string, slope: number, isSupply = false): void {
  const plot = new Plot(id);
  plot.line([0, 50 - slope * 40], [100, 50 + slope * 60], isSupply ? 's' : 'd');
  plot.point(40, 50, '기준점', 5, 16);
  plot.render();
}

function drawPerfectElasticity(id: string, vertical: boolean): void {
  const plot = new Plot(id);
  if (vertical) plot.line([40, 0], [40, 110]);
  else plot.line([0, 50], [100, 50]);
  plot.point(40, 50);
  plot.render();
}

function drawTotalRevenue(id: string, slope: number): void {
  const plot = new Plot(id);
  const q0 = 40;
  const p0 = 50;
  const p1 = 60;
  const q1 = q0 + (p1 - p0) / slope;
  plot.area(
    [
      [0, 0],
      [q0, 0],
      [q0, p0],
      [0, p0],
    ],
    COLORS.blue,
    0.55,
  );
  plot.area(
    [
      [0, 0],
      [q1, 0],
      [q1, p1],
      [0, p1],
    ],
    COLORS.green,
    0.55,
  );
  plot.line([0, p0 - slope * q0], [100, p0 + slope * (100 - q0)]);
  plot.point(q0, p0, 'A');
  plot.point(q1, p1, 'B');
  plot.label(2, 101, `TR 전 ${formatNumber(q0 * p0)} → 후 ${formatNumber(q1 * p1)}`, 0, 0);
  plot.render();
}

function drawSurplus(): void {
  const plot = new Plot('surplus');
  plot.area(
    [
      [0, 80],
      [30, 50],
      [0, 50],
    ],
    COLORS.blue,
  );
  plot.area(
    [
      [0, 20],
      [30, 50],
      [0, 50],
    ],
    COLORS.green,
  );
  plot.line([0, 80], [80, 0]);
  plot.line([0, 20], [90, 110], 's');
  plot.point(30, 50, 'E');
  plot.label(8, 64, 'CS');
  plot.label(8, 38, 'PS');
  plot.label(63, 17, 'D');
  plot.label(70, 90, 'S');
  plot.ticks([30], [50]);
  plot.render();
}

function drawCompetition(): void {
  const plot = new Plot('competition');
  plot.line([0, 50], [100, 50]);
  plot.line([0, 20], [90, 110], 's');
  plot.point(30, 50, 'P=MR=MC');
  plot.label(82, 50, 'P=MR', -10, -8);
  plot.label(72, 92, 'MC');
  plot.ticks([30], [50]);
  plot.render();
}

/** 수요 P=80-Q, MR=80-2Q, MC=20+Q */
function drawMonopoly(id: string, showWelfareLoss: boolean): void {
  const plot = new Plot(id);
  const monopolyQ = 60 / 3;
  const competitiveQ = 60 / 2;
  const monopolyP = 80 - monopolyQ;
  const competitiveP = 80 - competitiveQ;
  const marginalCost = 20 + monopolyQ;

  if (showWelfareLoss) {
    plot.area(
      [
        [monopolyQ, monopolyP],
        [competitiveQ, competitiveP],
        [monopolyQ, marginalCost],
      ],
      COLORS.orange,
      0.9,
    );
  }
  plot.line([0, 80], [80, 0]);
  plot.line([0, 80], [40, 0], 'mr');
  plot.line([0, 20], [90, 110], 's');
  plot.point(monopolyQ, marginalCost, 'MR=MC', -17, 17);
  plot.point(monopolyQ, monopolyP, '독점', 6, -8);
  if (showWelfareLoss) plot.point(competitiveQ, competitiveP, '경쟁', 8, 12);
  plot.label(66, 14, 'D');
  plot.label(32, 16, 'MR', -15, 16);
  plot.label(73, 93, 'MC');
  plot.ticks(showWelfareLoss ? [monopolyQ, competitiveQ] : [monopolyQ], [monopolyP]);
  plot.render();
}

function drawPriceControl(id: string, price: number, isCeiling: boolean): void {
  const plot = new Plot(id);
  const demanded = 80 - price;
  const supplied = price - 20;
  const traded = Math.min(demanded, supplied);
  plot.area(
    [
      [traded, 80 - traded],
      [30, 50],
      [traded, 20 + traded],
    ],
    COLORS.orange,
    0.85,
  );
  plot.line([0, 80], [80, 0]);
  plot.line([0, 20], [90, 110], 's');
  plot.line([0, price], [100, price], 'mr');
  plot.point(30, 50, 'E', 14, 5);
  plot.point(supplied, price);
  plot.point(demanded, price);
  plot.label(84, price, isCeiling ? '상한' : '하한', 0, -7);
  plot.label(22, price, isCeiling ? '부족 30' : '잉여 30', 0, isCeiling ? 20 : -9);
  plot.label(66, 14, 'D');
  plot.label(73, 93, 'S');
  plot.ticks([15, 30, 45], [price, 50]);
  plot.render();
}

function drawCrowdingOut(): void {
  const funds = new Plot('crowd', { yMax: 120, xLabel: '대부자금', yLabel: '이자율' });
  funds.line([0, 80], [80, 0], 'd old');
  funds.line([0, 102], [100, 2]);
  funds.line([0, 20], [100, 120], 's');
  funds.point(30, 50, 'E₀', -25, -8);
  funds.point(41, 61, 'E₁');
  funds.label(62, 40, '자금 수요 ↑');
  funds.label(72, 92, '자금 공급');
  funds.render();

  const investment = new Plot('invest', { xLabel: '민간투자 I', yLabel: '이자율' });
  investment.line([0, 80], [80, 0]);
  investment.point(48, 32, 'I₀');
  investment.point(28, 52, 'I₁', -22, -8);
  investment.label(60, 20, '투자 수요');
  investment.render();
}

export function drawStaticCharts(): void {
  drawEquilibrium('dUp', 20, 0);
  drawEquilibrium('dDown', -20, 0);
  drawEquilibrium('sUp', 0, 20);
  drawEquilibrium('sDown', 0, -20);
  drawEquilibrium('adUp', 22, 0, true);
  drawEquilibrium('adDown', -22, 0, true);

  drawDemandMove('alongD', 0);
  drawDemandMove('shiftD', 22);
  drawSupplyMove('alongS', 0);
  drawSupplyMove('shiftS', -20);

  drawElasticity('elasticD', -0.45);
  drawElasticity('inelasticD', -2);
  drawElasticity('elasticS', 0.45, true);
  drawElasticity('inelasticS', 2, true);
  drawPerfectElasticity('perfectI', true);
  drawPerfectElasticity('perfectE', false);
  drawTotalRevenue('trElastic', -0.45);
  drawTotalRevenue('trInelastic', -2);

  drawSurplus();
  drawCompetition();
  drawMonopoly('monopoly', false);
  drawMonopoly('monowelfare', true);
  drawPriceControl('ceiling', 35, true);
  drawPriceControl('floor', 65, false);
  drawCrowdingOut();
}
