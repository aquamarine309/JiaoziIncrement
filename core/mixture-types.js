/**
 * Mixture types (调料): shared soft-capped bonuses driven by Mixtures.
 *
 * `Currency.mixtures` is remapped through two soft caps and then fed into each
 * type's `effectFn`, so salt, sauses and vinegar all use the same curve but
 * boost different systems. The definitions live in
 * `core/secret-formula/steamer/mixture-types.js`.
 */
import { GameMechanicState } from './game-mechanics/game-mechanic.js';
import { DC } from './constants.js';

/** One mixture type; its effect recomputes whenever the cached amount changes. */
class MixtureTypeState extends GameMechanicState {
  constructor(config) {
    config.effect = () => this.config.effectFn(this.amount);
    super(config);
  }

  get name() {
    return this.config.name;
  }

  /**
   * Effective amount after the two soft caps (e50 and e600 breakpoints).
   * @returns {Decimal}
   */
  get amount() {
    let base = Currency.mixtures.value;
    if (base.gt(DC.E50)) base = base.pow(0.5).times(DC.E25);
    if (base.gt(DC.E600)) base = base.pow(0.25).times(DC.E450);
    return base;
  }

  get purpose() {
    return this.config.purpose;
  }

  get className() {
    return this.config.className;
  }

  get isEffectActive() {
    return Currency.mixtures.value.gt(0);
  }
}

export const MixtureTypes = mapGameDataToObject(
  GameDatabase.steamer.mixtureTypes,
  (config) => new MixtureTypeState(config),
);
