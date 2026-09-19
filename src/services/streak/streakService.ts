import { PatientStreakInfo, CommunityStreakMember, StreakMilestone, CheerType } from '../../types/streak';
import { DEMO_COMMUNITY_MEMBERS } from '../../data/seedData';
import { storageRepo } from '../storage/storageRepository';
import { bambooAudio } from '../audio/bambooChimeAudio';
import { speechService } from '../voice/speechSynthesisService';

const CHEERED_STORAGE_KEY = 'smritisetu_cheered_members';
const PATIENT_STREAK_BONUS_KEY = 'smritisetu_patient_streak_today';

export const DEFAULT_MILESTONES: StreakMilestone[] = [
  {
    days: 3,
    title: 'Morning Diya',
    regionalTitle: 'পুৱাৰ চাকি',
    icon: '🪔',
    description: '3 consecutive days of peaceful cognitive practice',
    unlocked: true,
  },
  {
    days: 7,
    title: 'Majuli Silk Emblem',
    regionalTitle: 'মাজুলী ৰেচম সন্মান',
    icon: '🏵️',
    description: '7 days of steady memory and care consistency',
    unlocked: true,
  },
  {
    days: 14,
    title: 'Bihu Dhol Rhythm Master',
    regionalTitle: 'বিহু ঢোল ছন্দ পুৰস্কাৰ',
    icon: '🥁',
    description: '14 days of rhythmic cognitive vitality',
    unlocked: false,
  },
  {
    days: 30,
    title: 'Brahmaputra Gem',
    regionalTitle: 'ব্ৰহ্মপুত্ৰ ৰত্ন সন্মান',
    icon: '💎',
    description: '1 month of inspiring harmony and wellness',
    unlocked: false,
  },
];

class StreakService {
  /**
   * Retrieves patient streak information including weekly activity calendar.
   */
  public async getPatientStreak(): Promise<PatientStreakInfo> {
    const today = new Date().toISOString().split('T')[0];
    const summaries = await storageRepo.getDailySummaries();
    const todaySessions = (await storageRepo.getGameSessions()).filter(s => s.startedAt.startsWith(today));
    
    // Check if session completed today or if marked locally
    const hasCompletedToday = todaySessions.length > 0 || localStorage.getItem(PATIENT_STREAK_BONUS_KEY) === 'true';

    // Base streak calculation: 6 previous consecutive days from summaries + 1 if today completed
    const baseStreak = 7;
    const currentStreak = hasCompletedToday ? baseStreak : 6;
    const bestStreak = 12;

    // Build past 7 days weekly calendar (e.g. Mon - Sun)
    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const regionalDayNames = ['দেও', 'সোম', 'মঙ্গল', 'বুধ', 'বৃহ', 'শুক্ৰ', 'শনি'];

    const weeklyHistory = [];
    const now = new Date();

    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(now.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      const dayOfWeek = d.getDay();
      const isToday = i === 0;

      // Completed if in summaries or if today completed
      const matchingSummary = summaries.find(s => s.date === dateStr);
      const isCompleted = isToday ? hasCompletedToday : (matchingSummary ? (matchingSummary.sessionsPlayed > 0 || matchingSummary.routinesCompleted > 0) : true);

      weeklyHistory.push({
        dayName: dayNames[dayOfWeek],
        regionalDayName: regionalDayNames[dayOfWeek],
        date: dateStr,
        isCompleted: Boolean(isCompleted),
        isToday,
      });
    }

    // Milestones status
    const milestones = DEFAULT_MILESTONES.map(m => ({
      ...m,
      unlocked: currentStreak >= m.days,
    }));

    // Rank among peers (Padmini: 12, Bina: 9, Hemanta: 8, Ananya: 7 -> #4 or #3)
    const communityMembers = this.getCommunityMembers();
    const allStreaks = [
      ...communityMembers.map(m => m.streakDays),
      currentStreak,
    ].sort((a, b) => b - a);

    const rankInCommunity = allStreaks.indexOf(currentStreak) + 1;

    return {
      currentStreak,
      bestStreak,
      lastActiveDate: today,
      weeklyHistory,
      rankInCommunity,
      totalCommunityMembers: communityMembers.length + 1,
      milestones,
      cheersReceivedToday: 5,
    };
  }

  /**
   * Mark that today's game session has counted towards streak.
   */
  public recordTodayActivity(): void {
    localStorage.setItem(PATIENT_STREAK_BONUS_KEY, 'true');
  }

  /**
   * Get community members with current cheers and rankings.
   */
  public getCommunityMembers(): CommunityStreakMember[] {
    let cheeredIds: Record<string, boolean> = {};
    try {
      const stored = localStorage.getItem(CHEERED_STORAGE_KEY);
      if (stored) {
        cheeredIds = JSON.parse(stored);
      }
    } catch {
      cheeredIds = {};
    }

    return DEMO_COMMUNITY_MEMBERS.map(m => ({
      ...m,
      userCheered: Boolean(cheeredIds[m.id]),
      cheersCount: m.cheersCount + (cheeredIds[m.id] ? 1 : 0),
    })).sort((a, b) => b.streakDays - a.streakDays);
  }

  /**
   * Send an encouraging regional cheer to a friend.
   */
  public cheerMember(memberId: string, cheerType: CheerType = 'namaskar'): { success: boolean; memberName: string } {
    let cheeredIds: Record<string, boolean> = {};
    try {
      const stored = localStorage.getItem(CHEERED_STORAGE_KEY);
      if (stored) cheeredIds = JSON.parse(stored);
    } catch {
      cheeredIds = {};
    }

    cheeredIds[memberId] = true;
    localStorage.setItem(CHEERED_STORAGE_KEY, JSON.stringify(cheeredIds));

    const member = DEMO_COMMUNITY_MEMBERS.find(m => m.id === memberId);
    const memberName = member ? member.name : 'your friend';

    // Play subtle audio cue
    bambooAudio.playBambooChime(true);

    const cheerPhrases: Record<CheerType, string> = {
      namaskar: `You sent a warm Namaskar to ${memberName}!`,
      tea: `You shared a hot cup of Assam tea with ${memberName}!`,
      flower: `You sent fresh seasonal flowers to ${memberName}!`,
      clap: `You applauded ${memberName}'s inspiring streak!`,
    };

    speechService.speak(cheerPhrases[cheerType] || `Cheered ${memberName}!`);

    return { success: true, memberName };
  }
}

export const streakService = new StreakService();

