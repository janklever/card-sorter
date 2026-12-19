window.AppComponents["app-modal"] = {
    emits: ["close", "refresh"],
    props: {
        alert: {
            type: Object
        },
        texts: {
            type: Object,
            default: function () { return window.texts; }
        }
    },
    data: function () {
        return { previousFocus: null };
    },
    mounted: function () {
        // guarda o foco anterior e leva o foco para dentro do modal
        this.previousFocus = document.activeElement;
        document.addEventListener("keydown", this.onKeydown);
        this.$nextTick(() => {
            var first = this.$el.querySelector("button");
            (first || this.$refs.dialog).focus();
        });
    },
    beforeUnmount: function () {
        document.removeEventListener("keydown", this.onKeydown);
        // devolve o foco para onde estava antes de abrir
        if (this.previousFocus && document.contains(this.previousFocus)) this.previousFocus.focus();
    },
    methods: {
        emitAction: function (action) {
            this.$emit(action);
        },
        onKeydown: function (e) {
            if (e.key === "Escape") {
                e.preventDefault();
                this.$emit("close");
                return;
            }
            // mantém o Tab circulando dentro do modal
            if (e.key === "Tab") {
                var items = this.$el.querySelectorAll("button, [href], input, [tabindex]:not([tabindex='-1'])");
                if (!items.length) return;
                var first = items[0], last = items[items.length - 1];
                if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
                else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
            }
        },
    },
    template: `
        <section class="app-modal" @click.self="emitAction('close')">
            <article
                ref="dialog"
                class="app-modal__content"
                role="dialog"
                aria-modal="true"
                aria-labelledby="app-modal-title"
                tabindex="-1"
                :style="alert.style ? alert.style : false">
                <header class="app-modal__header">
                    <h2 id="app-modal-title" class="app-modal__title" v-for="t in alert.title" v-html="t"></h2>
                    <p class="app-modal__text" v-for="t in alert.text" v-html="t"></p>
                    <div v-if="alert.textHtml" v-html="alert.textHtml"></div>
                </header>
                <footer v-if="alert.buttons && alert.buttons.length" class="app-modal__footer">
                    <button v-for="(button, i) in alert.buttons" :key="i" type="button" :class="button.class" @click="emitAction(button.action)">
                        <span v-for="t in button.text" v-html="t"></span>
                    </button>
                </footer>
            </article>
        </section>
    `,
};
