window.AppComponents["app-ending"] = {
    props: {
        authenticated: {
            default: false,
        },
        texts: {
            type: Object,
            default: function () { return window.texts; }
        }
    },
    methods: {
        refresh: function () {
            window.location.reload();
        },
        userNameText: function (text) {
            return window.helpers.userNameText(text, this.authenticated);
        },
    },
    template: `
        <main class="intro">
            <img class="intro__icon" src="img/check.svg" alt="" />
            <header class="intro__header">
                <h1 v-for="t in texts.endingTitle" v-html="userNameText(t)"></h1>
                <p v-for="t in texts.endingText" v-html="t"></p>
            </header>
            <footer class="intro__footer">
                <button type="button" class="btn-secondary" @click="refresh">
                    <span v-for="t in texts.resetButton" v-html="t"></span>
                </button>
            </footer>
        </main>
    `,
};
