import { ServoyPublicService } from '@servoy/public';
import * as i0 from '@angular/core';
export declare class SpeechRecognitionService {
    private servoyService;
    constructor(servoyService: ServoyPublicService);
    startRecognition(language?: string, onResult?: (...args: unknown[]) => void, onError?: (...args: unknown[]) => void, keepListening?: boolean, silenceTimeout?: number, confidenceThreshold?: number, onInterimResult?: (...args: unknown[]) => void, onStatusChange?: (...args: unknown[]) => void): boolean;
    stopRecognition(): void;
    pauseRecognition(): boolean;
    resumeRecognition(): boolean;
    isRecording(): boolean;
    getStatus(): string;
    setLanguage(language: string): void;
    setConfidenceThreshold(value: number): void;
    setMaxAlternatives(n: number): void;
    setOnAlternatives(callback: (...args: unknown[]) => void): void;
    setNoiseFilter(enabled: boolean): void;
    setOnSilenceDetected(callback: (...args: unknown[]) => void): void;
    addVoiceCommand(command: string, callback: (...args: unknown[]) => void): void;
    removeVoiceCommand(command: string): void;
    clearVoiceCommands(): void;
    setSynonyms(command: string, synonyms: unknown[]): void;
    getLastResult(): object;
    getHistory(): object;
    clearHistory(): void;
    static ɵfac: i0.ɵɵFactoryDeclaration<SpeechRecognitionService, never>;
    static ɵprov: i0.ɵɵInjectableDeclaration<SpeechRecognitionService>;
}
