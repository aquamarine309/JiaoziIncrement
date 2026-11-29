/**
 * The big "tap to wrap dumplings" button on the Maker tab.
 *
 * One click adds `gainedMakeJiaozi()` Jiaozi. The shown `(+N)` is the gain for
 * the current tick and is 0 until the first Maker produces something.
 */
import PrimaryButton from '../../PrimaryButton.js';

export default {
  name: 'BaoJiaoZaButton',
  components: {
    PrimaryButton,
  },
  data() {
    return {
      howMany: new Decimal(0),
    };
  },
  methods: {
    make() {
      makeJiaozi();
    },
    update() {
      this.howMany = gainedMakeJiaozi();
    },
  },
  template: `
    <PrimaryButton
    class='o-baojiaoza-btn'
    @click='make'
    >
      {{ $t("bao") }}(+{{ format(howMany, 2) }})
    </PrimaryButton>
  `,
};
