window.AppComponents["app-card"] = {
    emits: ["alert"],
    props: {
        card: {
            type: Object,
            default: function () {
                return { id: null, name: null, info: null };
            }
        },
        texts: {
            type: Object,
            default: function () { return window.texts; }
        }
    },
    template: `
        <article class="app-card">
            <span class="app-card__name">{{ card.name }}</span>
            <button
                v-if="card.info"
                type="button"
                class="app-card__info"
                :data-info="card.info"
                :aria-label="texts.cardInfoLabel[0] + ': ' + card.name"
                @click="$emit('alert', { title: card.name, text: card.info })">
                <img src="img/info.svg" alt="" />
            </button>
        </article>
    `,
};
