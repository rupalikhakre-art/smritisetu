/**
 * Web Speech Synthesis Service tailored for elderly auditory comprehension.
 * Speaks at a measured, calming pace (0.88x rate) with clear pitch.
 */
class SpeechSynthesisService {
  private isSpeakingState = false;
  private onStateChangeListeners: Array<(isSpeaking: boolean) => void> = [];

  constructor() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.onvoiceschanged = () => {
        // Ready voices
      };
    }
  }

  public isSupported(): boolean {
    return typeof window !== 'undefined' && 'speechSynthesis' in window;
  }

  public isSpeaking(): boolean {
    return this.isSpeakingState;
  }

  public subscribeState(listener: (isSpeaking: boolean) => void): () => void {
    this.onStateChangeListeners.push(listener);
    return () => {
      this.onStateChangeListeners = this.onStateChangeListeners.filter(l => l !== listener);
    };
  }

  private setSpeaking(state: boolean): void {
    this.isSpeakingState = state;
    this.onStateChangeListeners.forEach(l => l(state));
  }

  public stop(): void {
    if (this.isSupported()) {
      window.speechSynthesis.cancel();
      this.setSpeaking(false);
    }
  }

  public speak(text: string, onEnd?: () => void): void {
    if (!this.isSupported()) {
      console.warn('Speech synthesis is not supported on this browser.');
      onEnd?.();
      return;
    }

    // Cancel any current utterance before starting new one
    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    // Measured cadence for elderly listeners
    utterance.rate = 0.88;
    utterance.pitch = 1.0;
    utterance.volume = 1.0;

    // Try to locate Indian English voice or high clarity female/calm voice if available
    const voices = window.speechSynthesis.getVoices();
    const preferredVoice = voices.find(v => 
      v.lang.includes('en-IN') || 
      v.name.includes('India') || 
      v.name.includes('Natural') || 
      v.lang.startsWith('en')
    );
    if (preferredVoice) {
      utterance.voice = preferredVoice;
    }

    utterance.onstart = () => {
      this.setSpeaking(true);
    };

    utterance.onend = () => {
      this.setSpeaking(false);
      onEnd?.();
    };

    utterance.onerror = (e) => {
      console.warn('Speech synthesis error:', e);
      this.setSpeaking(false);
      onEnd?.();
    };

    window.speechSynthesis.speak(utterance);
  }
}

export const speechService = new SpeechSynthesisService();
