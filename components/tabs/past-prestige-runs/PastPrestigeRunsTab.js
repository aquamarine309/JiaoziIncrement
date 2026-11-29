import PastPrestigeRunsContainer from './PastPrestigeRunsContainer.js';

export default {
  name: 'PastPrestigeRunsTab',
  components: {
    PastPrestigeRunsContainer,
  },
  data() {
    return {
      resourceType: false,
    };
  },
  computed: {
    layers() {
      return {
        steamer: {
          name: $t('ui_tab_layer_steamer_name'),
          id: 'steamer',
          plural: $t('ui_tab_layer_steamer_plural'),
          currency: $t('ui_tab_layer_steamer_currency'),
          condition: () => PlayerProgress.steamerUnlocked(),
          getRuns: () => player.records.recentSteamer,
        },
        infinity: {
          name: $t('ui_tab_layer_collection_reset_name'),
          id: 'bigReset',
          plural: $t('ui_tab_layer_collection_reset_plural'),
          currency: $t('ui_tab_layer_collection_currency'),
          condition: () => PlayerProgress.collectionUnlocked(),
          getRuns: () => player.records.recentBigReset,
        },
      };
    },
    resourceText() {
      switch (this.resourceType) {
        case RECENT_PRESTIGE_RESOURCE.ABSOLUTE_GAIN:
          return $t('ui_tab_resource_gain');
        case RECENT_PRESTIGE_RESOURCE.RATE:
          return $t('ui_tab_resource_rate');
        case RECENT_PRESTIGE_RESOURCE.CURRENCY:
          return $t('ui_tab_resource_currency');
        case RECENT_PRESTIGE_RESOURCE.PRESTIGE_COUNT:
          return $t('ui_tab_resource_prestige_count');
        default:
          throw new Error('Unrecognized Statistics tab resource type');
      }
    },
  },
  methods: {
    update() {
      this.resourceType = player.options.statTabResources;
    },
    cycleButton() {
      const stateCount = Object.keys(RECENT_PRESTIGE_RESOURCE).length;
      player.options.statTabResources =
        (player.options.statTabResources + 1) % stateCount;
    },
  },
  template: `<div class="c-stats-tab">
<div class="c-subtab-option-container">
<button
class="o-primary-btn o-primary-btn--subtab-option"
@click="cycleButton()"
>
{{ $t('ui_tab_show_resource', [resourceText]) }}
</button>
</div>
<PastPrestigeRunsContainer
v-for="layer in layers"
:key="layer.name"
:layer="layer"
/>
</div>`,
};
