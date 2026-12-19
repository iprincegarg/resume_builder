/**
 * First-fit row packer: reorders chips using their actual rendered pixel widths
 * so shorter chips tuck right beside longer ones in the same row without wrapping mid-chip.
 */
export function packGroupChips(
  containerEl: HTMLElement | null,
  skills: string[],
  gapPx = 4,
): string[] {
  if (!containerEl || skills.length <= 1) return skills;
  const containerWidth = containerEl.clientWidth;
  if (containerWidth <= 0) return skills;

  const chipEls = Array.from(
    containerEl.querySelectorAll<HTMLElement>('[data-chip-idx]'),
  );
  if (chipEls.length !== skills.length) return skills;

  const measured = chipEls.map((el) => {
    const idx = parseInt(el.dataset.chipIdx || '0', 10);
    return { idx, skill: skills[idx], width: el.offsetWidth };
  });

  const rows: { used: number; items: typeof measured }[] = [];

  for (const item of measured) {
    let placed = false;
    for (const row of rows) {
      const needed = row.items.length === 0 ? item.width : item.width + gapPx;
      if (row.used + needed <= containerWidth + 1) {
        row.items.push(item);
        row.used += needed;
        placed = true;
        break;
      }
    }
    if (!placed) {
      rows.push({ used: item.width, items: [item] });
    }
  }

  return rows.flatMap((r) => r.items.map((i) => i.skill));
}
