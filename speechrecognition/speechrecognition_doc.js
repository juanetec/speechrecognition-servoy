/**
 * Starts the speech recognition service in the browser.
 * Uses the Web Speech API (SpeechRecognition / webkitSpeechRecognition).
 * Returns false if the browser does not support speech recognition or if recognition is already active.
 *
 * @param {String} [language] BCP-47 language tag (e.g. 'es-ES', 'en-US', 'fr-FR'). Default: 'es-ES'.
 * @param {Function} [onResult] Callback fired when a final result is available. Receives (text {String}, confidence {Number}).
 * @param {Function} [onError] Callback fired on recognition errors (except 'no-speech'). Receives (error {String}).
 * @param {Boolean} [keepListening] If true, restarts automatically after each silence pause. Default: false.
 * @param {Number} [silenceTimeout] Milliseconds of silence before stopping the session. Default: 1000.
 * @param {Number} [confidenceThreshold] Minimum confidence (0-1) to fire onResult. Default: 0 (accept all).
 * @param {Function} [onInterimResult] Callback with partial real-time results while speaking. Receives (text {String}).
 * @param {Function} [onStatusChange] Callback fired on status changes. Receives (status {String}): 'idle', 'listening', 'paused' or 'stopped'.
 * @return {Boolean} true if started successfully, false otherwise.
 *
 * @example
 * plugins.speechrecognition.startRecognition('es-ES', onResult, onError, true, 1500, 0.6,
 *     function(interim) { forms.myForm.elements.txt.text = interim; },
 *     function(status)  { application.output('Status: ' + status); }
 * );
 */
function startRecognition(language, onResult, onError, keepListening, silenceTimeout, confidenceThreshold, onInterimResult, onStatusChange) {}

/**
 * Stops speech recognition immediately and prevents any automatic restart.
 * Safe to call even if recognition is not active. Status becomes 'stopped'.
 *
 * @example
 * plugins.speechrecognition.stopRecognition();
 */
function stopRecognition() {}

/**
 * Pauses recognition temporarily without losing configuration, history or registered commands.
 * The microphone is released but the service remembers all settings.
 * Use resumeRecognition() to continue. Status becomes 'paused'.
 * Returns false if recognition is not currently active.
 *
 * @return {Boolean} true if paused successfully, false if not currently listening.
 *
 * @example
 * plugins.speechrecognition.pauseRecognition();
 */
function pauseRecognition() {}

/**
 * Resumes recognition after a pauseRecognition() call, restoring the same configuration.
 * Returns false if recognition is not in 'paused' state.
 *
 * @return {Boolean} true if resumed successfully, false if not currently paused.
 *
 * @example
 * plugins.speechrecognition.resumeRecognition();
 */
function resumeRecognition() {}

/**
 * Returns whether speech recognition is currently active and listening.
 * Note: returns false when paused — use getStatus() to distinguish between 'paused' and 'stopped'.
 *
 * @return {Boolean} true if status is 'listening', false otherwise.
 *
 * @example
 * if (plugins.speechrecognition.isRecording()) {
 *     plugins.speechrecognition.stopRecognition();
 * }
 */
function isRecording() {}

/**
 * Returns the current status of the service.
 *
 * Possible values:
 *  - 'idle'      : Service has not been started yet since page load.
 *  - 'listening' : Microphone is active and listening.
 *  - 'paused'    : Temporarily paused, can be resumed.
 *  - 'stopped'   : Stopped, must call startRecognition() again to use.
 *
 * @return {String} Current status: 'idle', 'listening', 'paused' or 'stopped'.
 *
 * @example
 * var status = plugins.speechrecognition.getStatus();
 * application.output('Status: ' + status);
 */
function getStatus() {}

/**
 * Changes the recognition language. Takes effect on the next recognition session.
 *
 * @param {String} language BCP-47 language tag (e.g. 'es-ES', 'en-US', 'ca-ES', 'fr-FR', 'de-DE').
 *
 * @example
 * plugins.speechrecognition.setLanguage('en-US');
 */
function setLanguage(language) {}

/**
 * Sets the minimum confidence threshold for accepted results.
 * Results below this threshold are silently discarded and do not fire onResult.
 * Can be changed at any time, including while recognition is active.
 *
 * @param {Number} value Confidence between 0 (accept all) and 1 (perfect only). Recommended: 0.5 - 0.8.
 *
 * @example
 * plugins.speechrecognition.setConfidenceThreshold(0.7);
 */
function setConfidenceThreshold(value) {}

/**
 * Sets how many alternative transcriptions the browser should return per result.
 * When n > 1, the onAlternatives callback (set via setOnAlternatives) will receive an array of options.
 * Maximum value is 5. Default: 1.
 *
 * @param {Number} n Number of alternatives (1-5).
 *
 * @example
 * plugins.speechrecognition.setMaxAlternatives(3);
 * plugins.speechrecognition.setOnAlternatives(function(alternatives) {
 *     // alternatives = [{text, confidence}, {text, confidence}, ...]
 *     for (var i = 0; i < alternatives.length; i++) {
 *         application.output(i + ': ' + alternatives[i].text + ' (' + alternatives[i].confidence + ')');
 *     }
 * });
 */
function setMaxAlternatives(n) {}

/**
 * Registers a callback to receive all recognition alternatives when maxAlternatives > 1.
 * The callback is fired on every final result regardless of voice commands or confidence threshold.
 * Receives an array of objects: [{text {String}, confidence {Number}}, ...] ordered by confidence descending.
 *
 * @param {Function} callback Function receiving (alternatives {Object[]}). Pass null to remove.
 *
 * @example
 * plugins.speechrecognition.setOnAlternatives(function(alts) {
 *     application.output('Best: ' + alts[0].text + ' / Alt: ' + alts[1].text);
 * });
 */
function setOnAlternatives(callback) {}

/**
 * Enables or disables the noise filter. When enabled, short results (1-2 words) with
 * confidence below 0.6 are automatically discarded as ambient noise.
 * Particularly useful in noisy environments like workshops or warehouses.
 * Default: false (disabled).
 *
 * @param {Boolean} enabled true to enable noise filtering, false to disable.
 *
 * @example
 * plugins.speechrecognition.setNoiseFilter(true);
 */
function setNoiseFilter(enabled) {}

/**
 * Registers a callback that fires when silence is detected (just before the session stops).
 * Useful for updating the UI to show that the user has stopped speaking,
 * for example dimming a recording indicator before the microphone fully closes.
 *
 * @param {Function} callback Function with no parameters. Pass null to remove.
 *
 * @example
 * plugins.speechrecognition.setOnSilenceDetected(function() {
 *     forms.myForm.elements.lblStatus.text = 'Procesando...';
 * });
 */
function setOnSilenceDetected(callback) {}

/**
 * Registers a voice command. When a final result contains the command text (or any of its synonyms),
 * the associated callback fires instead of onResult.
 * If the same command is registered twice, the previous callback is replaced.
 * Use setSynonyms() to add alternative phrasings for the same command.
 *
 * @param {String} command Keyword or phrase to listen for (case-insensitive, partial match).
 * @param {Function} callback Function called when the command is detected. Receives (fullText {String}).
 *
 * @example
 * plugins.speechrecognition.addVoiceCommand('guardar', function(text) {
 *     forms.myForm.controller.save();
 * });
 * plugins.speechrecognition.addVoiceCommand('siguiente', function() { controller.getNextRecord(); });
 * plugins.speechrecognition.addVoiceCommand('anterior',  function() { controller.getPreviousRecord(); });
 */
function addVoiceCommand(command, callback) {}

/**
 * Removes a previously registered voice command and all its synonyms.
 * Silently ignored if the command does not exist.
 *
 * @param {String} command The keyword of the command to remove.
 *
 * @example
 * plugins.speechrecognition.removeVoiceCommand('guardar');
 */
function removeVoiceCommand(command) {}

/**
 * Removes all registered voice commands and their synonyms.
 * After this call all recognized text goes to the onResult callback.
 *
 * @example
 * plugins.speechrecognition.clearVoiceCommands();
 */
function clearVoiceCommands() {}

/**
 * Registers synonym phrases for an existing voice command.
 * When any synonym is detected in the recognized text, the command callback fires.
 * The command must have been previously registered with addVoiceCommand().
 * Calling setSynonyms again for the same command replaces the previous synonyms.
 *
 * @param {String} command The command keyword to add synonyms to.
 * @param {Object} synonyms Array of synonym strings (e.g. ['graba', 'salvar', 'save']).
 *
 * @example
 * plugins.speechrecognition.addVoiceCommand('guardar', onGuardar);
 * plugins.speechrecognition.setSynonyms('guardar', ['graba', 'salvar', 'save', 'grabar']);
 *
 * @example
 * plugins.speechrecognition.addVoiceCommand('cancelar', onCancelar);
 * plugins.speechrecognition.setSynonyms('cancelar', ['cancela', 'cancel', 'descartar']);
 */
function setSynonyms(command, synonyms) {}

/**
 * Returns the last successfully recognized result.
 * Persists until clearHistory() is called or a new result arrives.
 * Returns null if no result has been recognized yet in this session.
 *
 * The returned object contains:
 *  - text       {String} : The recognized text.
 *  - confidence {Number} : Confidence value between 0 and 1.
 *  - timestamp  {String} : ISO 8601 timestamp.
 *
 * @return {Object} Last result object {text, confidence, timestamp} or null.
 *
 * @example
 * var last = plugins.speechrecognition.getLastResult();
 * if (last) application.output('Last: ' + last.text + ' (' + last.confidence + ')');
 */
function getLastResult() {}

/**
 * Returns the full recognition history for the current session.
 * Only final results that passed confidence threshold and noise filter are stored.
 * Voice command matches are also included in the history.
 *
 * Each entry contains:
 *  - text       {String} : The recognized text.
 *  - confidence {Number} : Confidence value between 0 and 1.
 *  - timestamp  {String} : ISO 8601 timestamp.
 *
 * @return {Object} Array of result objects [{text, confidence, timestamp}, ...].
 *
 * @example
 * var history = plugins.speechrecognition.getHistory();
 * for (var i = 0; i < history.length; i++) {
 *     application.output(history[i].timestamp + ' | ' + history[i].text);
 * }
 */
function getHistory() {}

/**
 * Clears the recognition history array and resets the last result to null.
 * Does not affect active recognition, registered commands or synonyms.
 *
 * @example
 * plugins.speechrecognition.clearHistory();
 */
function clearHistory() {}
