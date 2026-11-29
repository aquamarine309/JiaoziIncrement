import HiddenTabGroup from './HiddenTabGroup.js';
import ModalWrapperOptions from '../ModalWrapperOptions.js';

export default {
  name: 'HiddenTabsModal',
  components: {
    HiddenTabGroup,
    ModalWrapperOptions,
  },
  computed: {
    tabs: () => Tabs.currentUIFormat,
  },
  template: `
  <ModalWrapperOptions class="l-wrapper">
    <template #header>
      {{ $t('ui_modal_hidden_tabs_header') }}
    </template>
    <div class="c-modal--short">
      {{ $t('ui_modal_hidden_tabs_click') }}
      <br>
      {{ $t('ui_modal_hidden_tabs_locked') }}
      <br>
      {{ $t('ui_modal_hidden_tabs_subtabs') }}
      <br>
      <HiddenTabGroup
        v-for="(tab, index) in tabs"
        :key="index"
        :tab="tab"
        :change-enabled="true"
        class="l-hide-modal-tab-container"
      />
    </div>
  </ModalWrapperOptions>
  `,
};
