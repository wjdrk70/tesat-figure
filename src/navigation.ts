import { byId } from './dom';

/** 단원 제목이 이 높이(px)를 지나면 현재 단원으로 본다. */
const ACTIVE_OFFSET = 130;

export function initNavigation(): void {
  const search = byId<HTMLInputElement>('search');
  const empty = byId('empty');
  const sidebar = document.querySelector<HTMLElement>('.sidebar')!;
  const chapters = [...document.querySelectorAll<HTMLElement>('.chapter')];
  const links = [...sidebar.querySelectorAll<HTMLAnchorElement>('a')];
  const groups = [...document.querySelectorAll<HTMLElement>('.navgroup')];
  const linkFor = (chapter: HTMLElement) =>
    links.find((link) => link.getAttribute('href') === `#${chapter.id}`);

  let activeLink: HTMLAnchorElement | null | undefined = null;
  let scheduled = false;

  function filterChapters(): void {
    const query = search.value.trim().toLowerCase();
    let count = 0;
    for (const chapter of chapters) {
      const match = (chapter.textContent ?? '').toLowerCase().includes(query);
      chapter.classList.toggle('hidden', !match);
      linkFor(chapter)?.classList.toggle('hidden', !match);
      if (match) count++;
    }
    empty.style.display = count ? 'none' : 'block';
  }

  function findCurrentChapter(): HTMLElement | undefined {
    const visible = chapters.filter((chapter) => !chapter.classList.contains('hidden'));
    const atBottom =
      window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
    if (atBottom) return visible.at(-1);

    let current = visible[0];
    for (const chapter of visible) {
      if (chapter.getBoundingClientRect().top > ACTIVE_OFFSET) break;
      current = chapter;
    }
    return current;
  }

  /** 모바일의 가로 메뉴와 데스크톱의 세로 메뉴에서 현재 항목이 보이게 한다. */
  function revealLink(link: HTMLAnchorElement): void {
    const group = link.parentElement!;
    if (group.scrollWidth > group.clientWidth) {
      group.scrollLeft =
        link.offsetLeft - group.offsetLeft - group.clientWidth / 2 + link.offsetWidth / 2;
    }
    if (sidebar.scrollHeight > sidebar.clientHeight) {
      const linkRect = link.getBoundingClientRect();
      const sidebarRect = sidebar.getBoundingClientRect();
      if (linkRect.top < sidebarRect.top + 40 || linkRect.bottom > sidebarRect.bottom - 20) {
        sidebar.scrollTop += linkRect.top - sidebarRect.top - sidebarRect.height / 2;
      }
    }
  }

  function updateActive(): void {
    scheduled = false;
    const chapter = findCurrentChapter();
    const next = chapter && linkFor(chapter);
    if (next === activeLink) return;
    activeLink = next;

    for (const link of links) {
      const active = link === next;
      link.classList.toggle('active', active);
      if (active) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    }
    for (const group of groups) group.classList.toggle('current', !!next && group.contains(next));
    if (next) revealLink(next);
  }

  search.addEventListener('input', () => {
    filterChapters();
    activeLink = null; // 메뉴 항목이 바뀌었으므로 위치를 다시 맞춘다.
    updateActive();
  });
  window.addEventListener(
    'scroll',
    () => {
      if (scheduled) return;
      scheduled = true;
      requestAnimationFrame(updateActive);
    },
    { passive: true },
  );
  window.addEventListener('resize', updateActive);
  updateActive();
}
