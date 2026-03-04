/**
 * @type {speechrecognition}
 * @private 
 */
var speechrecognition;

function startRecognition(language, onResult, onError, keepListening, silenceTimeout, confidenceThreshold, onInterimResult, onStatusChange) {}
function stopRecognition() {}
function pauseRecognition() {}
function resumeRecognition() {}
function isRecording() {}
function getStatus() {}
function setLanguage(language) {}
function setConfidenceThreshold(value) {}
function setMaxAlternatives(n) {}
function setOnAlternatives(callback) {}
function setNoiseFilter(enabled) {}
function setOnSilenceDetected(callback) {}
function addVoiceCommand(command, callback) {}
function removeVoiceCommand(command) {}
function clearVoiceCommands() {}
function setSynonyms(command, synonyms) {}
function getLastResult() {}
function getHistory() {}
function clearHistory() {}
