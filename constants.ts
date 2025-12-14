
export const BOARD_SIZE = 15;

export const SCORES = {
  FIVE: 1000000,          // 5 in a row
  OPEN_FOUR: 100000,      // .XXXX.
  BLOCKED_FOUR: 10000,    // OXXXX. or .XXXXO
  OPEN_THREE: 10000,      // .XXX.
  BLOCKED_THREE: 1000,    // OXXX.
  OPEN_TWO: 1000,         // .XX.
  BLOCKED_TWO: 100,       // OXX.
  OPEN_ONE: 100,
  BLOCKED_ONE: 10,
};
