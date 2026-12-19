# Card Sorter

Ferramentas para card sorting aberto: um formulário web onde a pessoa participante agrupa e nomeia cartões, com as respostas salvas no Google Sheets, e scripts em R para analisar os resultados.

## Estrutura

| Pasta | O que tem |
| --- | --- |
| `docs/` | Formulário web (Vue 3 + SortableJS, sem etapa de build). Fonte principal. |
| `docs/gscript.gs` | Apps Script que lê os cartões e grava as respostas na planilha. |
| `card-sorting/web-form/` | Cópia espelhada de `docs/`, usada pelo link da página inicial. |
| `card-sorting/*.R` | Análise: clusterização hierárquica e matriz de confiança (app Shiny em `app.R`). |
| `tests/` | Teste ponta a ponta do formulário com Playwright. |

> As duas cópias do formulário existem porque o GitHub Pages pode estar servindo a raiz ou a pasta `docs/`. Edite sempre `docs/` e rode `npm run sync` para atualizar o espelho. Quando a origem do Pages estiver definida, a cópia que sobrar pode ser removida.

## Como configurar um estudo

1. Crie uma planilha no Google Sheets com duas abas:
   - **Setup**: cartões a partir da linha 4. Coluna A = nome do cartão, coluna B = descrição opcional (aparece no ícone de informação).
   - **Forms**: recebe as respostas. Cada linha = id, data, participante, nome do grupo e os cartões em ordem de relevância.
2. Na planilha, abra **Extensões > Apps Script** e cole o conteúdo de `docs/gscript.gs`.
3. **Implantar > Nova implantação > App da Web**: executar como você, acesso para qualquer pessoa.
4. Copie o ID da implantação (o trecho entre `/s/` e `/exec` na URL) e compartilhe o link do formulário:
   `https://<seu-usuario>.github.io/card-sorter/?gs=<ID_DA_IMPLANTACAO>`

Sempre que alterar o Apps Script, publique uma **nova versão** da implantação para a mudança valer.

## Como o formulário funciona

- `js/vendor/`: Vue 3 e SortableJS, versões fixas copiadas do npm (`vue/dist/vue.global.prod.js` e `sortablejs/Sortable.min.js`). Para atualizar, troque os arquivos e rode o teste.
- `js/directives/sortable.js`: diretiva `v-sortable`. Ao soltar um cartão, ela devolve o elemento ao lugar e o app muda os dados; quem redesenha a tela é sempre o Vue.
- `js/components/`: componentes registrados em `window.AppComponents` e montados em `app.js`.
- `js/texts/texts.js`: todos os textos da interface.

## Rodar localmente

```bash
npm start            # serve a pasta docs/
npm run check        # checa a sintaxe dos JS e se o espelho está igual a docs/
npm run sync         # copia docs/ para card-sorting/web-form/
```

Teste ponta a ponta (simula o Apps Script, não precisa de planilha):

```bash
pip install playwright && playwright install chromium
python tests/e2e_test.py
```

## Análise em R

Os CSVs de entrada ficam em `card-sorting/data/`: um arquivo por participante, uma coluna por grupo (cabeçalho = nome do grupo, linhas = cartões em ordem).

```r
install.packages(c("shiny", "rlist", "ggplot2", "ggdendro", "corrplot"))
shiny::runApp("card-sorting")
```

Ou rode `card-sorting/script.R` passo a passo no RStudio, a partir da pasta `card-sorting`.

## Próximos passos

Veja `docs/Readme.md`.
