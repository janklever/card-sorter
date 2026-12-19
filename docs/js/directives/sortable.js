/**
 * Diretiva v-sortable: liga uma lista do DOM à SortableJS.
 *
 * Quem decide a ordem é sempre o estado do Vue. Ao soltar, a diretiva
 * devolve o elemento ao lugar de origem e avisa o app (onEnd) com
 * { from, to, oldIndex, newIndex }. O app altera os dados e o Vue
 * redesenha a lista. Assim o DOM nunca fica fora de sincronia.
 *
 * Uso: v-sortable="{ key, options, onStart, onEnd }"
 *   key      identifica a lista (ex.: "stack" ou o índice do grupo)
 *   options  opções da SortableJS (group, draggable, handle...)
 */
window.AppDirectives = window.AppDirectives || {};

window.AppDirectives.sortable = {
    mounted: function (el, binding) {
        el._sortableValue = binding.value;
        var nextSibling = null;

        var defaults = {
            animation: 150,
            ghostClass: "sortable-ghost",
            chosenClass: "sortable-chosen",
            dragClass: "sortable-drag",
            // no toque, espera um pouco antes de arrastar para não travar a rolagem
            delay: 150,
            delayOnTouchOnly: true,
            emptyInsertThreshold: 16,
            onStart: function (evt) {
                nextSibling = evt.item.nextSibling;
                var value = el._sortableValue;
                if (value.onStart) value.onStart(evt);
            },
            onEnd: function (evt) {
                var value = el._sortableValue;
                var payload = {
                    from: evt.from._sortableValue.key,
                    to: evt.to._sortableValue.key,
                    oldIndex: evt.oldDraggableIndex,
                    newIndex: evt.newDraggableIndex,
                };
                // desfaz a mudança feita pela SortableJS no DOM
                if (evt.item.parentNode !== evt.from || evt.item.nextSibling !== nextSibling) {
                    evt.from.insertBefore(evt.item, nextSibling);
                }
                if (value.onEnd) value.onEnd(payload, evt);
            },
        };

        el._sortable = Sortable.create(el, Object.assign(defaults, binding.value.options || {}));
    },
    updated: function (el, binding) {
        // o índice de um grupo muda quando a lista é recriada
        el._sortableValue = binding.value;
    },
    beforeUnmount: function (el) {
        if (el._sortable) el._sortable.destroy();
        el._sortable = null;
    },
};
