/**
 * A fixed shuffle of 0 to n-1: the same cards in the same mixed order every visit.
 * It reaches every card as long as n is not a multiple of 5.
 */
export const mixedOrder = (n: number) => Array.from({ length: n }, (_, i) => (i * 5 + 3) % n)
