/**
 * Simulation upgrade tab: energy summary, the review (energy) upgrade row and
 * the preview (core) upgrade grid, plus the "reset upgrades" button.
 */
import SimulationUpgradeButton from './SimulationUpgradeButton.js';

export default {
  name: 'SimulationUpgradesTab',
  components: {
    SimulationUpgradeButton,
  },
  data() {
    return {
      energy: new Decimal(0),
      power: new Decimal(0),
      totalRebuyables: 0,
      energyGained: new Decimal(0),
      energyConversionEfficiency: 0,
    };
  },
  computed: {
    youHave() {
      return $t('youHave');
    },
    jouleOfEnergy() {
      return addScape([
        pluralize($t('joule'), this.energy, null, ''),
        $t('of'),
        $t('energy'),
      ]);
    },
    stop() {
      return $t('stop');
    },
    powerInfo() {
      return $t('corePower', [
        quantify($t('watt'), this.power, 2, 0, format, ''),
      ]);
    },
    rebuyables() {
      return SimulationRebuyable.all;
    },
    normal() {
      const result = [];
      for (let i = 0; i < SimulationUpgrade.all.length; i += 5) {
        result.push(SimulationUpgrade.all.slice(i, i + 5));
      }
      return result;
    },
    reviewText() {
      return $t('review');
    },
    previewText() {
      return $t('preview');
    },
  },
  methods: {
    update() {
      this.energy = Currency.energy.value;
      this.power = GameCache.totalEnergyMult.value;
      this.totalRebuyables = SimulationRebuyableGroup.totalBought;
      this.energyConversionEfficiency =
        GameCache.energyConversionEfficiency.value;
      this.energyGained = format(
        player.simulation.spentEnergy.times(this.energyConversionEfficiency),
        2,
        1,
      );
    },
    reset() {
      resetAllSimulationUpgrades();
    },
  },
  template: `
    <div class="c-simulation-upgrades-tab">
      <div class="c-simulation-block--container">
        <div class="c-simulation-block">
          <div class="c-energy-text">
            {{ youHave }} <span class="c-energy-amount"> {{ format(energy, 2) }} </span> {{ jouleOfEnergy }}{{ stop }}
          </div>
          <div>
            {{ powerInfo }}
          </div>
          <br>
          <p>{{ $t('ui_tab_sim_review_price_note', [$t('review')]) }}</p>
          <p>{{ $t('ui_tab_sim_review_bought_note', [format(totalRebuyables, 2), $t('review')]) }}</p>
        </div>
        <div class="c-simulation-block">
          <button
            class="c-reset-simulation-rebuyables"
            @click="reset"
          >
            {{ $t('ui_tab_sim_reset_button', [energyGained, $t('energy')]) }}
          </button>
          <p>{{ $t('ui_tab_sim_reset_keep_note', [formatPercents(energyConversionEfficiency)]) }}</p>
          <p>{{ $t('ui_tab_sim_preview_cost_note', [$t('preview')]) }}</p>
          <p>{{ $t('ui_tab_sim_preview_cost_buffer_note', [$t('preview'), formatInt(15)]) }}</p>
        </div>
      </div>
      <h2>{{ reviewText }}</h2>
      <div class="c-simulation-upgrade-row">
        <SimulationUpgradeButton
          v-for="upgrade in rebuyables"
          :upgrade="upgrade"
          :rebuyable="true"
          currency="energy"
          :key="upgrade.id"
        />
      </div>
      <h2>{{ previewText }}</h2>
      <div
        class="c-simulation-upgrade-row"
        v-for="(row, index) in normal"
        :key="\`\${index}row\`"
      >
        <SimulationUpgradeButton
          v-for="upgrade in row"
          :upgrade="upgrade"
          :rebuyable="false"
          currency="core"
          :key="upgrade.id + 5"
        />
      </div>
    </div>
  `,
};
