window.AppComponents["app-intro"] = {
    emits: ["connect"],
    props: {
        loading: {
            default: false,
        },
        authenticated: {
            default: false,
        },
        texts: {
            type: Object,
            default: function () { return window.texts; }
        }
    },
    methods: {
        userNameText: function (text) {
            return window.helpers.userNameText(text, this.authenticated);
        },
    },
    template: `
        <main class="intro">
            <header class="intro__header">
                <h1 v-for="t in texts.introTitle" v-html="userNameText(t)"></h1>
                <p v-for="t in texts.introText" v-html="t"></p>
            </header>
            <footer class="intro__footer">
                <p v-for="t in texts.introPreAuth" v-html="t" id="intro-name-label"></p>
                <form class="intro__form" name="authentication" @submit.prevent="$emit('connect')">
                    <div class="input">
                        <input
                            :placeholder="texts.nameInputPlaceholder[0]"
                            aria-labelledby="intro-name-label"
                            autocomplete="given-name"
                            maxlength="80"
                            v-model.trim="authenticated.userName"
                            required />
                        <span class="focus"></span>
                    </div>
                    <button :disabled="!authenticated.userName || loading" :aria-busy="loading ? 'true' : 'false'" class="btn-primary" type="submit">
                        <span v-for="t in (loading ? texts.loading : texts.start)" v-html="t"></span>
                    </button>
                </form>
            </footer>
        </main>
    `,
};
