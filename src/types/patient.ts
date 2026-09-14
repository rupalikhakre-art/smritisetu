export interface EmergencyContact {
  name: string;
  relation: string;
  phone: string;
}

export interface Patient {
  id: string;
  name: string;
  regionalName: string;
  age: number;
  gender: 'female' | 'male' | 'other';
  primaryLanguage: 'en' | 'as' | 'mizo';
  location: string;
  phcCenter: string;
  abhaId?: string;
  caregiverId: string;
  caregiverName: string;
  ashaWorkerName: string;
  ashaWorkerId: string;
  emergencyContact: EmergencyContact;
  profilePhoto?: string;
  notes: string;
  createdAt: string;
}

export interface Caregiver {
  id: string;
  name: string;
  relation: string;
  phone: string;
  email: string;
  patientId: string;
}
