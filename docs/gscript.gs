/**
 * Apps Script do Open Card Sorter.
 *
 * Aba "Setup": cartões a partir da linha 4 (coluna A = nome, coluna B = descrição opcional).
 * Aba "Forms": respostas. Cada linha = id, data, participante, nome do grupo, cartões em ordem.
 *
 * Publique como app da web (Executar como: você; Quem pode acessar: qualquer pessoa)
 * e use o ID da implantação no parâmetro ?gs= do formulário.
 */
var READ_SHEET_NAME = "Setup";
var CARDS_RANGE = "A4:B";
var WRITE_SHEET_NAME = "Forms";
var MAX_CELL_LENGTH = 500;

function doGet(e) {
  try {
    var type = e && e.parameter ? e.parameter.type : "getCards";
    if (type && type !== "getCards") return json_({ status: "error", message: "Tipo inválido" });

    var sheet = getSheet_(READ_SHEET_NAME);
    var cards = sheet.getRange(CARDS_RANGE).getValues()
      .filter(function (row) { return String(row[0]).trim() !== ""; }) // aceita números também
      .map(function (row) { return [String(row[0]).trim(), String(row[1] || "").trim()]; });

    return json_({ status: "success", result: cards });
  } catch (err) {
    return json_({ status: "error", message: String(err) });
  }
}

function doPost(e) {
  if (!e || !e.parameter || e.parameter.type !== "write") {
    return json_({ status: "error", message: "Tipo inválido" });
  }

  // evita que duas respostas simultâneas escrevam na mesma linha
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(30000);

    var rows = JSON.parse(e.parameter.values);
    if (!Array.isArray(rows) || !rows.length) throw new Error("Nenhum grupo enviado");

    var clean = rows.map(function (columns) {
      if (!Array.isArray(columns)) throw new Error("Formato inválido");
      return columns.map(sanitize_);
    });

    // setValues exige linhas do mesmo tamanho
    var width = clean.reduce(function (max, r) { return Math.max(max, r.length); }, 0);
    var padded = clean.map(function (r) {
      while (r.length < width) r.push("");
      return r;
    });

    var sheet = getSheet_(WRITE_SHEET_NAME);
    sheet.getRange(sheet.getLastRow() + 1, 1, padded.length, width).setValues(padded);
    SpreadsheetApp.flush();

    return json_({ status: "success" });
  } catch (err) {
    return json_({ status: "error", message: String(err) });
  } finally {
    lock.releaseLock();
  }
}

function getSheet_(name) {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(name);
  if (!sheet) throw new Error('Aba "' + name + '" não encontrada');
  return sheet;
}

// Texto simples, com tamanho limitado e sem virar fórmula na planilha
function sanitize_(value) {
  var text = String(value == null ? "" : value).slice(0, MAX_CELL_LENGTH);
  return /^[=+\-@]/.test(text) ? "'" + text : text;
}

function json_(data) {
  return ContentService
    .createTextOutput(JSON.stringify(data))
    .setMimeType(ContentService.MimeType.JSON);
}
