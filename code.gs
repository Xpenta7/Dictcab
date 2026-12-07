const WORD_HEADERS = [
  'Id', 'English', 'Thai', 'Type', 'Source', 'SourceName', 'Status', 'Date', 'Color', 'Frequency',
  'ContextSentence', 'SceneNote', 'AiExplanation', 'ExampleSentence', 'Difficulty', 'ReviewDueDate',
  'MasteryLevel', 'CorrectCount', 'WrongCount', 'LastReviewed'
];
const IMAGE_HEADERS = ['Source', 'SourceName', 'ImageUrl', 'Provider', 'ExternalId'];
const QUIZ_HEADERS = ['Date', 'Score', 'Total', 'Percent', 'Details'];

function getOrCreateSheet_(ss, name, headers) {
  var sheet = ss.getSheetByName(name) || ss.insertSheet(name);
  if (sheet.getLastRow() === 0) sheet.appendRow(headers);
  return sheet;
}

function resetSheet_(sheet, headers) {
  sheet.clear();
  sheet.appendRow(headers);
}

function readObjects_(sheet) {
  if (!sheet || sheet.getLastRow() < 2) return [];
  var values = sheet.getDataRange().getValues();
  var headers = values.shift().map(String);
  return values
    .filter(function(row) { return row.some(function(cell) { return cell !== ''; }); })
    .map(function(row) {
      var item = {};
      headers.forEach(function(header, index) { item[header] = row[index]; });
      return item;
    });
}

function doPost(e) {
  try {
    var data = JSON.parse(e.postData.contents || '{}');
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var sheetWords = getOrCreateSheet_(ss, 'Words', WORD_HEADERS);
    var sheetSettings = getOrCreateSheet_(ss, 'Settings', ['Key', 'Value']);
    var sheetImages = getOrCreateSheet_(ss, 'Images', IMAGE_HEADERS);
    var sheetMetadata = getOrCreateSheet_(ss, 'Metadata', ['Artist', 'Platform', 'Year', 'Rating']);
    var sheetQuizHistory = getOrCreateSheet_(ss, 'QuizHistory', QUIZ_HEADERS);

    if (data.mode === 'quick_add') {
      sheetWords.appendRow([
        data.id || Utilities.getUuid(), data.word || '', '', 'Noun', data.source || 'General',
        data.sourceName || 'Quick Add', 'active', new Date(), data.color || '', 1,
        data.contextSentence || '', data.sceneNote || '', '', '', 'Normal', '', 0, 0, 0, ''
      ]);
      return ContentService.createTextOutput('Success');
    }

    resetSheet_(sheetWords, WORD_HEADERS);
    if (data.words && data.words.length) {
      var rows = data.words.map(function(w) {
        return [
          w.id || '', w.en || '', w.th || '', w.type || 'Noun', w.source || 'General',
          w.sourceName || '', w.status || 'active', w.date || '', w.color || '', (w.frequency === '' || w.frequency == null) ? 1 : w.frequency,
          w.contextSentence || '', w.sceneNote || '', w.aiExplanation || '', w.exampleSentence || '',
          w.difficulty || 'A1', w.reviewDueDate || '', w.masteryLevel || 0,
          w.correctCount || 0, w.wrongCount || 0, w.lastReviewed || ''
        ];
      });
      sheetWords.getRange(2, 1, rows.length, WORD_HEADERS.length).setValues(rows);
    }

    resetSheet_(sheetSettings, ['Key', 'Value']);
    var config = data.config || {};
    var settingsRows = [
      ['Username', config.username || ''],
      ['SysName', config.sysName || 'Dictcab'],
      ['DarkTheme', config.darkTheme ? 'TRUE' : 'FALSE'],
      ['TranslationSystem', config.TranslationSystem || 'Google Translate'],
      ['Last Sync', new Date().toLocaleString('th-TH')]
    ];
    sheetSettings.getRange(2, 1, settingsRows.length, 2).setValues(settingsRows);

    resetSheet_(sheetImages, IMAGE_HEADERS);
    if (data.images && data.images.length) {
      var imgRows = data.images.map(function(img) {
        return [img.source || '', img.sourceName || '', img.imageUrl || '', img.provider || '', img.externalId || ''];
      });
      sheetImages.getRange(2, 1, imgRows.length, IMAGE_HEADERS.length).setValues(imgRows);
    }

    resetSheet_(sheetMetadata, ['Artist', 'Platform', 'Year', 'Rating']);
    if (data.metadata && data.metadata.length) {
      var metaRows = data.metadata.map(function(m) { return [m.artist || '', m.platform || '', m.year || '', m.rating || '']; });
      sheetMetadata.getRange(2, 1, metaRows.length, 4).setValues(metaRows);
    }

    resetSheet_(sheetQuizHistory, QUIZ_HEADERS);
    if (data.quizHistory && data.quizHistory.length) {
      var quizRows = data.quizHistory.map(function(q) {
        return [q.date || '', q.score || 0, q.total || 0, q.percent || 0, JSON.stringify(q.details || [])];
      });
      sheetQuizHistory.getRange(2, 1, quizRows.length, QUIZ_HEADERS.length).setValues(quizRows);
    }

    return ContentService.createTextOutput('Sync Success');
  } catch (err) {
    return ContentService.createTextOutput('Error: ' + err.toString());
  }
}

function doGet() {
  try {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var wordsSheet = ss.getSheetByName('Words') || ss.getSheetByName('words') || ss.getSheets()[0];
  var words = readObjects_(wordsSheet).map(function(w) {
    return {
      id: w.Id || '',
      en: w.English || '',
      th: w.Thai || '',
      type: w.Type || 'Noun',
      source: w.Source || 'General',
      sourceName: w.SourceName || '',
      status: w.Status || 'active',
      date: w.Date || '',
      color: w.Color || '',
      frequency: (w.Frequency === '' || w.Frequency == null) ? 1 : w.Frequency,
      contextSentence: w.ContextSentence || '',
      sceneNote: w.SceneNote || '',
      aiExplanation: w.AiExplanation || '',
      exampleSentence: w.ExampleSentence || '',
      difficulty: w.Difficulty || 'A1',
      reviewDueDate: w.ReviewDueDate || '',
      masteryLevel: w.MasteryLevel || 0,
      correctCount: w.CorrectCount || 0,
      wrongCount: w.WrongCount || 0,
      lastReviewed: w.LastReviewed || ''
    };
  });

  var config = {};
  readObjects_(ss.getSheetByName('Settings')).forEach(function(row) { config[row.Key] = row.Value; });

  var images = readObjects_(ss.getSheetByName('Images')).map(function(img) {
    return {
      source: img.Source || '',
      sourceName: img.SourceName || '',
      imageUrl: img.ImageUrl || '',
      provider: img.Provider || '',
      externalId: img.ExternalId || ''
    };
  });

  var metadata = readObjects_(ss.getSheetByName('Metadata')).map(function(m) {
    return { artist: m.Artist || '', platform: m.Platform || '', year: m.Year || '', rating: m.Rating || '' };
  });

  var quizHistory = readObjects_(ss.getSheetByName('QuizHistory')).map(function(q) {
    var details = [];
    try { details = JSON.parse(q.Details || '[]'); } catch (err) {}
    return { date: q.Date || '', score: q.Score || 0, total: q.Total || 0, percent: q.Percent || 0, details: details };
  });

  var result = { ok: true, words: words, config: config, images: images, metadata: metadata, quizHistory: quizHistory };
  return ContentService.createTextOutput(JSON.stringify(result)).setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({ ok: false, error: String(err) })).setMimeType(ContentService.MimeType.JSON);
  }
}

