import type { Dir, Look } from '../core/character';

/**
 * ASSET-KEY INTERFACE for characters (placeholder art).
 * Characters are drawn in code on a 24x32 pixel grid: feet on y = 0, everything grows upward.
 * Later, real art can replace this by drawing the same proportions (see `CharacterView`).
 */

/** Any surface that can paint solid rectangles: a Phaser Graphics, a 2D canvas, etc. */
export interface PixelPainter {
  rect(color: number, x: number, y: number, w: number, h: number, alpha?: number): void;
}

interface Tone {
  base: number;
  shade: number;
  light: number;
}

const SKIN: Tone[] = [
  { base: 0xf6d3b0, shade: 0xe0ac80, light: 0xffe7cf },
  { base: 0xe0ac80, shade: 0xc08a5e, light: 0xf2cba4 },
  { base: 0xb97c52, shade: 0x96603c, light: 0xd29a6f },
  { base: 0x7a4a2d, shade: 0x5e3720, light: 0x96603c },
];

const HAIR: Tone[] = [
  { base: 0x33241d, shade: 0x201410, light: 0x554034 },
  { base: 0x6b3f1f, shade: 0x4a2a12, light: 0x8f5a30 },
  { base: 0xd9a441, shade: 0xa87a26, light: 0xf0c86a },
  { base: 0xc2455d, shade: 0x8f2f42, light: 0xe06a80 },
  { base: 0x5bb8e8, shade: 0x3a86b0, light: 0x8fd4f6 },
];

const TOPS: Tone[] = [
  { base: 0xe8e4d8, shade: 0xc9c3b2, light: 0xfbf8ef },
  { base: 0x4a7ad6, shade: 0x3358a8, light: 0x6f9ce8 },
  { base: 0xd95b8a, shade: 0xb03d68, light: 0xf07aa3 },
  { base: 0x59b36a, shade: 0x3d8a4c, light: 0x7fd48f },
  { base: 0xf0b429, shade: 0xc08a10, light: 0xffd060 },
  { base: 0x7a56c8, shade: 0x5a3a9e, light: 0x9a7ae0 },
];

/** 0 = no hat, 1 = cap, 2 = straw hat, 3 = beanie. */
const HATS: (Tone | null)[] = [
  null,
  { base: 0xd94a4a, shade: 0xa83030, light: 0xf06a6a },
  { base: 0xe6d59b, shade: 0xc4b078, light: 0xf5e8bc },
  { base: 0x4a4a60, shade: 0x333346, light: 0x666680 },
];

const PANTS: Tone = { base: 0x3a4366, shade: 0x2b3150, light: 0x4c5784 };
const SHOE: Tone = { base: 0x2a2a38, shade: 0x1c1c28, light: 0x3e3e52 };

const OUTLINE = 0x241d2d;
const EYE = 0x2a2130;
const EYE_SHINE = 0xffffff;
const BLUSH = 0xe89090;
const MOUTH = 0x8a4a44;
const HAIR_TIE = 0x2a2230;

const wrap = (n: number, len: number) => ((n % len) + len) % len;

/**
 * Paints one character. `step` is 0 for idle, 1 and 2 for the two walking frames.
 * All coordinates are pixels relative to the feet at (0, 0).
 */
export function drawCharacter(p: PixelPainter, look: Look, dir: Dir, step = 0): void {
  const skin = SKIN[wrap(look.skin, SKIN.length)];
  const hair = HAIR[wrap(look.hairColor, HAIR.length)];
  const shirt = TOPS[wrap(look.top, TOPS.length)];
  const hat = HATS[wrap(look.hat, HATS.length)];
  const style = wrap(look.hair, 4);
  const side = dir === 'left' || dir === 'right';
  const up = dir === 'up';
  const flip = dir === 'left' ? -1 : 1;
  const R = (c: number, x: number, y: number, w: number, h: number, a = 1) =>
    p.rect(c, flip < 0 ? -(x + w) : x, y, w, h, a);

  const walkA = step === 1;
  const walkB = step === 2;

  /* ---------------------------------------------------------------- silhouette */
  R(OUTLINE, -5, -31, 10, 1);
  R(OUTLINE, -6, -30, 12, 1);
  R(OUTLINE, -7, -29, 14, 9); // head rows -29..-21
  R(OUTLINE, -6, -20, 12, 1); // jaw taper
  R(OUTLINE, -5, -19, 10, 1);
  R(OUTLINE, -4, -18, 8, 1); // chin
  if (style === 1) {
    // curly hair puffs out a little
    R(OUTLINE, -4, -32, 8, 1);
    R(OUTLINE, -8, -29, 16, 1);
    R(OUTLINE, -8, -28, 16, 8);
  }
  if (style === 2) {
    // long hair hangs down the back
    R(OUTLINE, -8, -28, 16, 12);
    R(OUTLINE, -7, -16, 14, 2);
  }
  if (style === 3) {
    // spiky crown + ponytail
    R(OUTLINE, -6, -32, 12, 1);
    if (side) R(OUTLINE, -11, -28, 4, 12);
    else R(OUTLINE, 7, -28, 4, 12);
  }

  /* ------------------------------------------------------------- body outline */
  R(OUTLINE, -6, -17, 12, 10); // torso
  R(OUTLINE, -8, -17, 4, 8); // left arm
  R(OUTLINE, 4, -17, 4, 8); // right arm

  /* ----------------------------------------------------------- hair behind body */
  if (style === 2) {
    R(hair.base, -7, -28, 14, 12); // rows -28..-17
    R(hair.base, -7, -16, 14, 2);
    R(hair.base, -6, -14, 12, 1);
    R(hair.shade, 4, -28, 3, 12);
    R(hair.shade, 4, -16, 3, 2);
    R(hair.light, -5, -27, 6, 1);
  }
  if (style === 3) {
    if (side) {
      // tail hangs behind the head
      R(hair.base, -10, -27, 2, 9);
      R(hair.base, -11, -18, 2, 2);
      R(hair.shade, -10, -27, 1, 9);
      R(HAIR_TIE, -10, -22, 2, 1);
      R(hair.light, -11, -26, 1, 3);
    } else {
      // tail out to the side with a soft curve
      R(hair.base, 8, -27, 2, 9);
      R(hair.base, 7, -18, 2, 2);
      R(hair.shade, 9, -27, 1, 9);
      R(HAIR_TIE, 8, -22, 2, 1);
      R(hair.light, 8, -26, 1, 3);
    }
  }

  /* --------------------------------------------------------------------- neck */
  R(skin.base, -2, -18, 4, 4);
  R(skin.shade, -2, -15, 4, 1);

  /* --------------------------------------------------------------------- legs */
  if (side) {
    const frontX = walkA ? 3 : walkB ? 0 : 2;
    const backX = walkA ? -4 : walkB ? -2 : -3;
    // back leg
    R(PANTS.shade, backX, -8, 3, 5);
    R(SHOE.shade, backX - 1, -4, 4, 4);
    // front leg
    R(PANTS.base, frontX, -8, 3, 5);
    R(SHOE.base, frontX - 1, -4, 5, 4);
    R(SHOE.light, frontX - 1, -4, 5, 1);
  } else {
    const liftL = walkA ? 1 : 0;
    const liftR = walkB ? 1 : 0;
    // left leg + shoe
    R(PANTS.base, -4, -8, 3, 5);
    R(SHOE.base, -5, -4 + liftL, 4, 4 - liftL);
    R(SHOE.light, -5, -4 + liftL, 4, 1);
    // right leg + shoe
    R(PANTS.base, 1, -8, 3, 5);
    R(SHOE.base, 1, -4 + liftR, 4, 4 - liftR);
    R(SHOE.light, 1, -4 + liftR, 4, 1);
  }

  /* -------------------------------------------------------------------- torso */
  R(shirt.base, -5, -16, 10, 8); // rows -16..-9
  R(shirt.light, -5, -16, 1, 8); // left highlight
  R(shirt.shade, 4, -16, 1, 8); // right shadow
  R(shirt.shade, -3, -16, 6, 1); // collar
  R(shirt.light, -3, -15, 6, 1); // collar trim
  R(skin.base, -1, -16, 2, 1); // throat opening
  R(PANTS.shade, -5, -9, 10, 1); // belt

  /* --------------------------------------------------------------------- arms */
  if (side) {
    const swing = walkA ? 1 : walkB ? -1 : 0;
    R(shirt.shade, -5, -16, 1, 4); // far arm hint
    R(shirt.base, 2 + swing, -16, 2, 4);
    R(shirt.shade, 2 + swing, -13, 2, 1);
    R(skin.base, 2 + swing, -12, 2, 2);
    R(skin.shade, 2 + swing, -10, 2, 1);
  } else {
    const swingL = walkA ? 1 : walkB ? -1 : 0;
    const swingR = walkB ? 1 : walkA ? -1 : 0;
    // left arm
    R(shirt.base, -7, -16 + swingL, 2, 4);
    R(shirt.shade, -7, -13 + swingL, 2, 1);
    R(skin.base, -7, -12 + swingL, 2, 2);
    // right arm
    R(shirt.base, 5, -16 + swingR, 2, 4);
    R(shirt.shade, 5, -13 + swingR, 2, 1);
    R(skin.base, 5, -12 + swingR, 2, 2);
  }

  /* ---------------------------------------------------------------- head + face */
  if (up) {
    // back of the head: rounded hair mass, soft shine, ears at the sides
    R(hair.base, -7, -30, 14, 10); // rows -30..-21
    R(hair.base, -6, -21, 12, 2); // rows -21..-20
    R(hair.base, -5, -19, 10, 1); // rounded bottom row
    R(hair.shade, 3, -30, 4, 10);
    R(hair.shade, 3, -21, 3, 2);
    R(hair.shade, 2, -19, 3, 1);
    R(hair.light, -5, -29, 6, 1);
    R(hair.light, -5, -27, 3, 1);
    R(hair.light, -6, -24, 2, 2);
    R(skin.base, -6, -22, 1, 3);
    R(skin.base, 5, -22, 1, 3);
    R(skin.shade, -6, -22, 1, 1);
    R(skin.shade, 5, -21, 1, 1);
    if (style === 2) {
      // long hair falls over the back of the shirt in one soft sheet
      R(OUTLINE, -7, -18, 14, 7); // rows -18..-12
      R(OUTLINE, -6, -11, 12, 2); // rows -11..-10
      R(OUTLINE, -5, -9, 10, 1); // row -9
      R(hair.base, -6, -17, 12, 5); // rows -17..-13
      R(hair.base, -5, -12, 10, 2); // rows -12..-11
      R(hair.base, -4, -10, 8, 1); // row -10
      R(hair.shade, 4, -17, 2, 5);
      R(hair.shade, 4, -12, 1, 2);
      R(hair.shade, 3, -10, 1, 1);
      R(hair.light, -5, -16, 6, 1);
      R(hair.light, -4, -14, 3, 1);
      R(hair.light, -3, -12, 2, 1);
    }
  } else if (side) {
    // profile, looking right (mirrored for left)
    R(skin.base, -4, -26, 9, 8); // face x -4..4, rows -26..-19
    R(skin.shade, -4, -26, 1, 8); // back edge in shadow
    R(skin.shade, 3, -26, 2, 1); // brow shadow under the fringe
    R(skin.base, 5, -22, 1, 2); // nose
    R(skin.shade, -3, -22, 3, 2); // ear
    R(skin.base, -2, -22, 1, 1);
    R(EYE, 2, -23, 2, 2);
    R(EYE_SHINE, 2, -23, 1, 1);
    R(BLUSH, 1, -21, 1, 1);
    R(MOUTH, 2, -20, 2, 1);
    // hair: fringe on top, mass down the back of the head
    R(hair.base, -7, -30, 14, 4);
    R(hair.base, -7, -26, 5, 2);
    R(hair.base, -7, -24, 3, 5);
    R(hair.base, -7, -19, 2, 2);
    R(hair.shade, -7, -24, 1, 7);
    R(hair.light, -5, -29, 5, 1);
    R(hair.light, -6, -28, 2, 1);
  } else {
    // front face
    R(skin.base, -5, -26, 10, 8); // rows -26..-19
    R(skin.shade, 4, -26, 1, 8); // right side shade
    R(skin.shade, -5, -26, 10, 1); // hairline shade
    R(skin.base, -6, -23, 1, 3); // left ear
    R(skin.base, 5, -23, 1, 3); // right ear
    R(skin.shade, -6, -23, 1, 1);
    R(skin.shade, 5, -22, 1, 1);
    R(EYE, -4, -23, 2, 2);
    R(EYE, 2, -23, 2, 2);
    R(EYE_SHINE, -4, -23, 1, 1);
    R(EYE_SHINE, 2, -23, 1, 1);
    R(skin.shade, -1, -21, 1, 1); // nose
    R(MOUTH, -1, -20, 2, 1);
    R(BLUSH, -5, -21, 1, 1);
    R(BLUSH, 4, -21, 1, 1);

    // hair fringe + sideburns
    R(hair.base, -7, -30, 14, 4);
    R(hair.base, -7, -26, 14, 1);
    R(hair.base, -7, -25, 3, 1);
    R(hair.base, -2, -25, 3, 1);
    R(hair.base, 3, -25, 2, 1);
    R(hair.base, -7, -24, 2, 4); // left sideburn
    R(hair.base, 5, -24, 2, 4); // right sideburn
    R(hair.light, -4, -29, 6, 1);
    R(hair.light, -6, -27, 2, 1);
    R(hair.shade, 4, -29, 3, 3);
    R(hair.shade, -1, -25, 2, 1);

    if (style === 1) {
      // curly: extra puffs
      R(hair.base, -8, -27, 1, 3);
      R(hair.base, 7, -27, 1, 3);
      R(hair.base, -8, -23, 2, 3);
      R(hair.base, 6, -23, 2, 3);
      R(hair.light, -8, -26, 1, 1);
      R(hair.light, 7, -26, 1, 1);
    }
    if (style === 2) {
      // long: strands falling over the shoulders
      R(hair.base, -8, -24, 2, 12);
      R(hair.base, 6, -24, 2, 12);
      R(hair.shade, -8, -13, 2, 1);
      R(hair.shade, 7, -24, 1, 12);
      R(hair.light, -8, -23, 1, 3);
    }
    if (style === 3) {
      // ponytail: spiky crown
      R(hair.base, -7, -30, 14, 3);
      R(hair.base, -6, -31, 4, 1);
      R(hair.base, 1, -31, 2, 1);
      R(hair.shade, 3, -31, 3, 1);
      R(hair.light, -5, -30, 5, 1);
    }
  }

  /* --------------------------------------------------------------------- hats */
  if (hat) {
    const kind = wrap(look.hat, HATS.length);
    if (kind === 1) {
      // baseball cap
      R(hat.base, -6, -30, 12, 4);
      R(hat.base, -5, -31, 10, 1);
      R(hat.light, -4, -30, 6, 1);
      R(hat.shade, -6, -27, 12, 1);
      R(hat.base, side ? -6 : -8, -26, side ? 13 : 16, 1); // brim
      R(hat.shade, side ? 5 : 6, -25, side ? 1 : 2, 1); // brim tip shade
    } else if (kind === 2) {
      // straw hat
      R(hat.base, -5, -31, 10, 4);
      R(hat.light, -3, -31, 6, 1);
      R(hat.shade, -5, -28, 10, 1); // band
      R(hat.base, -10, -27, 20, 1); // wide brim
      R(hat.shade, -10, -26, 20, 1);
      R(hat.light, -9, -27, 8, 1);
    } else {
      // beanie
      R(hat.base, -6, -31, 12, 4);
      R(hat.base, -7, -28, 14, 2);
      R(hat.light, -4, -31, 6, 1);
      R(hat.shade, -7, -27, 14, 1);
      R(hat.light, -7, -28, 14, 1);
    }
  }
}
