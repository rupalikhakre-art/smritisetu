import React, { useState } from 'react';
import { DEMO_PATIENT } from '../../data/seedData';
import { PhoneCall, ShieldAlert, CheckCircle2, User, Building } from 'lucide-react';
import { bambooAudio } from '../../services/audio/bambooChimeAudio';

export const ContactPage: React.FC = () => {
  const [callingName, setCallingName] = useState<string | null>(null);

  const contacts = [
    {
      name: DEMO_PATIENT.emergencyContact.name,
      relation: 'Son (Lives in Guwahati)',
      regionalRelation: 'পুত্ৰ',
      phone: DEMO_PATIENT.emergencyContact.phone,
      type: 'family',
      color: 'border-amber-300 bg-amber-50/50',
      iconBg: 'bg-amber-100 text-amber-900',
    },
    {
      name: DEMO_PATIENT.ashaWorkerName,
      relation: 'Designated ASHA Healthcare Worker',
      regionalRelation: 'আশা কৰ্মী',
      phone: '+91 98540 88210',
      type: 'asha',
      color: 'border-emerald-300 bg-emerald-50/50',
      iconBg: 'bg-emerald-100 text-emerald-900',
    },
    {
      name: DEMO_PATIENT.phcCenter,
      relation: 'Primary Health Centre Emergency Line',
      regionalRelation: 'প্ৰাথমিক স্বাস্থ্য কেন্দ্ৰ',
      phone: '108 / +91 361 254 0122',
      type: 'phc',
      color: 'border-sky-300 bg-sky-50/50',
      iconBg: 'bg-sky-100 text-sky-900',
    },
  ];

  const handleCall = (name: string, phone: string) => {
    bambooAudio.playBambooChime(true);
    setCallingName(name);
    setTimeout(() => {
      setCallingName(null);
    }, 4000);
  };

  return (
    <div className="space-y-6 animate-calm-fade-in">
      <div className="bg-white rounded-3xl border border-warm-border p-6 shadow-warm">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-stone-900">
          Emergency & Family Connect
        </h1>
        <p className="text-stone-600 text-base mt-1">
          পৰিয়াল আৰু স্বাস্থ্যকৰ্মীৰ সৈতে যোগাযোগ • Tap any contact below to connect instantly.
        </p>
      </div>

      {callingName && (
        <div className="bg-emerald-600 text-white rounded-2xl p-5 shadow-warm flex items-center justify-between animate-calm-fade-in">
          <div className="flex items-center gap-3">
            <CheckCircle2 className="w-8 h-8 animate-bounce text-emerald-200" />
            <div>
              <div className="font-bold text-lg">Connecting Call to {callingName}...</div>
              <div className="text-emerald-100 text-sm">Please hold your telephone receiver.</div>
            </div>
          </div>
          <span className="text-xs bg-white/20 px-3 py-1.5 rounded-full font-mono">
            Dialing
          </span>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4">
        {contacts.map((contact) => (
          <div
            key={contact.name}
            className={`rounded-3xl border-2 p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all ${contact.color}`}
          >
            <div className="flex items-center gap-4">
              <div className={`w-16 h-16 rounded-2xl flex items-center justify-center shrink-0 ${contact.iconBg}`}>
                {contact.type === 'phc' ? (
                  <Building className="w-8 h-8" />
                ) : (
                  <User className="w-8 h-8" />
                )}
              </div>
              <div>
                <div className="text-xl sm:text-2xl font-extrabold text-stone-900">
                  {contact.name}
                </div>
                <div className="text-sm font-semibold text-stone-700 mt-0.5">
                  {contact.relation} • <span className="text-amber-800">{contact.regionalRelation}</span>
                </div>
                <div className="text-stone-500 font-mono text-sm mt-1">
                  {contact.phone}
                </div>
              </div>
            </div>

            <button
              onClick={() => handleCall(contact.name, contact.phone)}
              type="button"
              className="touch-target-lg py-4 px-6 rounded-2xl bg-emerald-700 hover:bg-emerald-800 active:scale-95 text-white font-bold text-lg flex items-center justify-center gap-2 shadow-sm transition-all"
            >
              <PhoneCall className="w-6 h-6" />
              <span>Tap to Call</span>
            </button>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-2xl border border-warm-border p-5 text-stone-600 text-sm flex items-start gap-3">
        <ShieldAlert className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
        <div>
          <span className="font-semibold text-stone-800 block">Caregiver Notification Notice</span>
          In offline mode, emergency phone dialers trigger native device telephony directly via SIM card without requiring internet.
        </div>
      </div>
    </div>
  );
};
