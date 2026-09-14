import React from 'react';
import { Volume2, VolumeX, Sparkles, Radio } from 'lucide-react';
import { speechService } from '../../services/voice/speechSynthesisService';

interface VoiceGuidanceButtonProps {
  promptText: string;
  regionalPrompt?: string;
  label?: string;
  size?: 'default' | 'large' | 'hero';
  className?: string;
}

export const VoiceGuidanceButton: React.FC<VoiceGuidanceButtonProps> = ({
  promptText,
  label = "Listen to Today's Guidance",
  size = 'default',
  className = '',
}) => {
  const [isSpeaking, setIsSpeaking] = React.useState(false);

  React.useEffect(() => {
    const unsubscribe = speechService.subscribeState((speaking) => {
      setIsSpeaking(speaking);
    });
    return unsubscribe;
  }, []);

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isSpeaking) {
      speechService.stop();
    } else {
      speechService.speak(promptText);
    }
  };

  if (size === 'hero') {
    return (
      <button
        onClick={handleClick}
        type="button"
        className={`w-full touch-target-lg py-5 px-6 sm:px-8 rounded-3xl flex items-center justify-between transition-all duration-300 border-2 shadow-warm text-left relative overflow-hidden group ${
          isSpeaking
            ? 'bg-gradient-to-r from-amber-100 via-amber-50 to-amber-100 dark:from-amber-900/40 dark:via-amber-900/20 dark:to-amber-900/40 border-amber-500 text-amber-950 dark:text-amber-200 shadow-glow-gold'
            : 'bg-white dark:bg-stone-900 hover:bg-amber-50/40 dark:hover:bg-amber-900/10 border-amber-300/90 dark:border-amber-700/80 hover:border-amber-500 text-stone-900 dark:text-stone-100 hover:shadow-warm-hover active:scale-[0.99]'
        } ${className}`}
        aria-label={label}
      >
        {/* Ambient subtle glow background */}
        <div className="absolute inset-0 bg-gradient-to-r from-amber-400/5 via-transparent to-amber-400/10 pointer-events-none" />

        <div className="flex items-center gap-4 sm:gap-5 relative z-10">
          {/* Animated Speaker Icon with Pulse Ripple */}
          <div className="relative">
            {isSpeaking && (
              <span className="absolute -inset-2 rounded-full bg-amber-400/40 animate-ping" />
            )}
            <div className={`w-16 h-16 rounded-2xl flex items-center justify-center shrink-0 transition-transform duration-300 shadow-md ${
              isSpeaking
                ? 'bg-amber-600 text-white scale-105 shadow-amber-500/30'
                : 'bg-amber-100 dark:bg-amber-900/50 text-amber-900 dark:text-amber-300 group-hover:scale-105 border border-amber-300 dark:border-amber-700'
            }`}>
              {isSpeaking ? (
                <VolumeX className="w-8 h-8 animate-pulse" />
              ) : (
                <Volume2 className="w-8 h-8" />
              )}
            </div>
          </div>

          <div>
            <div className="text-xl sm:text-2xl font-black text-stone-900 dark:text-stone-100 flex items-center gap-2.5">
              <span>{label}</span>
              {isSpeaking ? (
                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-600 text-white animate-pulse">
                  Speaking Aloud
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 text-xs font-bold px-2.5 py-0.5 rounded-full bg-amber-100 dark:bg-amber-900/40 text-amber-900 dark:text-amber-300 border border-amber-300 dark:border-amber-700">
                  <Sparkles className="w-3 h-3 text-amber-700 dark:text-amber-400" />
                  Voice Guidance
                </span>
              )}
            </div>
            <div className="text-stone-600 dark:text-stone-400 text-sm sm:text-base mt-1 font-semibold flex items-center gap-2">
              <span>{isSpeaking ? 'বাইল শুনা হৈছে... (Tap to pause)' : 'বাইল শুনক (Tap to hear morning voice guidance)'}</span>
            </div>
          </div>
        </div>

        {/* Dynamic Multi-Bar Equalizer */}
        <div className="relative z-10 flex items-center gap-1.5 pl-3">
          {isSpeaking ? (
            <div className="flex items-center gap-1">
              <span className="w-1.5 h-7 bg-amber-600 rounded-full animate-pulse" />
              <span className="w-1.5 h-11 bg-amber-600 rounded-full animate-pulse delay-100" />
              <span className="w-1.5 h-5 bg-amber-600 rounded-full animate-pulse delay-200" />
              <span className="w-1.5 h-9 bg-amber-600 rounded-full animate-pulse delay-75" />
              <span className="w-1.5 h-6 bg-amber-600 rounded-full animate-pulse delay-150" />
            </div>
          ) : (
            <div className="w-10 h-10 rounded-full bg-amber-50 dark:bg-amber-900/30 group-hover:bg-amber-100 dark:group-hover:bg-amber-900/50 border border-amber-200 dark:border-amber-700 flex items-center justify-center text-amber-800 dark:text-amber-400 transition-colors">
              <Volume2 className="w-5 h-5" />
            </div>
          )}
        </div>
      </button>
    );
  }

  return (
    <button
      onClick={handleClick}
      type="button"
      className={`inline-flex items-center gap-2.5 px-4 py-2.5 rounded-2xl font-bold transition-all duration-200 border shadow-sm active:scale-95 ${
        isSpeaking
          ? 'bg-amber-100 dark:bg-amber-900/50 text-amber-950 dark:text-amber-200 border-amber-400 shadow-glow-gold'
          : 'bg-white dark:bg-stone-800 text-stone-800 dark:text-stone-200 border-stone-300 dark:border-stone-700 hover:border-amber-400 hover:bg-amber-50/50 dark:hover:bg-amber-900/20'
      } ${className}`}
      title={isSpeaking ? 'Pause voice' : 'Listen with voice'}
    >
      {isSpeaking ? (
        <>
          <VolumeX className="w-5 h-5 text-amber-800 dark:text-amber-400 animate-pulse" />
          <span className="text-xs sm:text-sm">Speaking (Pause)...</span>
          <span className="flex items-center gap-0.5 ml-1">
            <span className="w-1 h-3 bg-amber-600 rounded-full animate-pulse" />
            <span className="w-1 h-4 bg-amber-600 rounded-full animate-pulse delay-75" />
            <span className="w-1 h-2.5 bg-amber-600 rounded-full animate-pulse delay-150" />
          </span>
        </>
      ) : (
        <>
          <Volume2 className="w-5 h-5 text-amber-700 dark:text-amber-400" />
          <span className="text-xs sm:text-sm">{label}</span>
        </>
      )}
    </button>
  );
};
