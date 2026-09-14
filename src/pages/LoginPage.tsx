import React from 'react';
import { useNavigate } from 'react-router-dom';
import { DEMO_PATIENT, DEMO_CAREGIVER } from '../data/seedData';
import { User, Activity, HeartHandshake, ShieldCheck } from 'lucide-react';

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();

  const handleSelectRole = (role: 'patient' | 'caregiver' | 'asha') => {
    if (role === 'patient') {
      navigate('/patient');
    } else {
      navigate('/caregiver');
    }
  };

  return (
    <div className="max-w-xl mx-auto py-10 px-4 space-y-6 animate-calm-fade-in text-center">
      <div className="space-y-2">
        <h1 className="text-3xl font-black text-stone-900">Choose Profile</h1>
        <p className="text-stone-600 text-sm">
          Select your role to access Smriti Setu's dedicated interface
        </p>
      </div>

      <div className="space-y-4 pt-2">
        {/* Patient Profile Card */}
        <button
          onClick={() => handleSelectRole('patient')}
          type="button"
          className="touch-target-lg w-full p-5 rounded-3xl bg-white border-2 border-amber-300 hover:border-amber-500 hover:bg-amber-50/40 transition-all text-left flex items-center justify-between shadow-warm group"
        >
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-amber-100 border-2 border-amber-300 flex items-center justify-center text-amber-900 font-extrabold text-xl shrink-0 group-hover:scale-105 transition-transform">
              AD
            </div>
            <div>
              <div className="text-lg sm:text-xl font-bold text-stone-900">{DEMO_PATIENT.name}</div>
              <div className="text-sm text-stone-500 font-medium">
                Elderly Patient ({DEMO_PATIENT.regionalName}) • Guwahati
              </div>
            </div>
          </div>
          <span className="text-xs font-bold px-3 py-1.5 rounded-xl bg-amber-600 text-white">
            Enter
          </span>
        </button>

        {/* Caregiver Profile Card */}
        <button
          onClick={() => handleSelectRole('caregiver')}
          type="button"
          className="touch-target-lg w-full p-5 rounded-3xl bg-white border-2 border-stone-200 hover:border-sky-500 hover:bg-sky-50/30 transition-all text-left flex items-center justify-between shadow-warm group"
        >
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-sky-100 border-2 border-sky-300 flex items-center justify-center text-sky-900 font-extrabold text-xl shrink-0 group-hover:scale-105 transition-transform">
              BB
            </div>
            <div>
              <div className="text-lg sm:text-xl font-bold text-stone-900">{DEMO_CAREGIVER.name}</div>
              <div className="text-sm text-stone-500 font-medium">
                Family Caregiver (Son) • Telemetry & Routine Monitor
              </div>
            </div>
          </div>
          <span className="text-xs font-bold px-3 py-1.5 rounded-xl bg-stone-900 text-white">
            Enter
          </span>
        </button>

        {/* ASHA Worker Profile Card */}
        <button
          onClick={() => handleSelectRole('asha')}
          type="button"
          className="touch-target-lg w-full p-5 rounded-3xl bg-white border-2 border-stone-200 hover:border-emerald-500 hover:bg-emerald-50/30 transition-all text-left flex items-center justify-between shadow-warm group"
        >
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-emerald-100 border-2 border-emerald-300 flex items-center justify-center text-emerald-900 font-extrabold text-xl shrink-0 group-hover:scale-105 transition-transform">
              JS
            </div>
            <div>
              <div className="text-lg sm:text-xl font-bold text-stone-900">{DEMO_PATIENT.ashaWorkerName}</div>
              <div className="text-sm text-stone-500 font-medium">
                ASHA Community Health Worker • Kamrup PHC #12
              </div>
            </div>
          </div>
          <span className="text-xs font-bold px-3 py-1.5 rounded-xl bg-emerald-700 text-white">
            Enter
          </span>
        </button>
      </div>

      <div className="pt-4 text-xs text-stone-500 flex items-center justify-center gap-2">
        <ShieldCheck className="w-4 h-4 text-emerald-700" />
        <span>Pre-authenticated offline profile session for hackathon jury demonstration.</span>
      </div>
    </div>
  );
};
