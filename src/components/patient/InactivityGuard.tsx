import React, { useState, useEffect, useRef, useCallback } from 'react';
import { AlertTriangle, ShieldAlert, HandMetal, Volume2, VolumeX } from 'lucide-react';
import { idb } from '../../services/storage/idb';

interface InactivityGuardProps {
  /** Milliseconds of inactivity before the warning appears (default: 1 minute) */
  idleTimeoutMs?: number;
  /** Seconds the patient has to dismiss the warning before the alert fires (default: 30) */
  warningCountdownSec?: number;
}

export const InactivityGuard: React.FC<InactivityGuardProps> = ({
  idleTimeoutMs = 1 * 60 * 1000, // 1 minute
  warningCountdownSec = 30,
}) => {
  const [showWarning, setShowWarning] = useState(false);
  const [countdown, setCountdown] = useState(warningCountdownSec);
  const [alertSent, setAlertSent] = useState(false);
  const [isMuted, setIsMuted] = useState(false);

  const idleTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const countdownTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const oscillatorRef = useRef<OscillatorNode | null>(null);
  const lfoRef = useRef<OscillatorNode | null>(null);

  // ── Reset the idle timer ─────────────────────────────────────────────
  const resetIdleTimer = useCallback(() => {
    // If warning is currently showing, don't reset — user must press the button
    if (showWarning) return;

    if (idleTimerRef.current) {
      clearTimeout(idleTimerRef.current);
    }

    idleTimerRef.current = setTimeout(() => {
      setShowWarning(true);
      setCountdown(warningCountdownSec);
      setAlertSent(false);
    }, idleTimeoutMs);
  }, [idleTimeoutMs, warningCountdownSec, showWarning]);

  // ── Listen for user activity ─────────────────────────────────────────
  useEffect(() => {
    const activityEvents = [
      'mousemove', 'mousedown', 'keydown', 'keypress',
      'touchstart', 'touchmove', 'scroll', 'wheel', 'click',
    ];

    const onActivity = () => resetIdleTimer();

    activityEvents.forEach((evt) => {
      window.addEventListener(evt, onActivity, { passive: true });
    });

    // Start the initial idle timer
    resetIdleTimer();

    return () => {
      activityEvents.forEach((evt) => {
        window.removeEventListener(evt, onActivity);
      });
      if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
    };
  }, [resetIdleTimer]);

  // ── Countdown logic when warning is visible ──────────────────────────
  useEffect(() => {
    if (!showWarning) {
      // Cleanup countdown if warning dismissed
      if (countdownTimerRef.current) {
        clearInterval(countdownTimerRef.current);
        countdownTimerRef.current = null;
      }
      stopAlarmSound();
      return;
    }

    // Start countdown
    countdownTimerRef.current = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          // Countdown finished — fire alert
          clearInterval(countdownTimerRef.current!);
          countdownTimerRef.current = null;
          fireAlert();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    // Play warning tick sound at 10 seconds remaining
    return () => {
      if (countdownTimerRef.current) {
        clearInterval(countdownTimerRef.current);
        countdownTimerRef.current = null;
      }
    };
  }, [showWarning]);

  // ── Play warning beep when countdown is low ──────────────────────────
  useEffect(() => {
    if (showWarning && countdown <= 10 && countdown > 0 && !isMuted) {
      playWarningBeep();
    }
  }, [countdown, showWarning, isMuted]);

  // ── Play a short beep sound ──────────────────────────────────────────
  const playWarningBeep = () => {
    try {
      const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.frequency.value = countdown <= 5 ? 880 : 660;
      osc.type = 'sine';
      gain.gain.value = 0.15;
      osc.start();
      osc.stop(ctx.currentTime + 0.15);
    } catch {
      // Audio not supported — silent fail
    }
  };

  // ── Play a continuous alarm sound ────────────────────────────────────
  const playAlarmSound = () => {
    if (isMuted) return;
    try {
      const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
      audioContextRef.current = ctx;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.frequency.value = 440;
      osc.type = 'sawtooth';
      gain.gain.value = 0.2;
      osc.start();
      oscillatorRef.current = osc;

      // Modulate frequency for urgency
      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      lfo.connect(lfoGain);
      lfoGain.connect(osc.frequency);
      lfo.frequency.value = 3;
      lfoGain.gain.value = 200;
      lfo.start();
      lfoRef.current = lfo;
    } catch {
      // Audio not supported — silent fail
    }
  };

  const stopAlarmSound = () => {
    try {
      if (lfoRef.current) {
        lfoRef.current.stop();
        lfoRef.current = null;
      }
      if (oscillatorRef.current) {
        oscillatorRef.current.stop();
        oscillatorRef.current = null;
      }
      if (audioContextRef.current) {
        audioContextRef.current.close();
        audioContextRef.current = null;
      }
    } catch {
      // Safe cleanup
    }
  };

  // ── Fire alert to caregiver ──────────────────────────────────────────
  const fireAlert = async () => {
    setAlertSent(true);
    playAlarmSound();

    // Create a behavioral alert in storage for the caregiver
    const now = new Date();
    const alertData = {
      id: `inactivity-${now.getTime()}`,
      patientId: 'patient-ananya-001',
      category: 'routine_lapse' as const,
      severity: 'observation_needed' as const,
      title: 'Extended Inactivity Detected',
      regionalTitle: 'দীৰ্ঘ নিষ্ক্ৰিয়তা',
      description: `Patient has been unresponsive on the Smriti Setu portal for over ${Math.round(idleTimeoutMs / 60000)} minutes. The inactivity warning was displayed but the patient did not dismiss it within ${warningCountdownSec} seconds.`,
      clinicalExplanation:
        'Extended periods of inactivity may indicate disorientation, drowsiness, a fall, or the patient stepping away from the device. This is an observational cue — not a diagnostic indicator.',
      suggestedAction:
        'Please check on the patient immediately. Ensure they are safe, oriented, and comfortable. Consider a phone or video call if you are not physically present.',
      timestamp: now.toISOString(),
      read: false,
      resolved: false,
    };

    try {
      await idb.put('alerts', alertData);
    } catch (e) {
      console.warn('[InactivityGuard] Failed to store alert:', e);
    }
  };

  // ── Patient dismisses the warning ────────────────────────────────────
  const handleStopAlert = () => {
    setShowWarning(false);
    setAlertSent(false);
    setCountdown(warningCountdownSec);
    stopAlarmSound();

    // Restart the idle timer fresh
    if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
    idleTimerRef.current = setTimeout(() => {
      setShowWarning(true);
      setCountdown(warningCountdownSec);
      setAlertSent(false);
    }, idleTimeoutMs);
  };

  // ── Render ───────────────────────────────────────────────────────────
  if (!showWarning) return null;

  const countdownPct = (countdown / warningCountdownSec) * 100;
  const isUrgent = countdown <= 10;

  return (
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/60 backdrop-blur-md animate-calm-fade-in"
      role="alertdialog"
      aria-modal="true"
      aria-label="Inactivity warning — press Stop to dismiss alert"
    >
      <div
        className={`relative w-[92%] max-w-lg mx-auto rounded-[2rem] border-4 shadow-2xl overflow-hidden transition-all duration-300 ${
          alertSent
            ? 'bg-red-950 border-red-500'
            : isUrgent
            ? 'bg-gradient-to-br from-red-900 via-red-950 to-stone-950 border-red-600/80'
            : 'bg-gradient-to-br from-amber-900 via-stone-900 to-stone-950 border-amber-500/70'
        }`}
      >
        {/* Animated countdown ring background */}
        {!alertSent && (
          <div className="absolute top-0 left-0 w-full h-1.5 bg-stone-800 overflow-hidden">
            <div
              className={`h-full transition-all duration-1000 ease-linear rounded-r-full ${
                isUrgent
                  ? 'bg-gradient-to-r from-red-500 to-red-400'
                  : 'bg-gradient-to-r from-amber-500 to-amber-400'
              }`}
              style={{ width: `${countdownPct}%` }}
            />
          </div>
        )}

        <div className="p-8 sm:p-10 text-center space-y-6">
          {/* Icon */}
          <div
            className={`mx-auto w-24 h-24 rounded-full flex items-center justify-center ${
              alertSent
                ? 'bg-red-500/30 inactivity-alarm-pulse'
                : isUrgent
                ? 'bg-red-600/25 inactivity-warning-pulse'
                : 'bg-amber-500/20 inactivity-warning-pulse'
            }`}
          >
            {alertSent ? (
              <ShieldAlert className="w-14 h-14 text-red-300" />
            ) : (
              <AlertTriangle
                className={`w-14 h-14 ${isUrgent ? 'text-red-400' : 'text-amber-400'}`}
              />
            )}
          </div>

          {/* Title */}
          {alertSent ? (
            <>
              <div className="space-y-2">
                <h2 className="text-2xl sm:text-3xl font-black text-red-100 leading-tight">
                  🚨 Alert Sent to Caregiver
                </h2>
                <p className="text-sm sm:text-base font-semibold text-red-300">
                  যত্নকৰ্তালৈ সতৰ্কবাণী পঠিওৱা হৈছে
                </p>
              </div>
              <p className="text-red-200/80 text-sm sm:text-base leading-relaxed max-w-sm mx-auto">
                Your caregiver has been notified of your inactivity. If you are safe, please press
                the button below to let them know everything is okay.
              </p>
            </>
          ) : (
            <>
              <div className="space-y-2">
                <h2 className={`text-2xl sm:text-3xl font-black leading-tight ${isUrgent ? 'text-red-100' : 'text-amber-100'}`}>
                  {isUrgent ? '⚠️ Alert Sending Soon!' : 'Are You Still There?'}
                </h2>
                <p className={`text-sm sm:text-base font-semibold ${isUrgent ? 'text-red-300' : 'text-amber-300/80'}`}>
                  আপুনি এতিয়াও ইয়াত আছেনে?
                </p>
              </div>

              <p className={`text-sm sm:text-base leading-relaxed max-w-sm mx-auto ${isUrgent ? 'text-red-200/80' : 'text-amber-200/70'}`}>
                We noticed you have been inactive for a while. An alert will be sent to your caregiver
                {countdown > 0 ? ` in ${countdown} seconds` : ' now'} unless you press the button below.
              </p>

              {/* Big countdown number */}
              <div
                className={`text-7xl sm:text-8xl font-black tabular-nums ${
                  isUrgent ? 'text-red-400 inactivity-countdown-urgent' : 'text-amber-400'
                }`}
              >
                {countdown}
              </div>
            </>
          )}

          {/* STOP ALERT BUTTON — Extra large for elderly accessibility */}
          <button
            onClick={handleStopAlert}
            type="button"
            className={`w-full py-5 sm:py-6 px-8 rounded-2xl text-xl sm:text-2xl font-black tracking-wide shadow-xl transition-all duration-200 transform active:scale-95 touch-target-lg flex items-center justify-center gap-3 ${
              alertSent
                ? 'bg-white text-red-900 hover:bg-red-50 border-2 border-red-300'
                : 'bg-white text-stone-900 hover:bg-amber-50 border-2 border-amber-300 hover:border-amber-400'
            }`}
          >
            <HandMetal className="w-8 h-8 sm:w-9 sm:h-9" />
            <span>{alertSent ? "I'm Safe — Stop Alarm" : "I'm Here — Stop Alert"}</span>
          </button>

          {/* Mute / unmute toggle */}
          <button
            onClick={() => {
              setIsMuted((m) => !m);
              if (!isMuted) stopAlarmSound();
            }}
            type="button"
            className="text-xs sm:text-sm text-stone-400 hover:text-stone-200 transition-colors flex items-center gap-1.5 mx-auto mt-2"
          >
            {isMuted ? (
              <>
                <VolumeX className="w-4 h-4" />
                <span>Sound Muted</span>
              </>
            ) : (
              <>
                <Volume2 className="w-4 h-4" />
                <span>Mute Sound</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
