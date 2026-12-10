# Speech Recognition Service for Servoy

A Servoy ng2 web service plugin that brings browser-native speech recognition to your Servoy applications using the [Web Speech API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Speech_API).

> ⚠️ **Browser compatibility:** Chrome and Edge only. Firefox and Safari/iOS are not supported.

**Servoy compatibility:** Servoy 2025.x and 2026.03 or later (Angular 17 – 21). Verified against the Angular 21.2 linker used by Servoy 2026.03 / 2026.06 / 2026.12.

---

## Installation

1. Download `speechrecognition.zip`
2. In Servoy Developer, go to **Servoy Packages** panel
3. Click **Install package from file** and select the zip
4. Restart Servoy Developer
5. The service will be available as `plugins.speechrecognition`

---

## Quick Start

```javascript
plugins.speechrecognition.startRecognition(
    'es-ES',          // language
    onResult,         // callback for recognized text
    onError           // callback for errors
);

function onResult(text, confidence) {
    application.output('Recognized: ' + text + ' (' + confidence + ')');
}

function onError(error) {
    application.output('Error: ' + error);
}

// Stop manually
plugins.speechrecognition.stopRecognition();
```

---

## API Reference

### Core

| Method | Returns | Description |
|--------|---------|-------------|
| `startRecognition(language, onResult, onError, keepListening, silenceTimeout, confidenceThreshold, onInterimResult, onStatusChange)` | `Boolean` | Starts recognition. Returns `false` if already active or unsupported. |
| `stopRecognition()` | — | Stops recognition and prevents any automatic restart. |
| `pauseRecognition()` | `Boolean` | Temporarily pauses without losing configuration or history. |
| `resumeRecognition()` | `Boolean` | Resumes after a pause. |
| `isRecording()` | `Boolean` | Returns `true` only when status is `'listening'`. |
| `getStatus()` | `String` | Returns `'idle'`, `'listening'`, `'paused'` or `'stopped'`. |

### `startRecognition` Parameters

| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| `language` | String | `'es-ES'` | BCP-47 language tag (e.g. `'en-US'`, `'fr-FR'`). |
| `onResult` | Function | — | Fired on final result. Receives `(text, confidence)`. |
| `onError` | Function | — | Fired on errors (not on silence). Receives `(error)`. |
| `keepListening` | Boolean | `false` | Auto-restarts after each silence pause. |
| `silenceTimeout` | Number | `1000` | Milliseconds of silence before stopping the session. |
| `confidenceThreshold` | Number | `0` | Minimum confidence (0–1) to fire `onResult`. |
| `onInterimResult` | Function | — | Fired in real time while speaking. Receives `(text)`. |
| `onStatusChange` | Function | — | Fired on status changes. Receives `(status)`. |

### Configuration

| Method | Description |
|--------|-------------|
| `setLanguage(language)` | Changes the recognition language dynamically. |
| `setConfidenceThreshold(value)` | Sets minimum confidence (0–1) to accept a result. |
| `setNoiseFilter(enabled)` | Discards short results (1–2 words) with confidence < 0.6. |
| `setMaxAlternatives(n)` | Number of alternative transcriptions (1–5). Default: `1`. |
| `setOnAlternatives(callback)` | Callback receiving all alternatives as `[{text, confidence}]`. |
| `setOnSilenceDetected(callback)` | Callback fired just before the session stops due to silence. |

### Voice Commands

| Method | Description |
|--------|-------------|
| `addVoiceCommand(command, callback)` | Registers a keyword. When detected, fires `callback(fullText)` instead of `onResult`. |
| `removeVoiceCommand(command)` | Removes a command and all its synonyms. |
| `clearVoiceCommands()` | Removes all commands. |
| `setSynonyms(command, synonyms[])` | Adds alternative phrases that trigger the same command. |

### History

| Method | Returns | Description |
|--------|---------|-------------|
| `getLastResult()` | Object | Last result `{text, confidence, timestamp}` or `null`. |
| `getHistory()` | Object[] | All results of the current session. |
| `clearHistory()` | — | Clears history and resets last result. |

---

## Examples

### Continuous dictation with real-time display

```javascript
plugins.speechrecognition.startRecognition(
    'en-US',
    function(text, confidence) {
        // Final result — append to field
        var current = forms.myForm.elements.txtNotes.text;
        forms.myForm.elements.txtNotes.text = current + ' ' + text;
    },
    function(error) { application.output('Error: ' + error); },
    true,    // keepListening
    1500,    // stop after 1.5s of silence
    0.6,     // ignore results below 60% confidence
    function(interim) {
        // Show live preview while speaking
        forms.myForm.elements.txtPreview.text = interim;
    },
    function(status) {
        // Update mic button icon
        forms.myForm.elements.btnMic.imageStyleClass =
            status === 'listening' ? 'fa-microphone' : 'fa-microphone-slash';
    }
);
```

### Voice commands with synonyms

```javascript
plugins.speechrecognition.addVoiceCommand('save', function() {
    forms.myForm.controller.save();
});
plugins.speechrecognition.setSynonyms('save', ['guardar', 'graba', 'salvar']);

plugins.speechrecognition.addVoiceCommand('next', function() {
    controller.getNextRecord();
});
plugins.speechrecognition.setSynonyms('next', ['siguiente', 'adelante']);

plugins.speechrecognition.addVoiceCommand('cancel', function() {
    forms.myForm.controller.recreateUI();
});
plugins.speechrecognition.setSynonyms('cancel', ['cancelar', 'descartar']);

plugins.speechrecognition.startRecognition('en-US', onResult, onError, true);
```

### Pause and resume

```javascript
// Pause while user fills another field
plugins.speechrecognition.pauseRecognition();

// Resume when ready
plugins.speechrecognition.resumeRecognition();
```

### Noise filter for loud environments

```javascript
plugins.speechrecognition.setNoiseFilter(true);
plugins.speechrecognition.startRecognition('es-ES', onResult, onError, true);
```

### Reading session history

```javascript
var history = plugins.speechrecognition.getHistory();
for (var i = 0; i < history.length; i++) {
    application.output(history[i].timestamp + ' | ' + history[i].text + ' (' + history[i].confidence + ')');
}
```

---

## File Structure

```
speechrecognition.zip
├── META-INF/
│   └── MANIFEST.MF
├── speechrecognition/
│   ├── speechrecognition.js          # IDE definition (Servoy autocompletion)
│   ├── speechrecognition_doc.js      # JSDoc tooltips for Servoy Developer
│   └── speechrecognition.spec        # Service specification
└── dist/
    └── servoy/
        └── speechrecognition/
            ├── fesm2022/
            │   └── servoy-speechrecognition.mjs   # Angular ng2 bundle (runtime)
            ├── esm2022/
            │   └── servoy-speechrecognition.mjs
            ├── index.d.ts
            ├── public-api.d.ts
            ├── package.json
            └── speechrecognition/
                └── speechrecognition.service.d.ts
```

---

## Changelog

### 1.1.0
- Compatible with Servoy 2026.03+ (Angular 21.2): `peerDependencies` relaxed from `^17` to `>=17.0.0`, so npm/pnpm builds no longer flag a peer-version mismatch.
- Removed the unused `ServoyPublicService` injection; the service no longer depends on `@servoy/public`.
- Fix: `onStatusChange` no longer fires `'stopped'` twice after `stopRecognition()`.

### 1.0.9
- Initial public version.

---

## License

MIT
