import { byId, direction, formatNumber, onInput, readSlider, renderResults } from '../dom';
import { drawEquilibrium } from './equilibrium';
import { COLORS, Plot } from './plot';

const shiftText = (n: number): string => (n > 0 ? '증가' : n < 0 ? '감소' : '없음');

function updateEquilibrium(): void {
  const demand = readSlider('ds');
  const supply = readSlider('ss');
  const { quantity, price } = drawEquilibrium('equil', demand, supply);
  const priceChange = direction(price - 50);
  const quantityChange = direction(quantity - 30);
  renderResults('eqres', [
    ['기존 → 새 가격', `50 → ${formatNumber(price)} (${priceChange})`],
    ['기존 → 새 거래량', `30 → ${formatNumber(quantity)} (${quantityChange})`],
  ]);
  byId('eqex').textContent =
    `수요 이동 ${shiftText(demand)}, 공급 이동 ${shiftText(supply)}. ` +
    `이 이동 폭에서 가격은 ${priceChange}, 수량은 ${quantityChange}.`;
}

function elasticityText(e: number): string {
  if (e === 0) return '완전비탄력적';
  if (e === 1) return '단위탄력적';
  return e > 1 ? '탄력적' : '비탄력적';
}

function updateElasticity(): void {
  const priceChange = readSlider('pc');
  const quantityChange = readSlider('qc');
  const elasticity = quantityChange / priceChange;
  renderResults('elres', [
    ['절댓값 Eᴅ', formatNumber(elasticity)],
    ['분류', elasticityText(elasticity)],
  ]);
}

function taxBurdenText(tax: number, demandSlope: number, supplySlope: number): string {
  if (tax === 0) return '세금이 없으므로 세부담과 사중손실은 0이다.';
  if (demandSlope > supplySlope)
    return '초기 균형에서 수요가 상대적으로 비탄력적이므로 소비자가 더 부담한다.';
  if (demandSlope < supplySlope)
    return '초기 균형에서 공급이 상대적으로 비탄력적이므로 생산자가 더 부담한다.';
  return '양측의 초기 탄력성 절댓값이 같아 세부담이 동일하다.';
}

/** 세금 전 균형 (40, 50)에서 단위당 세금이 만드는 쐐기를 그린다. */
function updateTax(): void {
  const tax = readSlider('tax');
  const demandSlope = readSlider('db');
  const supplySlope = readSlider('sb');
  const quantity = 40 - tax / (demandSlope + supplySlope);
  const buyerPrice = 50 + demandSlope * (40 - quantity);
  const sellerPrice = 50 - supplySlope * (40 - quantity);

  const plot = new Plot('taxplot', { xMax: 90, yMax: 125 });
  plot.area(
    [
      [0, sellerPrice],
      [quantity, sellerPrice],
      [quantity, buyerPrice],
      [0, buyerPrice],
    ],
    COLORS.purple,
  );
  plot.area(
    [
      [quantity, buyerPrice],
      [40, 50],
      [quantity, sellerPrice],
    ],
    COLORS.orange,
  );
  plot.line([0, 50 + 40 * demandSlope], [90, 50 - 50 * demandSlope]);
  plot.line([0, 50 - 40 * supplySlope], [90, 50 + 50 * supplySlope], 's');
  if (tax) {
    plot.line([0, 50 - 40 * supplySlope + tax], [90, 50 + 50 * supplySlope + tax], 's old');
  }
  plot.point(40, 50, 'E₀', 5, 13);
  if (tax) {
    plot.point(quantity, buyerPrice, '구매가', 6, -8);
    plot.point(quantity, sellerPrice, '수취가', 6, 15);
  }
  plot.label(76, 50 - 36 * demandSlope, 'D', 0, -8);
  plot.label(75, 50 + 35 * supplySlope, 'S', 0, -8);
  plot.render();

  renderResults('taxres', [
    ['구매가', formatNumber(buyerPrice)],
    ['판매자 수취가', formatNumber(sellerPrice)],
    ['거래량', formatNumber(quantity)],
    ['정부 세수', formatNumber(tax * quantity)],
    ['사중손실', formatNumber((tax * (40 - quantity)) / 2)],
  ]);

  const buyerShare = demandSlope / (demandSlope + supplySlope);
  const sellerShare = 1 - buyerShare;
  byId('taxbar').innerHTML =
    `<span class="buyer" style="width:${buyerShare * 100}%">소비자 ${formatNumber(tax * buyerShare)}</span>` +
    `<span class="seller" style="width:${sellerShare * 100}%">생산자 ${formatNumber(tax * sellerShare)}</span>`;
  byId('taxex').textContent = taxBurdenText(tax, demandSlope, supplySlope);
}

export function initInteractiveCharts(): void {
  onInput(['ds', 'ss'], updateEquilibrium);
  for (const button of document.querySelectorAll<HTMLButtonElement>('[data-d]')) {
    button.addEventListener('click', () => {
      byId<HTMLInputElement>('ds').value = button.dataset.d ?? '0';
      byId<HTMLInputElement>('ss').value = button.dataset.s ?? '0';
      updateEquilibrium();
    });
  }
  onInput(['pc', 'qc'], updateElasticity);
  onInput(['tax', 'db', 'sb'], updateTax);

  updateEquilibrium();
  updateElasticity();
  updateTax();
}
