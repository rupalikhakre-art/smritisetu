import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { RootLayout } from '../layouts/RootLayout';
import { PatientLayout } from '../layouts/PatientLayout';
import { CaregiverLayout } from '../layouts/CaregiverLayout';

// Pages
import { LandingPage } from '../pages/LandingPage';
import { LoginPage } from '../pages/LoginPage';
import { PatientDashboard } from '../pages/patient/PatientDashboard';
import { RoutinePage } from '../pages/patient/RoutinePage';
import { SmritiXoraniGamePage } from '../pages/patient/SmritiXoraniGamePage';
import { MotifMatchPage } from '../pages/patient/games/MotifMatchPage';
import { CulturalPairMatchPage } from '../pages/patient/games/CulturalPairMatchPage';
import { RhythmRecallPage } from '../pages/patient/games/RhythmRecallPage';
import { FamilyVoiceGamePage } from '../pages/patient/games/FamilyVoiceGamePage';
import { FamilyPhotoGamePage } from '../pages/patient/games/FamilyPhotoGamePage';
import { GameResultPage } from '../pages/patient/GameResultPage';
import { ContactPage } from '../pages/patient/ContactPage';

import { CaregiverOverviewPage } from '../pages/caregiver/CaregiverOverviewPage';
import { AnalyticsPage } from '../pages/caregiver/AnalyticsPage';
import { AlertsPage } from '../pages/caregiver/AlertsPage';
import { PatientProfilePage } from '../pages/caregiver/PatientProfilePage';
import { GuidePatientPage } from '../pages/caregiver/GuidePatientPage';

export const AppRouter: React.FC = () => {
  return (
    <Routes>
      <Route element={<RootLayout />}>
        {/* PUBLIC ROUTES */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<LoginPage />} />

        {/* PATIENT TOUCHPOINT ROUTES */}
        <Route path="/patient" element={<PatientLayout />}>
          <Route index element={<PatientDashboard />} />
          <Route path="routine" element={<RoutinePage />} />
          
          {/* SMRITI XORANI GAME SUITE */}
          <Route path="smriti-xorani" element={<SmritiXoraniGamePage />} />
          <Route path="smriti-xorani/match" element={<MotifMatchPage />} />
          <Route path="smriti-xorani/pairs" element={<CulturalPairMatchPage />} />
          <Route path="smriti-xorani/rhythm" element={<RhythmRecallPage />} />
          <Route path="smriti-xorani/voice"  element={<FamilyVoiceGamePage />} />
          <Route path="smriti-xorani/photo"  element={<FamilyPhotoGamePage />} />

          <Route path="game-result" element={<GameResultPage />} />
          <Route path="contact" element={<ContactPage />} />
        </Route>

        {/* CAREGIVER & ASHA TELEMETRY ROUTES */}
        <Route path="/caregiver" element={<CaregiverLayout />}>
          <Route index element={<CaregiverOverviewPage />} />
          <Route path="analytics" element={<AnalyticsPage />} />
          <Route path="alerts" element={<AlertsPage />} />
          <Route path="patient/:id" element={<PatientProfilePage />} />
          <Route path="guide-patient" element={<GuidePatientPage />} />
        </Route>

        {/* CATCH ALL */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
};
