export function byId<T extends Element = HTMLElement>(id: string): T {
  const el = document.getElementById(id);
  if (!el) throw new Error(`#${id} 요소를 찾을 수 없습니다.`);
  return el as unknown as T;
}

export const formatNumber = (n: number): string => Number(n.toFixed(2)).toLocaleString('ko-KR');

export const direction = (n: number): string => (n > 1e-8 ? '↑' : n < -1e-8 ? '↓' : '불변');

/** 슬라이더 값을 읽고 `<id>val` 출력칸에 표시한다. */
export function readSlider(id: string): number {
  const value = Number(byId<HTMLInputElement>(id).value);
  byId(`${id}val`).textContent = formatNumber(value);
  return value;
}

export function onInput(ids: string[], handler: () => void): void {
  for (const id of ids) byId(id).addEventListener('input', handler);
}

export function renderResults(id: string, entries: [label: string, value: string][]): void {
  byId(id).innerHTML = entries
    .map(([label, value]) => `<div>${label}<b>${value}</b></div>`)
    .join('');
}
