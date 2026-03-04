{
    "name": "speechrecognition",
    "displayName": "Speech Recognition",
    "version": 1,
    "definition": "speechrecognition/speechrecognition.js",
    "doc": "speechrecognition/speechrecognition_doc.js",
    "ng2Config": {
        "packageName": "@servoy/speechrecognition",
        "serviceName": "SpeechRecognitionService",
        "entryPoint": "dist/servoy/speechrecognition"
    },
    "libraries": [],
    "api": {
        "startRecognition": {
            "returns": "boolean",
            "parameters": [
                { "name": "language",            "type": "string",   "optional": true },
                { "name": "onResult",            "type": "function", "optional": true },
                { "name": "onError",             "type": "function", "optional": true },
                { "name": "keepListening",       "type": "boolean",  "optional": true },
                { "name": "silenceTimeout",      "type": "int",      "optional": true },
                { "name": "confidenceThreshold", "type": "double",   "optional": true },
                { "name": "onInterimResult",     "type": "function", "optional": true },
                { "name": "onStatusChange",      "type": "function", "optional": true }
            ]
        },
        "stopRecognition":    {},
        "pauseRecognition":   { "returns": "boolean" },
        "resumeRecognition":  { "returns": "boolean" },
        "isRecording":        { "returns": "boolean" },
        "getStatus":          { "returns": "string" },
        "setLanguage":        { "parameters": [{ "name": "language", "type": "string" }] },
        "setConfidenceThreshold": { "parameters": [{ "name": "value", "type": "double" }] },
        "setMaxAlternatives": { "parameters": [{ "name": "n", "type": "int" }] },
        "setOnAlternatives":  { "parameters": [{ "name": "callback", "type": "function" }] },
        "setNoiseFilter":     { "parameters": [{ "name": "enabled", "type": "boolean" }] },
        "setOnSilenceDetected": { "parameters": [{ "name": "callback", "type": "function" }] },
        "addVoiceCommand": {
            "parameters": [
                { "name": "command",  "type": "string" },
                { "name": "callback", "type": "function" }
            ]
        },
        "removeVoiceCommand": { "parameters": [{ "name": "command", "type": "string" }] },
        "clearVoiceCommands": {},
        "setSynonyms": {
            "parameters": [
                { "name": "command",  "type": "string" },
                { "name": "synonyms", "type": "object" }
            ]
        },
        "getLastResult": { "returns": "object" },
        "getHistory":    { "returns": "object" },
        "clearHistory":  {}
    }
}
