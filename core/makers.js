/**
 * Dumpling Makers: the main production chain.
 *
 * Tier 1 produces Jiaozi directly; every higher tier feeds the tier below it
 * at half rate. Tiers are unlocked one at a time by buying Stuffing, so
 * `Makers.maxTier` is `Stuffing.amount + 1` (capped by `Makers.totalTier`).
 *
 * Purchases are paid in `Makers.currency` (Jiaozi by default, Money once the
 * `moneyMaker` Simulation Upgrade is bought) and permanently raise that tier's
 * amount. Production per second is `amount * multiplier`; the shared and
 * per-tier multipliers are cached in `GameCache`.
 *
 * `Makers.reset()` clears purchase counts and restores the starting amount
 * granted by `SimulationUpgrade.moneyMaker`.
 */
import { DC } from './constants.js';

/**
 * Applies dilation to a multiplier: keeps the sign of `log10`, but raises the
 * magnitude to the power 0.725. Used by Normal Challenge 8 to flatten values.
 * @param {Decimal} value
 * @returns {Decimal}
 */
export function dilatedValueOf(value) {
  const log10 = value.log10();
  const dilationPenalty = 0.725;
  return Decimal.pow10(
    Math.sign(log10) * Math.pow(Math.abs(log10), dilationPenalty),
  );
}

/**
 * Multiplier shared by every Maker tier: achievements, wrappers, collections,
 * steamer upgrades, challenges, mixture types and simulation bonuses.
 * @returns {Decimal}
 */
export function makerCommonMultiplier() {
  let multiplier = DC.D1;

  multiplier = multiplier.times(Achievements.power);
  multiplier = multiplier.times(Wrapper.power);
  multiplier = multiplier.timesEffectsOf(
    Achievement(21),
    Collections.iteration,
    Collections.fire,
    SteamerUpgrade.steamerCountMult,
    SteamerUpgrade.timeBoost,
    NormalChallenge(6),
    MixtureTypes.sauses,
    NormalChallenge(7).reward,
    SimulationRebuyable.makerBoost,
  );
  return multiplier;
}

/**
 * Computes a tier's final multiplier without using the cache.
 * While Normal Challenge 7 runs, only the tracked tier keeps its multiplier.
 * @param {number} tier 1-based Maker tier
 * @returns {Decimal}
 */
export function getMakerFinalMultiplierUncached(tier) {
  if (tier < 1 || tier > 9) throw new Error(`Invalid Maker tier ${tier}`);

  if (NormalChallenge(7).isRunning && player.postC7Tier !== tier) {
    return DC.D1;
  }

  let multiplier = DC.D1;

  multiplier = applyMakerMultipliers(multiplier, tier);
  multiplier = applyMakerPowers(multiplier, tier);

  if (NormalChallenge(8).isRunning) {
    multiplier = dilatedValueOf(multiplier);
  }

  return multiplier;
}

/**
 * Applies the common multiplier and the per-purchase bonus, then clamps the
 * result to at least 1.
 * @param {Decimal} mult
 * @param {number} tier
 * @returns {Decimal}
 */
function applyMakerMultipliers(mult, tier) {
  let multiplier = mult.times(GameCache.makerCommonMultiplier.value);

  multiplier = multiplier.times(
    Decimal.pow(Makers.buyOneMultiplier, Maker(tier).bought),
  );

  multiplier = multiplier.clampMin(1);

  return multiplier;
}

/**
 * Applies exponent-based bonuses: the `makerPow` steamer upgrade and Normal
 * Challenge 4.
 * @param {Decimal} mult
 * @param {number} tier
 * @returns {Decimal}
 */
function applyMakerPowers(mult, tier) {
  let multiplier = mult;
  multiplier = multiplier.powEffectOf(SteamerUpgrade.makerPow);
  multiplier = multiplier.powEffectOf(NormalChallenge(4));

  return multiplier;
}

/**
 * State of one Maker tier. Do not construct directly; use the `Maker`
 * accessor, which caches one instance per tier.
 */
class MakerState {
  /**@param {Number} tier */
  constructor(tier) {
    const baseCost = [null, 10, 1e4, 5e7, 2e14, 1e22, 1e34, 1e46, 1e55, 1e120];
    const baseIncrease = [null, 1.5, 4, 8, 16, 1e4, 1e9, 1e16, 1e25, 1e40];
    this._tier = tier;
    this._baseCost = baseCost[tier];
    this._baseIncrease = baseIncrease[tier];
  }

  get name() {
    return $t('jMaker') + (this.tier === 1 ? '' : formatPow(this.tier));
  }

  get baseCost() {
    return this._baseCost;
  }

  get baseIncrease() {
    return this._baseIncrease;
  }

  get tier() {
    return this._tier;
  }

  get data() {
    return player.makers[this.tier - 1];
  }

  get amount() {
    return this.data.amount;
  }

  set amount(value) {
    this.data.amount = value;
  }

  get productionPerSecond() {
    return this.amount.times(this.multiplier);
  }

  get costScale() {
    let increase = this.baseIncrease;
    return new ExponentialCostScaling({
      baseCost: this.baseCost,
      baseIncrease: increase,
      costScale: Player.makerMultDecrease,
      scalingCostThreshold: 1e50,
    });
  }

  /**
   * Produces for `diff` milliseconds. Tier 1 adds Jiaozi, every other tier
   * feeds the previous tier at half rate. Production is suspended while the
   * steamer goal cap applies (before breaking and inside challenges).
   * @param {number} diff elapsed milliseconds
   */
  tick(diff) {
    if (!this.isAvailable) return;
    if (
      (!player.break || Player.isInNormalChallenge) &&
      Currency.jiaozi.gte(Player.steamerGoal)
    )
      return;
    if (this.tier === 1) {
      Currency.jiaozi.add(this.productionForDiff(diff));
    } else {
      Maker(this.tier - 1).add(this.productionForDiff(diff / 2));
    }
  }

  get bought() {
    return this.data.bought;
  }

  set bought(value) {
    this.data.bought = value;
  }

  get multiplier() {
    return GameCache.makerFinalMultipliers[this.tier].value;
  }

  get cost() {
    return this.costScale.calculateCost(this.bought);
  }

  get isAffordable() {
    if (!player.break && this.cost.gt(Decimal.NUMBER_MAX_VALUE)) return false;
    return Makers.currency.gte(this.cost);
  }

  /**
   * Growth rate of this tier's own amount, shown in the statistics tab.
   * The top tier is fed by the `factoryMaker` Simulation Milestone instead of
   * the next tier, so their formulas differ.
   * @returns {Decimal} amount gained per second per unit already owned
   */
  get rate() {
    if (this.tier > Makers.maxTier) return DC.D0;
    if (this.tier === Makers.maxTier) {
      return SimulationMilestone.factoryMaker
        .effectOrDefault(DC.D0)
        .div(this.amount.clampMin(1));
    }
    return Maker(this.tier + 1)
      .productionPerSecond.div(this.amount.clampMin(1))
      .div(2);
  }

  /**
   * Adds to the current amount, and to the purchase counter when bought.
   * @param {Decimal} amount
   * @param {boolean} [bought=false]
   */
  add(amount, bought = false) {
    this.amount = this.amount.add(amount);
    if (bought) this.bought += amount;
  }

  /**
   * @param {number} diff elapsed milliseconds
   * @returns {Decimal} production for that duration
   */
  productionForDiff(diff) {
    return this.productionPerSecond.times(diff / 1e3);
  }

  get isAvailable() {
    return this.tier <= Makers.maxTier;
  }

  /** Clears purchases and restores the starting amount, if any. */
  reset() {
    this.bought = 0;
    this.amount =
      SimulationUpgrade.moneyMaker.effects.startingMaker.effectOrDefault(DC.D0);
  }

  static createAccessor() {
    const index = Array.range(1, 9).map((tier) => new this(tier));
    index.unshift(null);
    const accessor = (tier) => index[tier];
    accessor.index = index;
    return accessor;
  }
}

/**
 * Accessor for Maker tiers: `Maker(1)` through `Maker(9)`.
 * @type {((tier: number) => MakerState) & { index: (MakerState | null)[] }}
 */
export const Maker = MakerState.createAccessor();

/**
 * Collection-level helpers for all Maker tiers: caps, currency selection and
 * ticking every tier.
 */
export const Makers = {
  /**@type {MakerState[]} */
  all: Maker.index.compact(),

  get maxTier() {
    return Math.min(Stuffing.amount + 1, this.totalTier);
  },

  get maxTierMaker() {
    return Maker(this.maxTier);
  },

  get totalTier() {
    return 9;
  },

  get currencyType() {
    return player.makerCurrencyType;
  },

  set currencyType(value) {
    player.makerCurrencyType = value;
  },

  get currency() {
    switch (this.currencyType) {
      case MAKER_CURRENCY.JIAOZI:
        return Currency.jiaozi;
      case MAKER_CURRENCY.MONEY:
        return Currency.money;
    }
  },

  get currencyName() {
    switch (this.currencyType) {
      case MAKER_CURRENCY.JIAOZI:
        return $t('jiaozi');
      case MAKER_CURRENCY.MONEY:
        return $t('money');
    }
  },

  toggle() {
    if (!SimulationUpgrade.moneyMaker.isBought) return;
    this.currencyType = [
      MAKER_CURRENCY.JIAOZI,
      MAKER_CURRENCY.MONEY,
    ].nextSibling(this.currencyType);
  },

  get buyOneMultiplier() {
    let multiplier = DC.D1_02;
    multiplier = multiplier.timesEffectsOf(
      Collections.fast,
      SimulationMilestone.buyingMakerBoost,
    );
    multiplier = multiplier.powEffectOf(
      SimulationUpgrade.moneyMaker.effects.makerPow,
    );
    return multiplier;
  },

  /**
   * Ticks every tier and, when the steamer goal cap is active, drops Jiaozi
   * back down to the cap afterwards.
   * @param {number} diff elapsed milliseconds
   */
  tick(diff) {
    const hasCap = !player.break || Player.isInNormalChallenge;
    if (hasCap && Currency.jiaozi.gte(Player.steamerGoal)) return;
    this.all.forEach((m) => m.tick(diff));

    if (hasCap) Currency.jiaozi.dropTo(Player.steamerGoal);
  },

  reset() {
    this.all.forEach((m) => m.reset());
  },
};

/**
 * Buys one Maker of `tier` if it is unlocked and affordable, paying from
 * `Makers.currency`.
 * @param {number} tier
 */
export function buySingleMaker(tier) {
  const maker = Maker(tier);
  if (!maker.isAffordable || !maker.isAvailable) return;
  Makers.currency.subtract(maker.cost);
  maker.add(1, true);
  onBuyMaker(tier);
}

/**
 * Multiplier applied to one manual dumpling wrap. It starts at 0.5 and is
 * improved by collections such as `antimatter`.
 * @returns {Decimal}
 */
export function getMakeJiaoziMultiplier() {
  let multiplier = DC.D0_5;
  multiplier = multiplier.timesEffectOf(Collections.antimatter);
  return multiplier;
}

/**
 * Jiaozi gained by a single manual wrap, based on tier-1 Maker production.
 * @returns {Decimal}
 */
export function gainedMakeJiaozi() {
  return Maker(1).productionPerSecond.times(getMakeJiaoziMultiplier());
}

/** Manual wrap handler: adds the current `gainedMakeJiaozi()` amount. */
export function makeJiaozi() {
  Currency.jiaozi.add(gainedMakeJiaozi());
}

/**
 * Buys as many Makers of `tier` as the selected currency allows, optionally
 * limited by `bulk`.
 * @param {number} tier
 * @param {number} [bulk=Infinity] maximum number of units to buy
 */
export function buyMaxMaker(tier, bulk = Infinity) {
  if (bulk <= 0) return;
  const maker = Maker(tier);
  const cost = maker.cost;
  const maxBought = maker.costScale.getMaxBought(
    maker.bought,
    Makers.currency.value,
    1,
  );
  if (maxBought === null) return;
  let buying = maxBought.quantity;
  if (buying > bulk) buying = bulk;
  Makers.currency.subtract(Decimal.pow10(maxBought.logPrice));
  maker.add(buying, true);
  onBuyMaker(tier);
}

/** Buys the maximum amount of every unlocked tier, highest tier first. */
export function maxAll() {
  for (let tier = Makers.maxTier; tier >= 1; tier--) {
    buyMaxMaker(tier);
  }
}

/**
 * Side effects shared by all purchase paths: tutorial progress, Challenge 7
 * tracking and achievement unlocks.
 * @param {number} tier
 */
function onBuyMaker(tier) {
  if (tier === 1) Tutorial.turnOffEffect(TUTORIAL_STATE.MAKER1);
  if (NormalChallenge(7).isRunning) player.postC7Tier = tier;
  if (tier < 9) Achievement(10 + tier).unlock();
  else Achievement(25).unlock();
}
