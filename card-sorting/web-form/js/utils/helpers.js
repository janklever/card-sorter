/**
 * Funções utilitárias compartilhadas pelos componentes.
 * Carregar antes dos componentes (ver index.html).
 */
window.AppComponents = window.AppComponents || {};

window.helpers = {
    /**
     * Escapa caracteres especiais de HTML.
     * Use sempre que um texto vindo do usuário ou da planilha
     * for inserido em um contexto que usa v-html.
     */
    escapeHtml: function (value) {
        return String(value == null ? "" : value)
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#39;");
    },

    /** Primeiro nome do participante, já escapado para uso em v-html. */
    firstName: function (authenticated) {
        var name = authenticated && authenticated.userName ? String(authenticated.userName).trim().split(/\s+/)[0] : "";
        return window.helpers.escapeHtml(name);
    },

    /** Substitui %userNameComma e %userName nos textos. */
    userNameText: function (text, authenticated) {
        var name = window.helpers.firstName(authenticated);
        return String(text)
            .replace(/%userNameComma/g, name ? ", " + name : "")
            .replace(/%userName/g, name);
    },
};
