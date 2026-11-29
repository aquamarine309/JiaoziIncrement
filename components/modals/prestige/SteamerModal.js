/**
 * Confirmation modal for fixing the steamer.
 *
 * It summarises what will be lost, what will be gained (steamer count and
 * coins) and which resources the next run starts with. The first steamer
 * unlock uses the same modal in its simplified "alternate" form.
 */
import ResetModal from './ResetModal.js';

export default {
  name: 'SteamerModal',
  components: {
    ResetModal,
  },
  data() {
    return {
      gainedSteamerCount: new Decimal(),
      gainedSteamerCoins: new Decimal(),
      startingWrapper: 0,
      startingJiaozi: new Decimal(10),
      startingStuffing: 0,
    };
  },
  computed: {
    isFirstSteamer() {
      return !PlayerProgress.steamerUnlocked();
    },
    message() {
      const info = this.isFirstSteamer ? this.firstSteamerInfo : ``;
      return $t('ui_modal_steamer_reset_message', [info]);
    },
    firstSteamerInfo() {
      return $t('ui_modal_steamer_first_info');
    },
    scGainInfo() {
      return $t('ui_modal_steamer_gain', [
        quantify($t('ui_modal_steamer_times'), this.gainedSteamerCount, 2, 0),
        quantify($t('steamerCoin'), this.gainedSteamerCoins, 2, 0),
      ]);
    },
    startingResources() {
      const gainedResources = [];
      if (this.startingJiaozi.gte(10))
        gainedResources.push(quantify($t('jiaozi'), this.startingJiaozi, 2, 1));
      if (this.startingWrapper > 0)
        gainedResources.push(quantify($t('wrapper'), this.startingWrapper));
      if (this.startingStuffing)
        gainedResources.push(quantify($t('stuffing'), this.startingStuffing));

      return $t('ui_modal_steamer_starting_resources', [
        makeEnumeration(gainedResources),
      ]);
    },
  },
  methods: {
    /** Recomputes the reward preview shown in the modal. */
    update() {
      this.gainedSteamerCount = new Decimal(1); //ga().round();
      this.gainedSteamerCoins = gainedSteamerCoins().round();
      this.startingWrapper = 0; //DimBoost.startingDimensionBoosts;
      this.startingJiaozi = new Decimal(10); //Currency.antimatter.startingValue;
      this.startingStuffing = 0; //InfinityUpgrade.skipResetGalaxy.isBought;
    },
    handleYesClick() {
      steamerRequest();
      EventHub.ui.offAll(this);
      if (this.isFirstSteamer) {
        setTimeout(
          () =>
            Modal.message.show($t('ui_modal_steamer_animation_notice'), {}, 3),
          2000,
        );
      }
    },
  },
  template: `<ResetModal
:header="$t('ui_modal_steamer_header')"
:message="message"
:gained-resources="scGainInfo"
:starting-resources="startingResources"
:confirm-fn="handleYesClick"
:alternate-condition="isFirstSteamer"
:alternate-text="message"
:confirm-option="isFirstSteamer ? undefined : 'steamer'"
/>`,
};
