/**
 * State machine for the full-screen "concluding simulation" animation.
 *
 * `state` is a progress value: `tick()` grows it exponentially up to 100, and
 * `reverse()` shrinks it back to 0 once the reset is confirmed. The overlay
 * component uses `errors` (the names of everything about to be deleted) and
 * shows them one by one as the animation progresses.
 */
export const SimulationAnimation = {
  get state() {
    return player.simulationAnimationState;
  },

  set state(value) {
    player.simulationAnimationState = value;
  },

  get isActive() {
    return player.isSimulationAnimationActive;
  },

  set isActive(value) {
    player.isSimulationAnimationActive = value;
  },

  get isReverse() {
    return player.isSimulationAnimationReverse;
  },

  set isReverse(value) {
    player.isSimulationAnimationReverse = value;
  },

  /**
   * Advances or reverses the animation by `diff` milliseconds.
   * @param {number} diff elapsed milliseconds
   */
  tick(diff) {
    if (!this.isActive) return false;
    if (this.isReverse) {
      this.state = this.state / Math.pow(1.75, diff / 1000) - 0.01;
      if (this.state < 0) {
        this.reset();
        return;
      }
    } else if (this.state <= 100) {
      this.state = (this.state + 0.01) * Math.pow(1.3, diff / 1000);
    }
  },

  reset() {
    if (!this.isActive) return;
    this.isActive = false;
    this.state = 0;
    this.isReverse = false;
  },

  start() {
    if (this.isActive) return;
    if (!Player.canConclude) return;
    Modal.hideAll();
    this.isActive = true;
  },

  reverse() {
    this.isReverse = true;
  },

  /**
   * Human-readable names of the systems that a conclusion will wipe, used by
   * the animation overlay.
   * @returns {string[]}
   */
  get errors() {
    const currency = [$t('jiaozi'), $t('money'), $t('wrapper'), $t('stuffing')];
    const base = [$t('label_sale'), $t('collectionReset'), $t('steamerReset')];
    const makers = Makers.all
      .filter((m) => m.tier <= Makers.maxTier)
      .map((m) => m.name);
    const colls = Collections.all
      .filter((c) => c.isUnlocked)
      .map((c) => c.name);
    const ach = Achievements.all
      .filter((a) => a.isUnlocked)
      .map((a) => $t('achievement_with_id', [a.id]));
    const steamerUpgrades = SteamerUpgrade.all
      .filter((u) => u.isBought)
      .map((u, i) => $t('steamer_upgrade_with_index', [i + 1]));
    const factories = Factories.all
      .filter((f) => f.isUnlocked)
      .map((f) => f.name);
    const tasks = Task.all
      .filter((t) => t.count > 0)
      .map((t) => $t('task_with_id', [t.id]));
    return currency.concat(
      makers,
      colls,
      ach,
      steamerUpgrades,
      factories,
      tasks,
      base,
    );
  },
};
