import { Plot } from './plot';

export interface Equilibrium {
  quantity: number;
  price: number;
}

/** 수요 P=80+이동-Q, 공급 P=20-이동+Q의 균형을 그리고 새 균형값을 돌려준다. */
export function drawEquilibrium(
  id: string,
  demandShift: number,
  supplyShift: number,
  macro = false,
): Equilibrium {
  const plot = new Plot(id, {
    yMax: 120,
    xLabel: macro ? '실질 GDP Y' : '수량 Q',
    yLabel: macro ? '물가수준' : '가격 P',
  });
  const demand = 80 + demandShift;
  const supply = 20 - supplyShift;
  const quantity = (demand - supply) / 2;
  const price = (demand + supply) / 2;

  if (demandShift) plot.line([0, 80], [100, -20], 'd old');
  if (supplyShift) plot.line([0, 20], [100, 120], 's old');
  plot.line([0, demand], [100, demand - 100]);
  plot.line([0, supply], [100, supply + 100], 's');
  plot.label(8, demand - 8, macro ? 'AD₁' : 'D₁', 0, -7);
  plot.label(77, supply + 77, macro ? 'SRAS' : 'S₁', 4, -6);
  plot.point(30, 50, 'E₀', -24, -8);
  if (demandShift || supplyShift) plot.point(quantity, price, 'E₁', 7, 16);
  plot.render();
  return { quantity, price };
}
