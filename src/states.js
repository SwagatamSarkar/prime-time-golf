// The game's screens as a table, on the engine's state machine.
import { createStates } from '@prime-time/engine/core/states.js';

export const { STATES, canChange } = createStates({
  transitions: {
    menu: ['aim'],
    aim: ['flight', 'menu'],
    flight: ['aim', 'holed', 'card', 'menu'],
    holed: ['aim', 'card', 'menu'],
    card: ['menu', 'aim'],
  },
  home: 'menu',
});
