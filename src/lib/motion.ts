// One motion language for the whole site: same curve, same timing, same distance.
export const EASE = [0.22, 1, 0.36, 1] as const;
export const DURATION = 0.7;
export const RISE_Y = 20;
// Hover on cards: a small lift with a soft brand shadow
// (own quick transition, so a card's entrance delay never slows its hover)
export const CARD_HOVER = {
  y: -6,
  boxShadow: '0 24px 48px -16px rgba(21, 94, 120, 0.28)',
  transition: { duration: 0.3, delay: 0, ease: EASE },
};
