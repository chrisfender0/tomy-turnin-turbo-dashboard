// Single home for every color in the game (D-003/D-004). Sessions add variants here, they don't
// hardcode colors elsewhere. `road` matches the near-black-asphalt retro art direction; `cars` are
// the "chunky flat saturated block" vehicle hues. Deliberately independent of the chrome (menu) UI
// tokens in style.css — D-004 keeps the retro scene and the modern menu chrome visually separate.

export const PALETTE = {
  road: {
    asphalt: '#0a0a0f',
    laneMarker: '#f0ead2',
    skyTop: '#050508',
    skyHorizon: '#15151f',
  },

  // Player is its own hue so it never gets lost in a lane full of traffic-colored NPCs.
  cars: {
    player: '#3f6fe0',
    red: '#c92f3a',
    green: '#3fae57',
    yellow: '#e8c93a',
    amber: '#e0932b',
    cyan: '#3fc4d1',
  },
  glass: '#8fb8d9',
  taillight: '#ff4d3d',

  obstacles: {
    barrierStripeA: '#e0932b',
    barrierStripeB: '#17171b',
    boulder: '#6b6a66',
    boulderDark: '#403f3c',
    cone: '#e0682b',
    coneStripe: '#f0ead2',
    crashedBody: '#5a5250',
  },

  critters: {
    pedestrian: '#f0ead2',
    animal: '#caa06a',
    cyclist: '#3fc4d1',
  },

  effects: {
    streak: '#f0ead2',
    crashFlash: '#ff5a3c',
    nearMiss: '#f5e26b',
  },
};
