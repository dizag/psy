/** Новият ред след натискане на id. Повторно натискане го маха, а когато остане
 *  само една неподредена възможност, тя заема последното място. */
export function placeInOrder(order, id, all) {
  if (order.includes(id)) return order.filter(x => x !== id);
  const next = [...order, id];
  const rest = all.filter(x => !next.includes(x));
  return rest.length === 1 ? [...next, ...rest] : next;
}
