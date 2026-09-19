/**
 * LostModeButton — Patient-facing emergency "I am lost" trigger
 * ─────────────────────────────────────────────────────────────
 * States:
 *  idle      → prominent red CTA
 *  confirm   → modal asking the patient to confirm
 *  locating  → GPS acquisition spinner
 *  success   → confirmation with Maps link
 *  error     → graceful fallback (alert still sent, just no GPS)
 */

import React, { useState } from 'react';
import { MapPin, AlertTriangle, X, PhoneCall, CheckCircle2, Loader2, Navigation } from 'lucide-react';
import { storageRepo } from '../../services/storage/storageRepository';
import { BehavioralAlert } from '../../types/alerts';
import { DEMO_PATIENT } from '../../data/seedData';

type LostModeState = 'idle' | 'confirm' | 'locating' | 'success' | 'error';

export const LostModeButton: React.FC = () => {
  const [state, setState] = useState<LostModeState>('idle');
  const [sentAlert, setSentAlert] = useState<BehavioralAlert | null>(null);
  const [errorMsg, setErrorMsg] = useState('');

  const handleConfirm = async () => {
    setState('locating');
    try {
      const alert = await storageRepo.triggerLostMode(DEMO_PATIENT.id);
      setSentAlert(alert);
      setState('success');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unknown error');
      setState('error');
    }
  };

  const handleClose = () => {
    setState('idle');
    setSentAlert(null);
    setErrorMsg('');
  };

  return (
    <>
      {/* ── IDLE: Big Red Emergency Button ─────────────────────────────────── */}
      <button
        type="button"
        onClick={() => setState('confirm')}
        className="touch-target-lg w-full flex items-center justify-between gap-4 bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 active:scale-[0.98] text-white rounded-3xl px-6 py-5 shadow-lg border-2 border-red-400/60 transition-all duration-200 group"
        aria-label="Activate Lost Mode — send your location to your family"
      >
        <div className="flex items-center gap-4">
          {/* Pulsing alert ring */}
          <div className="relative shrink-0">
            <span className="absolute inset-0 rounded-2xl bg-red-400 animate-ping opacity-40" />
            <div className="relative w-14 h-14 rounded-2xl bg-white/20 backdrop-blur-sm border border-white/30 flex items-center justify-center">
              <MapPin className="w-7 h-7 text-white" />
            </div>
          </div>
          <div className="text-left">
            <div className="text-xs font-bold text-red-200 uppercase tracking-wider mb-0.5">
              Emergency • হেৰুওৱা মোড
            </div>
            <div className="text-xl sm:text-2xl font-black leading-tight">
              I Am Lost — Notify Family
            </div>
            <div className="text-red-200 text-sm font-medium mt-0.5">
              Sends your GPS location to Bikram &amp; ASHA worker Junmoni
            </div>
          </div>
        </div>
        <AlertTriangle className="w-8 h-8 text-red-200 shrink-0 group-hover:text-white transition-colors" />
      </button>

      {/* ── MODAL OVERLAY ──────────────────────────────────────────────────── */}
      {state !== 'idle' && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-calm-fade-in"
          role="dialog"
          aria-modal="true"
          aria-labelledby="lost-mode-title"
        >
          <div className="w-full max-w-md bg-white dark:bg-stone-900 rounded-3xl shadow-2xl border-2 border-red-300 dark:border-red-700 overflow-hidden">

            {/* ── CONFIRM STATE ──────────────────────────────────────────── */}
            {state === 'confirm' && (
              <>
                <div className="bg-red-600 px-6 pt-6 pb-5 text-white">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2 text-xs font-bold text-red-200 uppercase tracking-wider">
                      <AlertTriangle className="w-4 h-4" />
                      Lost Mode — হেৰুওৱা মোড
                    </div>
                    <button
                      type="button"
                      onClick={handleClose}
                      className="w-8 h-8 rounded-full bg-red-500 hover:bg-red-400 flex items-center justify-center transition-colors"
                      aria-label="Cancel"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                  <h2 id="lost-mode-title" className="text-2xl font-black">
                    Send My Location?
                  </h2>
                  <p className="text-red-100 text-sm mt-1 font-medium">
                    আপোনাৰ অৱস্থান পঠিয়াব নে?
                  </p>
                </div>

                <div className="p-6 space-y-5">
                  <p className="text-stone-700 dark:text-stone-300 text-base font-medium leading-relaxed">
                    This will immediately send your <strong>GPS location</strong> and an alert to:
                  </p>

                  {/* Notified contacts */}
                  <div className="space-y-2">
                    <div className="flex items-center gap-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-2xl px-4 py-3">
                      <PhoneCall className="w-5 h-5 text-red-600 dark:text-red-400 shrink-0" />
                      <div>
                        <div className="font-bold text-stone-900 dark:text-stone-100 text-sm">Bikram Baruah (Son)</div>
                        <div className="text-xs text-stone-500 dark:text-stone-400">+91 94350 12345 • Emergency Contact</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-2xl px-4 py-3">
                      <PhoneCall className="w-5 h-5 text-red-600 dark:text-red-400 shrink-0" />
                      <div>
                        <div className="font-bold text-stone-900 dark:text-stone-100 text-sm">Junmoni Saikia (ASHA Worker)</div>
                        <div className="text-xs text-stone-500 dark:text-stone-400">AS-KAM-402 • Kamrup Metropolitan PHC #12</div>
                      </div>
                    </div>
                  </div>

                  <div className="flex gap-3 pt-1">
                    <button
                      type="button"
                      onClick={handleClose}
                      className="flex-1 px-4 py-3 rounded-2xl border-2 border-stone-300 dark:border-stone-700 text-stone-700 dark:text-stone-300 font-bold text-sm hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors"
                    >
                      Cancel — I Am Safe
                    </button>
                    <button
                      type="button"
                      onClick={handleConfirm}
                      className="flex-1 px-4 py-3 rounded-2xl bg-red-600 hover:bg-red-700 text-white font-black text-sm shadow-sm transition-colors flex items-center justify-center gap-2"
                    >
                      <MapPin className="w-4 h-4" />
                      Yes, Send Alert
                    </button>
                  </div>
                </div>
              </>
            )}

            {/* ── LOCATING STATE ─────────────────────────────────────────── */}
            {state === 'locating' && (
              <div className="p-10 flex flex-col items-center text-center gap-4">
                <div className="w-20 h-20 rounded-3xl bg-red-100 dark:bg-red-900/30 flex items-center justify-center">
                  <Loader2 className="w-10 h-10 text-red-600 dark:text-red-400 animate-spin" />
                </div>
                <div>
                  <h2 className="text-xl font-black text-stone-900 dark:text-stone-100">
                    Getting Your Location…
                  </h2>
                  <p className="text-stone-500 dark:text-stone-400 text-sm mt-1">
                    Please keep the app open. GPS is activating.
                  </p>
                  <p className="text-xs text-stone-400 dark:text-stone-500 mt-2">
                    আপোনাৰ অৱস্থান বিচাৰি আছে…
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleClose}
                  className="flex items-center gap-2 px-5 py-2.5 rounded-2xl border-2 border-stone-300 dark:border-stone-700 text-stone-600 dark:text-stone-400 font-bold text-sm hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors"
                >
                  <X className="w-4 h-4" />
                  Cancel
                </button>
              </div>
            )}

            {/* ── SUCCESS STATE ───────────────────────────────────────────── */}
            {state === 'success' && sentAlert && (
              <>
                <div className="bg-emerald-600 px-6 pt-6 pb-5 text-white">
                  <div className="flex items-center gap-2 text-xs font-bold text-emerald-200 uppercase tracking-wider mb-3">
                    <CheckCircle2 className="w-4 h-4" />
                    Alert Sent Successfully
                  </div>
                  <h2 className="text-2xl font-black">Your Family Has Been Notified</h2>
                  <p className="text-emerald-100 text-sm mt-1">আপোনাৰ পৰিয়ালক জনোৱা হৈছে</p>
                </div>

                <div className="p-6 space-y-4">
                  <div className="bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 rounded-2xl p-4 text-sm text-stone-700 dark:text-stone-300 leading-relaxed">
                    <strong>Bikram Baruah</strong> and <strong>Junmoni Saikia</strong> have received your location alert and will reach you as soon as possible. <span className="font-medium">Please stay where you are.</span>
                  </div>

                  {/* GPS coordinates / Maps link */}
                  {sentAlert.location ? (
                    <a
                      href={sentAlert.location.mapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-3 bg-sky-50 dark:bg-sky-900/20 border border-sky-200 dark:border-sky-800 rounded-2xl p-4 hover:bg-sky-100 dark:hover:bg-sky-900/30 transition-colors group"
                    >
                      <Navigation className="w-6 h-6 text-sky-600 dark:text-sky-400 shrink-0" />
                      <div>
                        <div className="font-bold text-sky-900 dark:text-sky-200 text-sm">Your Location on Maps</div>
                        <div className="text-xs text-stone-500 dark:text-stone-400 mt-0.5 font-mono">
                          {sentAlert.location.latitude.toFixed(5)}, {sentAlert.location.longitude.toFixed(5)}
                          {' '}(±{sentAlert.location.accuracy}m)
                        </div>
                      </div>
                      <span className="ml-auto text-xs font-bold text-sky-600 dark:text-sky-400 group-hover:underline">
                        Open ↗
                      </span>
                    </a>
                  ) : (
                    <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-2xl p-4 text-sm text-stone-700 dark:text-stone-300">
                      GPS was unavailable, but the alert has still been sent to your family. Please call Bikram at{' '}
                      <strong>+91 94350 12345</strong>.
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={handleClose}
                    className="w-full px-4 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-sm transition-colors"
                  >
                    OK — I Will Wait Here
                  </button>
                </div>
              </>
            )}

            {/* ── ERROR STATE ─────────────────────────────────────────────── */}
            {state === 'error' && (
              <>
                <div className="bg-red-600 px-6 pt-6 pb-5 text-white">
                  <h2 className="text-2xl font-black">Something Went Wrong</h2>
                  <p className="text-red-100 text-sm mt-1">Please call your family directly</p>
                </div>
                <div className="p-6 space-y-4">
                  <p className="text-stone-700 dark:text-stone-300 text-sm leading-relaxed">
                    {errorMsg || 'Could not send the alert automatically.'} Please call your son <strong>Bikram Baruah</strong> directly:
                  </p>
                  <a
                    href="tel:+919435012345"
                    className="flex items-center justify-center gap-2 w-full px-4 py-3.5 rounded-2xl bg-red-600 hover:bg-red-700 text-white font-black text-sm transition-colors"
                  >
                    <PhoneCall className="w-5 h-5" />
                    Call +91 94350 12345
                  </a>
                  <button
                    type="button"
                    onClick={handleClose}
                    className="w-full px-4 py-3 rounded-2xl border-2 border-stone-300 dark:border-stone-700 text-stone-700 dark:text-stone-300 font-bold text-sm hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors"
                  >
                    Close
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
};

