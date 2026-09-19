export interface StreakMilestone {
  days: number;
  title: string;
  regionalTitle: string;
  icon: string;
  description: string;
  unlocked: boolean;
}

export interface DayActivity {
  dayName: string; // 'Mon', 'Tue', etc.
  regionalDayName: string; // 'সোম', 'মঙ্গল', etc.
  date: string; // YYYY-MM-DD
  isCompleted: boolean;
  isToday: boolean;
}

export interface PatientStreakInfo {
  currentStreak: number;
  bestStreak: number;
  lastActiveDate: string;
  weeklyHistory: DayActivity[];
  rankInCommunity: number;
  totalCommunityMembers: number;
  milestones: StreakMilestone[];
  cheersReceivedToday: number;
}

export interface CommunityStreakMember {
  id: string;
  name: string;
  regionalName: string;
  initials: string;
  location: string;
  streakDays: number;
  currentActivity: string;
  activityIcon: string;
  isActive: boolean;
  avatarColor: string;
  cheersCount: number;
  userCheered: boolean;
  badge: string;
  badgeTitle: string;
}

export type CheerType = 'namaskar' | 'tea' | 'flower' | 'clap';

export interface CheerOption {
  type: CheerType;
  label: string;
  regionalLabel: string;
  icon: string;
}

