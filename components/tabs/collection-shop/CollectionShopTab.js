export default {
  name: 'CollectionShopTab',
  data() {
    return {
      upgradesUnlocked: false,
    };
  },
  methods: {
    update() {
      this.upgradesUnlocked = SimulationMilestone.upgrades.isReached;
    },
  },
  template: `
    <div class="c-col-shop-tab">
      <p class="c-shop-info">{{ $t('ui_tab_col_shop_welcome') }}</p>
      <p class="c-shop-info">{{ $t('ui_tab_col_shop_intro_prefix') }}<span class="c-ending-info">#%筝.9@/=</span>{{ $t('ui_tab_col_shop_intro_suffix') }}</p>
      <br>
      <p><i>{{ $t('ui_tab_col_shop_not_ready') }}</i></p>
      <p v-if="upgradesUnlocked"><i>{{ $t('ui_tab_col_shop_conclude_hint') }}</i></p>
      <p v-else><i>{{ $t('ui_tab_col_shop_confused') }}</i></p>
    </div>
  `,
};
