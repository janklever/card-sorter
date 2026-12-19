// ids estáveis para os grupos (as chaves do v-for dependem disso)
let groupUid = 100;

const app = Vue.createApp({
    data: () => ({
        texts: window.texts,
        alert: {
            open: false,
            title: [``],
            text: [ `` ],
            buttons: [
                { class: [`btn-primary`], text: [``], action: "close" }
            ]
        },
        /**
        * @param activityType "open", "closed"
        */
        activityType: "open",
        loading: false,
        authenticated: {
            userName: null,
        },
        started: false,
        completed: false,
        SCRIPT_URL: null,
        dragging: false,
        draggingGroup: false,
        stack: [
            {
                list: [
                    {
                        id: 1,
                        name: "Item 1",
                        info: "Abacate",
                    },
                    {
                        id: 2,
                        name: "Item 2",
                    },
                    {
                        id: 3,
                        name: "Item 3",
                    },
                ]
            },
        ],
        originalStack: [{ list: [] }],
        groups: [
            {
                id: 10,
                list: [
                    {
                        id: 4,
                        name: "Item 4",
                    },
                    {
                        id: 5,
                        name: "Item 5",
                    },
                    {
                        id: 6,
                        name: "Item 6",
                    },
                ]
            },
            {
                id: 11,
                list: [
                    {
                        id: 7,
                        name: "Item 7",
                    },
                    {
                        id: 8,
                        name: "Item 8",
                    },
                    {
                        id: 9,
                        name: "Item 9",
                    },
                ]
            }
        ],

        animateStep: true,
    }),
    created: function(){
        const scriptId = this.getParameterByName("gs");
        // aceita só IDs válidos de implantação do Apps Script
        this.SCRIPT_URL = scriptId && /^[\w-]+$/.test(scriptId)
            ? `https://script.google.com/macros/s/${scriptId}/exec`
            : null;

        try {
            this.authenticated.userName = window.localStorage.getItem("userName") || this.authenticated.userName;
        } catch (e) { /* modo privado ou storage bloqueado */ }
        this.setOriginalStack()
    },
    beforeMount: function() {
        document.title = this.texts.appTitle.join(" ");

        // apply gaps if card sorting is of type="open"
        if(this.activityType=="open"){
            this.groups = this.getGroupGaps(this.groups);
        }
    },
    watch: {
        activeSteps: function(newVal, oldVal) {
            if (JSON.stringify(newVal) != JSON.stringify(oldVal)) this.animateStep = true;
        }
    },
    computed: {
        sidebarCardsGrouped: function() {
            let allCards = this.originalStack[0] ? this.originalStack[0].list.length : 0;
            let sidebarCardsRemaining = this.stack[0].list.filter((o) => o.name).length;
            return allCards - sidebarCardsRemaining;
        },
        groupedCardsCounter: function() {
            let split = this.texts.sidebarSubtitle[0].split("%n");
            let allCards = this.originalStack[0] ? this.originalStack[0].list.length : 0;
            return `<strong>${this.sidebarCardsGrouped}</strong>${split[1]}${allCards}${split[2]}`;
        },
        namedGroups: function() {
            return this.cardGroups.filter((l) => l.title && l.title.trim());
        },
        cardGroups: function() {
            return this.groups.filter((g) => g.list.length);
        },
        finishedSteps: function() {
            return this.sidebarCardsGrouped !== 0 &&
                !!this.originalStack[0] && this.originalStack[0].list.length === this.sidebarCardsGrouped &&
                this.namedGroups.length === this.cardGroups.length;
        },
        activeSteps: function() {
            // check which steps are already satisfied and hide them
            // CHECK STEP 1 - if no group is created
            if (this.sidebarCardsGrouped == 0) {
                return this.getStepsByIndexes([0]);
            } // CHECK STEP 2 - if all cards were grouped
            else if (this.originalStack[0] && this.originalStack[0].list.length != this.sidebarCardsGrouped) {
                return this.getStepsByIndexes([1]);
            } // CHECK STEP 3 - if all groups are named
            else if (this.namedGroups.length != this.cardGroups.length ) {
                return this.getStepsByIndexes([2, 3]);
            } // CHECK STEP 4 - all done!
            else return this.getStepsByIndexes([3, 4]);
        },
    },
    methods: {
        setOriginalStack: function(g){
            let groups = g || this.stack.concat(this.groups);
            let stack = [{ list: [] }];
            groups.forEach((g) => stack[0].list = stack[0].list.concat(g.list));
            this.originalStack = stack;
        },
        getParameterByName: function (name, url) {
            if (!url) url = window.location.href;
            name = name.replace(/[\[\]]/g, '\\$&');
            var regex = new RegExp('[?&]' + name + '(=([^&#]*)|&|#|$)'),
                results = regex.exec(url);
            if (!results) return null;
            if (!results[2]) return '';
            return decodeURIComponent(results[2].replace(/\+/g, ' '));
        },
        // Fisher-Yates
        shuffleArray: function (array) {
            for (let i = array.length - 1; i > 0; i--) {
                const j = Math.floor(Math.random() * (i + 1));
                [array[i], array[j]] = [array[j], array[i]];
            }
            return array;
        },
        userNameText: function(text) {
            return window.helpers.userNameText(text, this.authenticated);
        },
        connect: function() {
            try {
                window.localStorage.setItem("userName", this.authenticated.userName);
            } catch (e) { /* modo privado ou storage bloqueado */ }
            this.getSpreadsheetCards();
        },
        openAlert: function(key) {
            const a = this.texts.alerts[key];
            this.alert = { open: true, title: a.title, text: a.text, buttons: a.buttons };
        },
        refresh: function(){
            window.location.reload();
        },
        getStepsByIndexes: function(arr) {
            return arr.map((i) => this.texts.steps[i]);
        },
        getStepsHtml: function(steps){
            let html = `<div class="app-step">`;
            html += steps.map((step) => {
                return step.title.map((t) => `<h2 class="app-step__title">${this.userNameText(t)}</h2>`) +
                    `<div class="app-step__text">` +
                        step.text.map((t) => `<p>${this.userNameText(t)}</p>`).join("") +
                    `</div>`
            }).join("");
            html += `</div>`;
            return html;
        },
        showSimpleAlert: function(alert){
            // conteúdo vem da planilha: escapar antes de ir para v-html
            const esc = window.helpers.escapeHtml;
            this.alert = {
                open: true,
                title: [esc(alert.title)],
                text: [esc(alert.text)],
                buttons: this.texts.alerts.generic.buttons,
            };
        },
        alertSteps: function(){
            let html = this.getStepsHtml(this.texts.steps);
            this.alert = {
                open: true,
                title: this.texts.alerts.steps.title,
                textHtml: html,
                buttons: this.texts.alerts.steps.buttons,
                style: {
                    maxWidth: "800px"
                },
            };
        },
        closeAlert: function(){ this.alert.open = false },
        finish: function() {
            if(!this.finishedSteps){
                const html = `<p>${this.texts.stepsRemainingText}</p>` + this.getStepsHtml(this.activeSteps);
                this.alert = {
                    open: true,
                    title: this.texts.stepsRemainingTitle,
                    textHtml: html,
                    buttons: this.texts.alerts.steps.buttons,
                    style: {
                        maxWidth: "800px"
                    },
                };

            } else if (!this.loading) this.saveToSheets();
        },
        requestScript: async function(options) {
            const res = await fetch(this.SCRIPT_URL + (options && options.query ? options.query : ""), {
                method: options && options.body ? "POST" : "GET",
                // form-urlencoded é uma "simple request": evita o preflight de CORS,
                // que o Apps Script não responde
                headers: options && options.body ? { "Content-Type": "application/x-www-form-urlencoded;charset=UTF-8" } : undefined,
                body: options && options.body ? options.body : undefined,
                redirect: "follow",
            });
            if (!res.ok) throw new Error(`HTTP ${res.status}`);
            const data = await res.json();
            if (!data || data.status !== "success") throw new Error(data && data.message ? data.message : "Resposta inválida do Apps Script");
            return data;
        },
        getSpreadsheetCards: async function(){
            if (!this.SCRIPT_URL) return this.openAlert("noKeys");
            if (this.loading) return;
            this.loading = true;
            try {
                const data = await this.requestScript({ query: "?type=getCards" });
                const cards = Array.isArray(data.result) ? data.result : [];
                // embaralha para evitar viés pela ordem em que a lista foi escrita
                const original = this.shuffleArray(cards).map((cell, i) => ({
                    id: i + 1,
                    name: String(cell[0]).trim(),
                    info: cell[1] ? String(cell[1]).trim() : "",
                }));
                this.stack[0].list = original;
                this.groups = this.getGroupGaps([]);
                this.setOriginalStack();
                this.started = true;
            } catch (err) {
                console.error("Falha ao carregar cartões:", err);
                this.openAlert("noSheet");
            } finally {
                this.loading = false;
            }
        },
        saveToSheets: async function() {
            this.loading = true;
            const now = new Date();
            const id = String(now.getTime());
            const date = `${now.toLocaleDateString("pt-BR")} ${now.toLocaleTimeString("pt-BR")}`;

            // cada linha: id, data, participante, nome do grupo, cartões em ordem de relevância
            const rows = this.cardGroups.map((group) => [
                id,
                date,
                this.authenticated.userName,
                group.title.trim(),
                ...group.list.map((item) => item.name),
            ]);
            try {
                await this.requestScript({
                    body: `type=write&values=${encodeURIComponent(JSON.stringify(rows))}`,
                });
                this.completed = true;
            } catch (err) {
                console.error("Falha ao salvar:", err);
                this.openAlert("saveFail");
            } finally {
                this.loading = false;
            }
        },
        // Opções do v-sortable para uma lista de cartões.
        // key = "stack" (barra lateral) ou o índice do grupo em this.groups
        cardListOptions: function(key) {
            return {
                key: key,
                options: { group: "cards", draggable: ".sortable-card" },
                onStart: () => { this.dragging = true; },
                onEnd: (move) => { this.dragging = false; this.moveCard(move); },
            };
        },
        // Opções do v-sortable para reordenar os grupos pela alça
        groupListOptions: function() {
            return {
                key: "groups",
                options: { group: "groups", draggable: ".card-group", handle: ".card-group__handle" },
                onStart: () => { this.draggingGroup = true; },
                onEnd: (move) => { this.draggingGroup = false; this.moveGroup(move); },
            };
        },
        getListByKey: function(key) {
            return key === "stack" ? this.stack[0].list : this.groups[key].list;
        },
        getCardGroups: function(_list){
            const list = _list || this.groups;
            return list.filter((g) => g.list && g.list.length);
        },
        getGroupGaps: function(list) {
            // prepare for applying gaps
            let rawGroups = this.getCardGroups(list);
            // first item is a gap
            const groups = [ { id: "gap-0", list: [] } ];
            // add groups and gaps after
            rawGroups.forEach((gg, index) => {
                // grupos mantêm o id; um espaço vazio que recebeu cartões ganha id novo
                const id = typeof gg.id === "number" ? gg.id : ++groupUid;
                groups.push({ id: id, list: gg.list.splice(0), title: gg.title || "" });
                groups.push({ id: `gap-${index + 1}`, list: [] });
            });
            return groups;
        },
        moveGroup: function({ oldIndex, newIndex }) {
            if (oldIndex === newIndex || oldIndex == null || newIndex == null) return;
            const groups = this.cardGroups.slice();
            const [moved] = groups.splice(oldIndex, 1);
            groups.splice(newIndex, 0, moved);
            this.groups = this.getGroupGaps(groups);
        },
        moveCard: function({ from, to, oldIndex, newIndex }) {
            if (from === to && oldIndex === newIndex) return;
            if (oldIndex == null || newIndex == null) return;
            const source = this.getListByKey(from);
            const target = this.getListByKey(to);
            const [card] = source.splice(oldIndex, 1);
            target.splice(newIndex, 0, card);

            // apply gaps if card sorting is of type="open"
            if (this.activityType == "open") {
                this.groups = this.getGroupGaps(this.groups);
            }
        },
        deleteGroup: function(group, index) {
            // get items from the list and push them to original list (sidebar)
            const items = this.groups[index].list.filter((i) => i.name);
            items.forEach((item) => this.stack[0].list.push(item));

            this.groups.splice(index, 1);
            this.groups = this.getGroupGaps();
        },
    }
});

Object.entries(window.AppComponents).forEach(([name, component]) => app.component(name, component));
app.directive("sortable", window.AppDirectives.sortable);
app.mount("#app");
