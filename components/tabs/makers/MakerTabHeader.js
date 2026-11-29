/**
 * Header of the Maker tab: currency toggle (once the `moneyMaker` Simulation
 * Upgrade allows buying Makers with Money), the sale button and "Max all".
 */
import JiaoziSaleButton from './JiaoziSaleButton.js';
import PrimaryButton from '../../PrimaryButton.js';

export default {
  name: 'MakerTabHeader',
  components: {
    JiaoziSaleButton,
    PrimaryButton,
  },
  data() {
    return {
      showToggleBtn: false,
      currencyName: '',
    };
  },
  methods: {
    /** Shows the currency toggle only after the relevant upgrade. */
    update() {
      this.showToggleBtn = SimulationUpgrade.moneyMaker.isBought;
      if (!this.showToggleBtn) return;
      this.currencyName = Makers.currencyName;
    },
    maxAll() {
      maxAll();
    },
    toggleCurrency() {
      Makers.toggle();
    },
  },
  template: `
    <div class='o-maker-tab-header'>
      <PrimaryButton
        @click="toggleCurrency"
        v-if="showToggleBtn"
        class="o-maker-currency-toggle"
      >
        {{ $t('ui_tab_current_currency') }}
        <br>
        {{ currencyName }}
      </PrimaryButton>
      <JiaoziSaleButton />
      <PrimaryButton
        @click='maxAll'
        class='o-maker-max-all'
      >
        {{ $t("maxAll") }}
        <br>
        (M)
      </PrimaryButton>
    </div>
  `,
};
