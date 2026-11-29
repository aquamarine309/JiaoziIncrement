/**
 * Flag holder for the "advanced simulation" mode.
 *
 * The flag is persisted in `player.advancedSimulation.isRunning`; no other
 * module reads it yet, so it is currently a reserved switch for future
 * advanced-simulation content.
 */
export const AdvancedSimulation = {
  get isRunning() {
    return player.advancedSimulation.isRunning;
  },

  set isRunning(value) {
    player.advancedSimulation.isRunning = value;
  },
};
