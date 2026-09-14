import React from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, TrendingUp, Bell, UserCircle2, Building2 } from 'lucide-react';
import { DEMO_PATIENT } from '../data/seedData';

export const CaregiverLayout: React.FC = () => {
  const location = useLocation();

  const tabs = [
    { to: '/caregiver', label: 'Overview', icon: LayoutDashboard },
    { to: '/caregiver/analytics', label: 'Cognitive Analytics', icon: TrendingUp },
    { to: '/caregiver/alerts', label: 'Behavioral Alerts', icon: Bell },
    { to: `/caregiver/patient/${DEMO_PATIENT.id}`, label: 'Patient & ABHA Info', icon: UserCircle2 },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 py-6 sm:px-6">
      {/* Caregiver Patient Identity Card Header */}
      <div className="bg-white rounded-2xl border border-warm-border p-5 mb-6 shadow-warm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-amber-100 border-2 border-amber-300 flex items-center justify-center text-amber-900 font-extrabold text-xl shrink-0 shadow-sm">
            AD
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-bold text-stone-900">{DEMO_PATIENT.name}</h1>
              <span className="text-amber-800 font-medium">({DEMO_PATIENT.regionalName})</span>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-stone-100 text-stone-700 border border-stone-200">
                {DEMO_PATIENT.age} Yrs • Female
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-3 text-xs sm:text-sm text-stone-500 mt-1 font-medium">
              <span className="flex items-center gap-1">
                <Building2 className="w-3.5 h-3.5 text-stone-400" />
                {DEMO_PATIENT.phcCenter}
              </span>
              <span>•</span>
              <span className="text-stone-600 font-mono bg-stone-100 px-2 py-0.5 rounded border border-stone-200">
                ABHA: {DEMO_PATIENT.abhaId}
              </span>
            </div>
          </div>
        </div>

        {/* ASHA Worker & Caregiver Info */}
        <div className="flex flex-wrap items-center gap-3 text-xs bg-amber-50/70 p-3 rounded-xl border border-amber-200/80">
          <div>
            <span className="text-stone-500 block">Family Caregiver:</span>
            <span className="font-semibold text-stone-800">{DEMO_PATIENT.caregiverName}</span>
          </div>
          <div className="h-6 w-px bg-amber-300 hidden sm:block" />
          <div>
            <span className="text-stone-500 block">Designated ASHA Worker:</span>
            <span className="font-semibold text-stone-800">{DEMO_PATIENT.ashaWorkerName}</span>
          </div>
        </div>
      </div>

      {/* Navigation Sub-Tabs */}
      <div className="flex border-b border-stone-200 mb-6 gap-2 sm:gap-4 overflow-x-auto pb-1">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = location.pathname === tab.to;
          return (
            <Link
              key={tab.to}
              to={tab.to}
              className={`flex items-center gap-2 py-3 px-4 font-semibold text-sm rounded-t-xl transition-all border-b-2 whitespace-nowrap ${
                isActive
                  ? 'border-amber-600 text-amber-900 bg-white shadow-sm'
                  : 'border-transparent text-stone-600 hover:text-stone-900 hover:bg-stone-100/60'
              }`}
            >
              <Icon className={`w-4 h-4 ${isActive ? 'text-amber-700' : 'text-stone-400'}`} />
              <span>{tab.label}</span>
            </Link>
          );
        })}
      </div>

      {/* Child Views */}
      <Outlet />
    </div>
  );
};
