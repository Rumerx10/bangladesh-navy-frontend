/** A saved biography's change of position. */
export interface PositionMove {
  id: string;
  /** Its position on the server now. */
  from: number;
  to: number;
}

/**
 * The position updates in an order the API accepts. It keeps positions
 * unique, so a biography moves only once its new position is free. When the
 * moves left all wait on each other (a swap, or a ring of them), one steps
 * aside to an unused position first, which frees the place another waits
 * for, and moves to its own last.
 *
 * `spare` is a position nothing uses, past every current and new one.
 */
export const orderPositionMoves = (moves: PositionMove[], spare: number) => {
  const steps: { id: string; position: number }[] = [];
  // Where each moving biography stands right now
  const at = new Map(moves.map(({ id, from }) => [id, from]));
  const isTaken = (position: number) => [...at.values()].includes(position);
  let waiting = moves;
  let nextSpare = spare;

  while (waiting.length > 0) {
    const ready = waiting.find(({ to }) => !isTaken(to));
    if (ready) {
      steps.push({ id: ready.id, position: ready.to });
      at.set(ready.id, ready.to);
      waiting = waiting.filter((move) => move !== ready);
      continue;
    }
    const aside = waiting.find(({ id }) =>
      waiting.some(({ to }) => to === at.get(id))
    );
    // Only a clash the form should have caught: send the rest as they are
    // and let the API say which
    if (!aside) {
      steps.push(...waiting.map(({ id, to }) => ({ id, position: to })));
      break;
    }
    steps.push({ id: aside.id, position: nextSpare });
    at.set(aside.id, nextSpare);
    nextSpare += 1;
  }
  return steps;
};
