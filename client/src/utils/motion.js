// Small delay so items in a list appear one after another (capped so long lists don't wait)
export function stagger(index, step = 45) {
  return { animationDelay: `${Math.min(index, 8) * step}ms` };
}
