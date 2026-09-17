import React, { useState } from 'react';
import { DEMO_PATIENT } from '../../data/seedData';
import {
  CreditCard,
  Building,
  User,
  Phone,
  Calendar,
  FileCode2,
  Copy,
  Check,
  ShieldCheck,
  Download,
  QrCode,
  MapPin,
  HeartHandshake,
} from 'lucide-react';

export const PatientProfilePage: React.FC = () => {
  const [showFhir, setShowFhir] = useState(false);
  const [copied, setCopied] = useState(false);

  const fhirPayload = {
    resourceType: 'Patient',
    id: DEMO_PATIENT.id,
    meta: {
      profile: ['https://nrces.in/ndhm/fhir/r4/StructureDefinition/Patient'],
      lastUpdated: new Date().toISOString(),
    },
    identifier: [
      {
        type: {
          coding: [
            {
              system: 'https://ndhm.in/fhir/valueset/identifier-type',
              code: 'ABHA',
              display: 'Ayushman Bharat Health Account',
            },
          ],
        },
        system: 'https://healthid.ndhm.gov.in',
        value: DEMO_PATIENT.abhaId,
      },
    ],
    name: [
      {
        use: 'official',
        text: DEMO_PATIENT.name,
        extension: [
          {
            url: 'https://smritisetu.in/fhir/regional-name',
            valueString: DEMO_PATIENT.regionalName,
          },
        ],
      },
    ],
    gender: DEMO_PATIENT.gender,
    birthDate: '1954-04-14',
    address: [
      {
        use: 'home',
        text: DEMO_PATIENT.location,
        state: 'Assam',
        country: 'IND',
      },
    ],
    managingOrganization: {
      display: DEMO_PATIENT.phcCenter,
    },
    extension: [
      {
        url: 'https://smritisetu.in/fhir/cognitive-telemetry-status',
        valueString: 'Active - Mild Cognitive Support Program',
      },
      {
        url: 'https://smritisetu.in/fhir/designated-asha',
        valueString: DEMO_PATIENT.ashaWorkerName,
      },
    ],
  };

  const handleCopyFhir = () => {
    navigator.clipboard.writeText(JSON.stringify(fhirPayload, null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <div className="space-y-7 animate-calm-fade-in max-w-5xl mx-auto">
      {/* Patient Profile Card */}
      <div className="bg-white dark:bg-stone-900 rounded-3xl border-2 border-warm-border dark:border-stone-800 p-6 sm:p-8 shadow-warm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-stone-200/80 dark:border-stone-700/60">
          <div className="flex items-center gap-4">
            <div className="w-18 h-18 sm:w-20 sm:h-20 rounded-3xl bg-gradient-to-br from-amber-400 to-amber-600 border-2 border-amber-300 flex items-center justify-center text-white text-2xl sm:text-3xl font-black shadow-md shrink-0">
              AD
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="text-2xl sm:text-3xl font-black text-stone-900 dark:text-stone-100">{DEMO_PATIENT.name}</h1>
                <span className="text-xl font-bold text-amber-800 dark:text-amber-400">({DEMO_PATIENT.regionalName})</span>
              </div>
              <p className="text-xs sm:text-sm text-stone-500 dark:text-stone-400 mt-1 font-medium">
                Registered Beneficiary • Smriti Setu North East Cognitive Support Program
              </p>
            </div>
          </div>

          <span className="px-4 py-1.5 rounded-full text-xs font-bold bg-emerald-100 dark:bg-emerald-900/40 text-emerald-900 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-700 self-start sm:self-auto shadow-sm">
            🟢 Active Home Care
          </span>
        </div>

        {/* Profile Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pt-6 text-sm">
          <div className="space-y-1">
            <span className="text-xs font-extrabold text-stone-400 dark:text-stone-500 uppercase tracking-wider block">Age & Gender</span>
            <div className="font-bold text-stone-900 dark:text-stone-100 text-base">{DEMO_PATIENT.age} Years • Female</div>
          </div>

          <div className="space-y-1">
            <span className="text-xs font-extrabold text-stone-400 dark:text-stone-500 uppercase tracking-wider block">Primary Language</span>
            <div className="font-bold text-stone-900 dark:text-stone-100 text-base">Assamese (অসমীয়া) / English</div>
          </div>

          <div className="space-y-1">
            <span className="text-xs font-extrabold text-stone-400 dark:text-stone-500 uppercase tracking-wider block">Residential Location</span>
            <div className="font-bold text-stone-900 dark:text-stone-100 text-base flex items-center gap-1.5">
              <MapPin className="w-4 h-4 text-amber-700 dark:text-amber-400 shrink-0" />
              <span>{DEMO_PATIENT.location}</span>
            </div>
          </div>

          <div className="space-y-1">
            <span className="text-xs font-extrabold text-stone-400 dark:text-stone-500 uppercase tracking-wider block">Linked PHC Center</span>
            <div className="font-bold text-stone-900 dark:text-stone-100 text-base flex items-center gap-1.5">
              <Building className="w-4 h-4 text-sky-700 dark:text-sky-400 shrink-0" />
              <span>{DEMO_PATIENT.phcCenter}</span>
            </div>
          </div>

          <div className="space-y-1">
            <span className="text-xs font-extrabold text-stone-400 dark:text-stone-500 uppercase tracking-wider block">Family Caregiver</span>
            <div className="font-bold text-stone-900 dark:text-stone-100 text-base flex items-center gap-1.5">
              <User className="w-4 h-4 text-amber-700 dark:text-amber-400 shrink-0" />
              <span>{DEMO_PATIENT.caregiverName}</span>
            </div>
          </div>

          <div className="space-y-1">
            <span className="text-xs font-extrabold text-stone-400 dark:text-stone-500 uppercase tracking-wider block">Designated ASHA Worker</span>
            <div className="font-bold text-stone-900 dark:text-stone-100 text-base flex items-center gap-1.5">
              <HeartHandshake className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0" />
              <span>{DEMO_PATIENT.ashaWorkerName} (ID: {DEMO_PATIENT.ashaWorkerId})</span>
            </div>
          </div>
        </div>

        <div className="mt-6 pt-6 border-t border-stone-200/80 dark:border-stone-700/60 bg-stone-50/80 dark:bg-stone-800/60 p-4 sm:p-5 rounded-2xl border border-stone-200 dark:border-stone-700">
          <span className="text-xs font-black text-stone-600 dark:text-stone-400 uppercase tracking-wider block mb-1">Caregiver Clinical Observation Notes</span>
          <p className="text-sm text-stone-700 dark:text-stone-300 leading-relaxed font-medium">
            {DEMO_PATIENT.notes}
          </p>
        </div>
      </div>

      {/* OFFICIAL-GRADE AYUSHMAN BHARAT ABHA DIGITAL HEALTH CARD */}
      <div className="relative overflow-hidden bg-gradient-to-br from-amber-600 via-amber-700 to-stone-900 text-white rounded-3xl p-6 sm:p-8 shadow-warm border-3 border-amber-400 max-w-xl">
        {/* Tricolor decorative top stripe */}
        <div className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-orange-500 via-white to-green-600" />

        <div className="flex items-center justify-between pb-4 border-b border-white/20 mt-1">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-white/20 border border-white/30 flex items-center justify-center text-white">
              <CreditCard className="w-5 h-5 text-amber-200" />
            </div>
            <div>
              <span className="font-black tracking-wider text-xs uppercase block text-amber-100">
                National Health Authority (NHA)
              </span>
              <span className="font-bold text-xs text-white">Ayushman Bharat Health Card (ABHA)</span>
            </div>
          </div>

          <span className="text-[11px] font-mono bg-white/20 px-2.5 py-1 rounded-full text-amber-100 border border-white/20 font-bold">
            NDHM Verified
          </span>
        </div>

        <div className="my-6 flex items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="text-xs text-amber-200 uppercase tracking-wider font-extrabold">
              14-Digit ABHA Health Address
            </div>
            <div className="font-mono text-2xl sm:text-3xl font-black tracking-widest text-white drop-shadow-md">
              {DEMO_PATIENT.abhaId}
            </div>
            <div className="text-xs text-amber-100/90 font-mono">
              PHR: ananya.devi@abdm
            </div>
          </div>

          {/* Stylized QR Code Preview */}
          <div className="w-20 h-20 bg-white rounded-2xl p-2 flex flex-col items-center justify-center shrink-0 shadow-md">
            <QrCode className="w-full h-full text-stone-900" />
          </div>
        </div>

        <div className="flex items-end justify-between pt-4 border-t border-white/20 text-xs text-amber-100">
          <div>
            <div className="font-black text-base text-white">{DEMO_PATIENT.name}</div>
            <div className="font-medium">DOB: 14/04/1954 • Female • Blood: B+</div>
          </div>
          <div className="text-right">
            <div className="font-bold text-amber-200">Linked PHC Facility</div>
            <div className="font-medium">Kamrup Metropolitan PHC #12</div>
          </div>
        </div>
      </div>

      {/* ABDM FHIR INTEGRATION INTERFACE STUB */}
      <div className="bg-white dark:bg-stone-900 rounded-3xl border-2 border-warm-border dark:border-stone-800 p-6 sm:p-7 shadow-warm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 text-stone-900 dark:text-stone-100 font-black text-lg">
              <FileCode2 className="w-5 h-5 text-sky-700 dark:text-sky-400" />
              <span>ABDM FHIR R4 Interoperability Specification</span>
            </div>
            <p className="text-xs sm:text-sm text-stone-500 dark:text-stone-400 font-medium mt-0.5">
              FHIR-compliant patient profile schema designed for national sandbox telemetry export.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowFhir(!showFhir)}
              type="button"
              className="px-4 py-2 rounded-xl bg-stone-100 dark:bg-stone-800 hover:bg-stone-200 dark:hover:bg-stone-700 text-stone-800 dark:text-stone-200 text-xs font-bold transition-colors border border-stone-200 dark:border-stone-700 shadow-sm"
            >
              {showFhir ? 'Hide Schema' : 'View FHIR Schema'}
            </button>
            <button
              onClick={handleCopyFhir}
              type="button"
              className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold flex items-center gap-1.5 transition-colors shadow-sm"
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied JSON' : 'Copy JSON'}</span>
            </button>
          </div>
        </div>

        {showFhir && (
          <pre className="bg-stone-900 text-emerald-400 p-5 rounded-2xl text-xs font-mono overflow-x-auto max-h-96 shadow-inner border border-stone-800">
            {JSON.stringify(fhirPayload, null, 2)}
          </pre>
        )}
      </div>
    </div>
  );
};
