import ModalWrapperChoice from './ModalWrapperChoice.js';

export default {
  name: 'LoseMilestoneModal',
  props: {
    purchase: {
      type: Function,
      required: true,
    },
  },
  components: {
    ModalWrapperChoice,
  },
  methods: {
    buy() {
      this.purchase();
      this.emitClose();
    },
  },
  template: `
    <ModalWrapperChoice :confirmFn="buy">
      <template #header>
        {{ $t('ui_modal_lose_milestone_header') }}
      </template>
      {{ $t('ui_modal_lose_milestone_body') }}
    </ModalWrapperChoice>
  `,
};
