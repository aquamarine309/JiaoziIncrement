/**
 * Stuffing (饺子馅): unlocks Maker tiers and gates the Big Reset.
 *
 * Each purchase unlocks the next Maker tier (see `Makers.maxTier`) and is paid
 * in Money. The cap is normally 4; the `adofai` collection, Normal Challenge 7
 * and the `nextMaker1..4` steamer upgrades can raise it.
 *
 * When `cap - 1` stuffing is owned and Money reaches 1e50, a Big Reset can be
 * performed: the whole run is wiped in exchange for Collections.
 */
import { DC } from './constants.js';

export class Stuffing {
  static get name() {
    return $t('stuffing');
  }

  /**
   * Money price of the next stuffing. The early table is hard-coded; the
   * `adofai` collection and Normal Challenge 3 discount it.
   * @returns {Decimal}
   */
  static get cost() {
    if (this.simulationStuffingUnlocked() && this.canBigReset) {
      return DC.E1000.pow(this.amount - this.bigResetAmount).times(DC.E150);
    }
    if (this.canBigReset) return DC.E50;
    let cost = new Decimal(
      [3e3, 1e7, 8e13, 1e20, 1e32, 1e46, 1e68, 1e150][this.amount],
    );
    cost = cost.dividedByEffectOf(Collections.adofai);
    cost = cost.timesEffectOf(NormalChallenge(3));
    return cost;
  }

  /**@type {Number} */
  static get amount() {
    return player.stuffing;
  }

  static set amount(value) {
    player.stuffing = value;
  }

  /**
   * Maximum number of stuffing this run can own.
   * @returns {number}
   */
  static get cap() {
    if (NormalChallenge(6).isRunning) return 2;
    let cap = 4;
    if (Collections.adofai.isEffectActive) ++cap;
    if (NormalChallenge(7).isRunning) return cap;
    if (SteamerUpgrade.nextMaker1.isEffectActive) ++cap;
    if (SteamerUpgrade.nextMaker2.isEffectActive) ++cap;
    if (SteamerUpgrade.nextMaker3.isEffectActive) ++cap;
    if (SteamerUpgrade.nextMaker4.isEffectActive) ++cap;
    return cap;
  }

  static get bigResetAmount() {
    return this.cap - 1;
  }

  static get canBeBought() {
    if (this.amount >= this.cap) return false;
    return true;
  }

  static get simulationAmount() {
    return player.simulationStuffing;
  }

  static simulationStuffingUnlocked() {
    return false;
  }

  static unlockedText() {
    if (this.amount >= this.cap) return $t('capped');
    return $t('locked');
  }

  static get isSatisfied() {
    return (
      Currency.money.gte(this.cost) && (player.break || !Player.canFixSteamer)
    );
  }

  static add(amount) {
    this.amount = Math.min(amount + this.amount, this.bigResetAmount);
  }

  /** True when the player has bought every stuffing the current cap allows. */
  static get canBigReset() {
    return this.bigResetAmount === this.amount;
  }

  //最终判定
  /**
   * Final gate for the Big Reset: affordable, capped out (unless the
   * `resetRequirement` steamer upgrade is owned) and not blocked by the
   * steamer goal cap.
   * @returns {boolean}
   */
  static get bigResetCheck() {
    return (
      (this.canBigReset || SteamerUpgrade.resetRequirement.isEffectActive) &&
      Currency.money.gte(1e50) &&
      (player.break || !Player.canFixSteamer)
    );
  }
}

/**
 * Performs the routine stuffing purchase: buys up to `bulk` stuffing, then
 * resets Jiaozi, Makers and challenge state.
 * @param {number} tempBulk requested number of purchases
 */
function stuffingReset(tempBulk) {
  const bulk = Math.min(tempBulk, Stuffing.bigResetAmount - Stuffing.amount);
  EventHub.dispatch(GAME_EVENT.STUFFING_BEFORE, bulk);
  let bulkLeft = bulk;
  while (Currency.money.purchase(Stuffing.cost) && bulkLeft > 0) {
    Stuffing.add(1);
    bulkLeft--;
  }
  Currency.jiaozi.reset();
  Makers.reset();
  resetChallengeStuff();
  EventHub.dispatch(GAME_EVENT.STUFFING_AFTER, bulk);
}

/**
 * Entry point for the manual "buy stuffing" button.
 * @param {number} [bulk=1]
 */
export function manualRequestStuffing(bulk = 1) {
  if (!Stuffing.isSatisfied || !Stuffing.canBeBought) return;
  if (Stuffing.canBigReset) {
    requestBigReset();
    return;
  }
  requestStuffing(bulk);
}

/** Starts a Big Reset when every requirement is met. */
export function requestBigReset() {
  if (!Stuffing.bigResetCheck) return;
  bigReset();
}

/**
 * Starts a normal stuffing purchase (one or `bulk` at once).
 * @param {number} bulk
 */
export function requestStuffing(bulk) {
  if (!Stuffing.isSatisfied || !Stuffing.canBeBought) return;

  Tutorial.turnOffEffect(TUTORIAL_STATE.STUFFING);
  stuffingReset(bulk);
}

/**
 * Number of Collections awarded by a Big Reset. Scales with Money above 1e50,
 * and is multiplied by the `cat` collection, challenge rewards and steamer
 * upgrades. Returns 0 inside any challenge.
 * @returns {number|Decimal}
 */
export function gainedCols() {
  if (Player.isInAnyChallenge) return 0;
  let bulk = Collections.cat.isEffectActive
    ? Math.max(
        1,
        4 *
          Math.sqrt(
            (player.money.clampMin(DC.E50).add(1).log10() - 50) * 0.08,
          ) +
          1,
      )
    : 1;
  bulk *= Effects.product(
    NormalChallenge(3).reward,
    SteamerUpgrade.collectionsMult,
    MixtureTypes.vinegar,
    Achievement(36),
  );
  return bulk;
}

/**
 * Completes a Big Reset: generates Collections, wipes currency and makers,
 * updates records and applies the "keep" steamer upgrades.
 */
function bigReset() {
  if (!Stuffing.bigResetCheck) return;
  EventHub.dispatch(GAME_EVENT.BIG_RESET_BEFORE);
  if (!PlayerProgress.collectionUnlocked()) {
    player.seed = player.initialSeed;
  }
  const bulk = gainedCols();
  const weight = Math.clamp(
    4 * Math.sqrt((player.money.add(1).log10() - 50) * 0.08),
    0,
    4,
  );
  if (!Player.isInNormalChallenge) {
    collectionGenerator({
      common: 12 + weight,
      uncommon: 9 + 1.1 * weight,
      rare: 7 + 1.15 * weight,
      epic: 5 + 1.2 * weight,
      legendary: 0.8 + 1.08 * weight,
      bulk,
    });
  }
  if (
    player.needResetCols ||
    Collections.activeAmount > Collections.maxActiveAmount
  ) {
    resetCollectionsSelect();
  }
  Currency.jiaozi.reset();
  Currency.money.reset();
  Makers.reset();
  player.maxResetJiaozi = DC.D0;
  player.records.thisBigReset.maxJiaozi = DC.E1;
  player.records.thisBigReset.maxMoney = DC.D0;
  player.records.bestBigReset.time = Math.min(
    player.records.bestBigReset.time,
    player.records.thisBigReset.time,
  );
  player.records.bestBigReset.realTime = Math.min(
    player.records.bestBigReset.realTime,
    player.records.thisBigReset.realTime,
  );
  player.records.thisBigReset.time = 0;
  player.records.thisBigReset.realTime = 0;
  player.records.thisSale.time = 0;
  player.records.thisSale.realTime = 0;
  player.records.thisBigReset.bestColMin = 0;
  player.records.thisBigReset.bestColMinValue = 0;
  resetChallengeStuff();
  if (SteamerUpgrade.keepWrapper.isEffectActive) {
    Wrapper.amount = Math.floor(Wrapper.amount / 2);
  } else {
    Wrapper.amount = 0;
  }
  if (SteamerUpgrade.keepStuffing.isEffectActive) {
    Stuffing.amount = Math.min(Stuffing.amount, Stuffing.bigResetAmount);
  } else {
    Stuffing.amount = 0;
  }
  player.bigResetCount = player.bigResetCount.add(1);
  EventHub.dispatch(GAME_EVENT.BIG_RESET_AFTER);
}
