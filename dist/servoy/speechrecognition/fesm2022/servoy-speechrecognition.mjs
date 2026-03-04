import * as i0 from '@angular/core';
import { Injectable } from '@angular/core';
import * as i1 from '@servoy/public';

class SpeechRecognitionService {
    constructor(servoyService) {
        this.servoyService = servoyService;
        this.recognition = null;
        this.status = 'idle';               // 'idle' | 'listening' | 'paused' | 'stopped'
        this.shouldKeepListening = false;
        this.currentLanguage = 'es-ES';
        this.silenceTimeout = 1000;
        this.silenceTimer = null;
        this.confidenceThreshold = 0;
        this.maxAlternatives = 1;
        this.noiseFilter = false;
        this.voiceCommands = [];            // [{ command, callback, synonyms[] }]
        this.synonymsMap = {};             // { command: [synonyms] }
        this.history = [];
        this.lastResult = null;
        this.onResultCallback = null;
        this.onErrorCallback = null;
        this.onInterimResultCallback = null;
        this.onStatusChangeCallback = null;
        this.onSilenceDetectedCallback = null;
        this.onAlternativesCallback = null;
    }

    // ── Estado ────────────────────────────────────────────────────

    setStatus(newStatus) {
        this.status = newStatus;
        if (this.onStatusChangeCallback) this.onStatusChangeCallback(newStatus);
    }

    // ── Timers ────────────────────────────────────────────────────

    clearSilenceTimer() {
        if (this.silenceTimer) {
            clearTimeout(this.silenceTimer);
            this.silenceTimer = null;
        }
    }

    startSilenceTimer() {
        if (!this.silenceTimeout) return;
        this.clearSilenceTimer();
        this.silenceTimer = setTimeout(() => {
            console.log('[SpeechRecognition] Silencio ' + this.silenceTimeout + 'ms detectado');
            if (this.onSilenceDetectedCallback) this.onSilenceDetectedCallback();
            if (this.recognition) this.recognition.stop();
        }, this.silenceTimeout);
    }

    // ── Filtro de ruido ───────────────────────────────────────────

    isNoise(transcript, confidence) {
        if (!this.noiseFilter) return false;
        const words = transcript.trim().split(/\s+/).length;
        // Descarta resultados de 1-2 palabras con confianza baja
        if (words <= 2 && confidence < 0.6) {
            console.log('[SpeechRecognition] Ruido filtrado: "' + transcript + '" (palabras: ' + words + ', confianza: ' + confidence + ')');
            return true;
        }
        return false;
    }

    // ── Comandos de voz ───────────────────────────────────────────

    matchesCommand(text, command) {
        const lowerText = text.toLowerCase().trim();
        // Comprobar el comando principal
        if (lowerText.includes(command.toLowerCase())) return true;
        // Comprobar sinónimos
        const synonyms = this.synonymsMap[command] || [];
        return synonyms.some(syn => lowerText.includes(syn.toLowerCase()));
    }

    checkVoiceCommands(text) {
        let commandFound = false;
        this.voiceCommands.forEach(vc => {
            if (this.matchesCommand(text, vc.command)) {
                console.log('[SpeechRecognition] Comando detectado: ' + vc.command);
                vc.callback(text);
                commandFound = true;
            }
        });
        return commandFound;
    }

    // ── Inicialización del reconocimiento ─────────────────────────

    initRecognition() {
        const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (!SR) {
            console.error('[SpeechRecognition] No compatible con este navegador');
            return false;
        }
        this.recognition = new SR();
        this.recognition.lang = this.currentLanguage;
        this.recognition.continuous = true;
        this.recognition.interimResults = (this.onInterimResultCallback !== null);
        this.recognition.maxAlternatives = this.maxAlternatives;

        this.recognition.onstart = () => {
            this.setStatus('listening');
            console.log('[SpeechRecognition] Iniciado, idioma:', this.currentLanguage);
            this.startSilenceTimer();
        };

        this.recognition.onresult = (event) => {
            this.startSilenceTimer();
            const result = event.results[event.results.length - 1];
            const transcript = result[0].transcript;
            const confidence = result[0].confidence;
            const isFinal = result.isFinal;

            // Resultados intermedios
            if (!isFinal && this.onInterimResultCallback) {
                this.onInterimResultCallback(transcript);
                return;
            }
            if (!isFinal) return;

            console.log('[SpeechRecognition] Texto final: "' + transcript + '" (confianza: ' + confidence + ')');

            // Filtro de ruido
            if (this.isNoise(transcript, confidence)) return;

            // Filtro de confianza
            if (confidence < this.confidenceThreshold) {
                console.log('[SpeechRecognition] Confianza ' + confidence + ' bajo umbral ' + this.confidenceThreshold + ', descartado');
                return;
            }

            // Callback de alternativas si hay más de una
            if (this.maxAlternatives > 1 && this.onAlternativesCallback) {
                const alternatives = [];
                for (let i = 0; i < result.length; i++) {
                    alternatives.push({ text: result[i].transcript, confidence: result[i].confidence });
                }
                this.onAlternativesCallback(alternatives);
            }

            // Guardar último resultado e historial
            const entry = { text: transcript, confidence: confidence, timestamp: new Date().toISOString() };
            this.lastResult = entry;
            this.history.push(entry);

            // Comprobar comandos de voz
            const wasCommand = this.checkVoiceCommands(transcript);
            if (!wasCommand && this.onResultCallback) {
                this.onResultCallback(transcript, confidence);
            }
        };

        this.recognition.onerror = (event) => {
            console.error('[SpeechRecognition] Error:', event.error);
            if (event.error !== 'no-speech' && this.onErrorCallback) {
                this.onErrorCallback(event.error);
            }
        };

        this.recognition.onend = () => {
            this.clearSilenceTimer();
            console.log('[SpeechRecognition] Sesión terminada, status:', this.status);
            // Solo reiniciamos si está en listening (no si está paused o stopped)
            if (this.shouldKeepListening && this.status === 'listening') {
                setTimeout(() => {
                    if (this.shouldKeepListening && this.status === 'listening') {
                        try {
                            this.recognition.start();
                        } catch(e) {
                            console.error('[SpeechRecognition] Error al reiniciar:', e);
                            this.setStatus('stopped');
                        }
                    }
                }, 200);
            } else if (this.status !== 'paused') {
                this.setStatus('stopped');
            }
        };

        return true;
    }

    // ── API pública ───────────────────────────────────────────────

    startRecognition(language, onResult, onError, keepListening, silenceTimeout, confidenceThreshold, onInterimResult, onStatusChange) {
        if (this.status === 'listening') return false;
        if (language) this.currentLanguage = language;
        this.onResultCallback        = onResult        || null;
        this.onErrorCallback         = onError         || null;
        this.onInterimResultCallback = onInterimResult || null;
        this.onStatusChangeCallback  = onStatusChange  || null;
        this.shouldKeepListening     = (keepListening === true);
        this.silenceTimeout          = (silenceTimeout > 0) ? silenceTimeout : 1000;
        this.confidenceThreshold     = (confidenceThreshold > 0) ? confidenceThreshold : 0;

        if (!this.initRecognition()) return false;
        try {
            this.recognition.start();
            return true;
        } catch(e) {
            console.error('[SpeechRecognition] Error al iniciar:', e);
            return false;
        }
    }

    stopRecognition() {
        this.shouldKeepListening = false;
        this.clearSilenceTimer();
        if (this.recognition && (this.status === 'listening' || this.status === 'paused')) {
            this.setStatus('stopped');
            this.recognition.stop();
        } else {
            this.setStatus('stopped');
        }
    }

    pauseRecognition() {
        if (this.status !== 'listening') return false;
        this.clearSilenceTimer();
        this.setStatus('paused');
        if (this.recognition) this.recognition.stop();
        console.log('[SpeechRecognition] Pausado');
        return true;
    }

    resumeRecognition() {
        if (this.status !== 'paused') return false;
        // Reinicializamos el reconocimiento con la misma configuración
        if (!this.initRecognition()) return false;
        try {
            this.recognition.start();
            console.log('[SpeechRecognition] Reanudado');
            return true;
        } catch(e) {
            console.error('[SpeechRecognition] Error al reanudar:', e);
            return false;
        }
    }

    isRecording() {
        return this.status === 'listening';
    }

    getStatus() {
        return this.status;
    }

    setLanguage(language) {
        this.currentLanguage = language;
        if (this.recognition) this.recognition.lang = language;
    }

    setConfidenceThreshold(value) {
        this.confidenceThreshold = value;
    }

    setMaxAlternatives(n) {
        this.maxAlternatives = (n > 0 && n <= 5) ? n : 1;
        if (this.recognition) this.recognition.maxAlternatives = this.maxAlternatives;
    }

    setOnAlternatives(callback) {
        this.onAlternativesCallback = callback || null;
    }

    setNoiseFilter(enabled) {
        this.noiseFilter = (enabled === true);
        console.log('[SpeechRecognition] Filtro de ruido: ' + (this.noiseFilter ? 'activado' : 'desactivado'));
    }

    setOnSilenceDetected(callback) {
        this.onSilenceDetectedCallback = callback || null;
    }

    addVoiceCommand(command, callback) {
        this.voiceCommands = this.voiceCommands.filter(vc => vc.command !== command);
        this.voiceCommands.push({ command, callback });
        console.log('[SpeechRecognition] Comando registrado: ' + command);
    }

    removeVoiceCommand(command) {
        this.voiceCommands = this.voiceCommands.filter(vc => vc.command !== command);
        delete this.synonymsMap[command];
    }

    clearVoiceCommands() {
        this.voiceCommands = [];
        this.synonymsMap = {};
    }

    setSynonyms(command, synonyms) {
        this.synonymsMap[command] = Array.isArray(synonyms) ? synonyms : [];
        console.log('[SpeechRecognition] Sinónimos de "' + command + '": ' + this.synonymsMap[command].join(', '));
    }

    getLastResult() {
        return this.lastResult;
    }

    getHistory() {
        return this.history;
    }

    clearHistory() {
        this.history = [];
        this.lastResult = null;
    }

    static { this.ɵfac = i0.ɵɵngDeclareFactory({ minVersion: "12.0.0", version: "17.3.12", ngImport: i0, type: SpeechRecognitionService, deps: [{ token: i1.ServoyPublicService }], target: i0.ɵɵFactoryTarget.Injectable }); }
    static { this.ɵprov = i0.ɵɵngDeclareInjectable({ minVersion: "12.0.0", version: "17.3.12", ngImport: i0, type: SpeechRecognitionService }); }
}
i0.ɵɵngDeclareClassMetadata({ minVersion: "12.0.0", version: "17.3.12", ngImport: i0, type: SpeechRecognitionService, decorators: [{ type: Injectable }], ctorParameters: () => [{ type: i1.ServoyPublicService }] });

export { SpeechRecognitionService };
