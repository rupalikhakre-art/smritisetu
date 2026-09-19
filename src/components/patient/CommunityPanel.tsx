import React, { useState, useEffect } from 'react';
import { streakService } from '../../services/streak/streakService';
import { CommunityStreakMember, PatientStreakInfo, CheerType, CheerOption } from '../../types/streak';
import { Users, Wifi, Flame, Trophy, Heart, Send, CheckCircle2, Award, Sparkles } from 'lucide-react';

const CHEER_OPTIONS: CheerOption[] = [
  { type: 'namaskar', label: 'Namaskar', regionalLabel: 'নমস্কাৰ', icon: '🙏' },
  { type: 'tea', label: 'Warm Tea', regionalLabel: 'চাহ', icon: '☕' },
  { type: 'flower', label: 'Blessing', regionalLabel: 'ফুল/আশীৰ্বাদ', icon: '🌸' },
  { type: 'clap', label: 'Well Done', regionalLabel: 'উৎসাহ', icon: '👏' },
];

export const CommunityPanel: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'streaks' | 'live'>('streaks');
  const [members, setMembers] = useState<CommunityStreakMember[]>([]);
  const [patientStreak, setPatientStreak] = useState<PatientStreakInfo | null>(null);
  const [cheerTargetMember, setCheerTargetMember] = useState<CommunityStreakMember | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const loadData = async () => {
    const mems = streakService.getCommunityMembers();
    setMembers(mems);
    const streak = await streakService.getPatientStreak();
    setPatientStreak(streak);
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSendCheer = (member: CommunityStreakMember, cheerType: CheerType) => {
    streakService.cheerMember(member.id, cheerType);
    const selectedOption = CHEER_OPTIONS.find(o => o.type === cheerType);
    const icon = selectedOption?.icon || '🙏';
    setToastMessage(`Sent ${icon} ${selectedOption?.label} to ${member.name}!`);
    setCheerTargetMember(null);
    loadData();

    setTimeout(() => {
      setToastMessage(null);
    }, 4000);
  };

  const activeCount = members.filter(m => m.isActive).length;

  return (
    <section
      aria-label="Community Activity & Friendly Streaks"
      className="bg-white dark:bg-stone-900 rounded-3xl border-2 border-warm-border dark:border-stone-800 p-5 sm:p-7 shadow-warm overflow-hidden relative"
    >
      {/* Subtle decorative background gradient */}
      <div className="absolute top-0 right-0 -mt-12 -mr-12 w-56 h-56 bg-gradient-to-br from-amber-300/15 via-purple-300/10 to-emerald-300/15 dark:from-amber-700/10 dark:to-emerald-700/10 rounded-full blur-3xl pointer-events-none" />

      {/* Header & Tabs */}
      <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5 pb-4 border-b border-stone-100 dark:border-stone-800">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-800 dark:text-amber-400 uppercase tracking-wider mb-0.5">
            <span>সম্প্ৰদায় আৰু প্ৰতিযোগিতা</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-stone-900 dark:text-stone-100 flex items-center gap-2">
            <span>Guwahati Elders Circle</span>
            <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-amber-100 dark:bg-amber-900/40 text-amber-900 dark:text-amber-300 border border-amber-300 dark:border-amber-700">
              বন্ধু সমাজ
            </span>
          </h2>
          <p className="text-stone-500 dark:text-stone-400 text-xs sm:text-sm mt-0.5">
            Encouraging each other, celebrating daily memory streaks, and walking together
          </p>
        </div>

        {/* Tab Switcher Buttons */}
        <div className="flex items-center p-1 bg-stone-100 dark:bg-stone-800 rounded-2xl border border-stone-200 dark:border-stone-700 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setActiveTab('streaks')}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-bold transition-all ${
              activeTab === 'streaks'
                ? 'bg-gradient-to-r from-amber-500 to-amber-600 text-white shadow-sm'
                : 'text-stone-600 dark:text-stone-300 hover:text-stone-900 dark:hover:text-white'
            }`}
          >
            <Flame className="w-4 h-4 text-amber-100" />
            <span>Streaks & Ranking</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('live')}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-bold transition-all ${
              activeTab === 'live'
                ? 'bg-white dark:bg-stone-700 text-stone-900 dark:text-stone-100 shadow-sm'
                : 'text-stone-600 dark:text-stone-300 hover:text-stone-900 dark:hover:text-white'
            }`}
          >
            <Wifi className="w-4 h-4 text-emerald-500" />
            <span>Live Activity ({activeCount})</span>
          </button>
        </div>
      </div>

      {/* Floating Toast Notification */}
      {toastMessage && (
        <div className="relative z-20 mb-4 p-3.5 bg-gradient-to-r from-emerald-600 to-teal-700 text-white rounded-2xl shadow-lg flex items-center justify-between text-sm font-bold animate-calm-fade-in">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-amber-200" />
            <span>{toastMessage}</span>
          </div>
          <button
            type="button"
            onClick={() => setToastMessage(null)}
            className="text-xs bg-white/20 hover:bg-white/30 px-2 py-1 rounded-lg"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* TAB 1: STREAKS & FRIENDLY COMPETITION LEADERBOARD */}
      {activeTab === 'streaks' && (
        <div className="relative z-10 space-y-5">
          {/* PERSONAL USER STREAK SPOTLIGHT CARD */}
          {patientStreak && (
            <div className="bg-gradient-to-br from-amber-500 via-amber-600 to-amber-700 text-white rounded-3xl p-5 sm:p-6 shadow-md border-2 border-amber-400 relative overflow-hidden">
              <div className="absolute right-0 bottom-0 opacity-10 pointer-events-none transform translate-x-4 translate-y-4">
                <Flame className="w-48 h-48 text-white" />
              </div>

              <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 text-white text-xs font-black backdrop-blur-sm">
                    <Trophy className="w-3.5 h-3.5 text-amber-200" />
                    <span>আপোনাৰ স্থান: #{patientStreak.rankInCommunity} In Guwahati Circle</span>
                  </div>
                  <h3 className="text-2xl sm:text-3xl font-black">
                    Your Streak: {patientStreak.currentStreak} Days 🔥
                  </h3>
                  <p className="text-amber-100 text-xs sm:text-sm font-medium">
                    সাত দিনৰ নিৰন্তৰ স্মৃতি সাধনা • You unlocked the <span className="font-bold underline">Majuli Silk Emblem 🏵️</span>!
                  </p>
                </div>

                {/* Week Day Pills */}
                <div className="bg-black/15 p-3 rounded-2xl backdrop-blur-sm border border-white/20">
                  <div className="text-[11px] font-bold text-amber-200 mb-1.5 uppercase tracking-wide text-center">
                    This Week's Activity (এই সপ্তাহ)
                  </div>
                  <div className="flex items-center gap-1.5 justify-center">
                    {patientStreak.weeklyHistory.map((day) => (
                      <div
                        key={day.date}
                        className={`flex flex-col items-center justify-center w-8 h-10 rounded-xl text-xs font-bold transition-all ${
                          day.isCompleted
                            ? 'bg-amber-300 text-amber-950 shadow-sm'
                            : day.isToday
                            ? 'bg-white/30 text-white border border-dashed border-white'
                            : 'bg-white/10 text-amber-200'
                        }`}
                        title={`${day.dayName}: ${day.isCompleted ? 'Completed' : 'Pending'}`}
                      >
                        <span className="text-[10px] leading-tight opacity-90">{day.regionalDayName}</span>
                        {day.isCompleted ? (
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-800 stroke-[3]" />
                        ) : (
                          <span className="w-1.5 h-1.5 rounded-full bg-amber-200/50 mt-1" />
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* COMMUNITY COLLECTIVE GOAL PROGRESS */}
          <div className="bg-stone-50 dark:bg-stone-800/60 rounded-2xl border border-stone-200 dark:border-stone-700 p-4">
            <div className="flex items-center justify-between text-xs sm:text-sm font-bold mb-2">
              <div className="flex items-center gap-2 text-stone-800 dark:text-stone-200">
                <Users className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                <span>Guwahati Elders Weekly Collective Goal</span>
              </div>
              <span className="text-amber-800 dark:text-amber-400 font-extrabold">42 / 50 Sessions (84%)</span>
            </div>
            <div className="w-full bg-stone-200 dark:bg-stone-700 h-3 rounded-full overflow-hidden">
              <div
                className="bg-gradient-to-r from-amber-500 to-emerald-500 h-full rounded-full transition-all duration-500"
                style={{ width: '84%' }}
              />
            </div>
            <div className="text-[11px] text-stone-500 dark:text-stone-400 mt-1.5 font-medium flex items-center justify-between">
              <span>8 more sessions to unlock the Community Bihu Celebration badge 🎉</span>
              <span>84% Complete</span>
            </div>
          </div>

          {/* FRIENDLY SENIORS LEADERBOARD LIST */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between px-1">
              <h4 className="text-sm font-extrabold text-stone-900 dark:text-stone-100 uppercase tracking-wider flex items-center gap-1.5">
                <Trophy className="w-4 h-4 text-amber-500" />
                <span>Friendly Seniors Circle • বন্ধুৰ তালিকা</span>
              </h4>
              <span className="text-xs text-stone-500 dark:text-stone-400 font-semibold">
                Tap to send cheers & blessings
              </span>
            </div>

            <div className="grid grid-cols-1 gap-2.5">
              {/* Combine peers and patient dynamically for display */}
              {members.map((member, index) => {
                const rank = index + 1;
                const isTop3 = rank <= 3;
                const rankBadges = ['👑 1st', '🥈 2nd', '🥉 3rd'];

                return (
                  <div
                    key={member.id}
                    className={`flex flex-col sm:flex-row sm:items-center justify-between p-3.5 sm:p-4 rounded-2xl border transition-all gap-3 ${
                      member.userCheered
                        ? 'bg-amber-50/60 dark:bg-amber-950/20 border-amber-300 dark:border-amber-800'
                        : 'bg-stone-50/70 dark:bg-stone-800/50 border-stone-200 dark:border-stone-700 hover:border-stone-300'
                    }`}
                  >
                    {/* Left: Rank, Avatar, Name, Location & Badges */}
                    <div className="flex items-center gap-3 min-w-0">
                      {/* Rank Indicator */}
                      {isTop3 ? (
                        <div className="w-10 h-10 rounded-xl flex flex-col items-center justify-center font-black shrink-0 bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700 shadow-sm gap-0.5">
                          <span className="text-base leading-none">{['👑', '🥈', '🥉'][rank - 1]}</span>
                          <span className="text-[10px] leading-none text-stone-600 dark:text-stone-400">{rank === 1 ? '1st' : rank === 2 ? '2nd' : '3rd'}</span>
                        </div>
                      ) : (
                        <div className="w-9 h-9 rounded-xl flex items-center justify-center font-black text-xs shrink-0 bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700 shadow-sm">
                          <span className="text-stone-600 dark:text-stone-400 font-bold">#{rank}</span>
                        </div>
                      )}

                      {/* Avatar */}
                      <div
                        className={`w-11 h-11 rounded-2xl bg-gradient-to-br ${member.avatarColor} text-white font-extrabold text-sm flex items-center justify-center shadow-sm shrink-0`}
                      >
                        {member.initials}
                      </div>

                      {/* Details */}
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-sm sm:text-base font-black text-stone-900 dark:text-stone-100 truncate">
                            {member.name}
                          </span>
                          <span className="text-xs font-bold text-amber-700 dark:text-amber-400">
                            ({member.regionalName})
                          </span>
                        </div>
                        <div className="flex items-center gap-2 text-xs text-stone-500 dark:text-stone-400 font-medium">
                          <span>{member.location}</span>
                          <span>•</span>
                          <span className="inline-flex items-center gap-1 text-amber-900 dark:text-amber-300 bg-amber-100/70 dark:bg-amber-900/40 px-2 py-0.2 rounded-full font-bold">
                            {member.badge} {member.badgeTitle}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Right: Streak Flame Counter & Send Cheer Button */}
                    <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-stone-200 dark:border-stone-700">
                      {/* Streak Pill */}
                      <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-orange-100 dark:bg-orange-950/50 border border-orange-200 dark:border-orange-800 text-orange-950 dark:text-orange-200 font-black text-sm">
                        <Flame className="w-4 h-4 text-orange-600 fill-orange-500 animate-gentle-pulse" />
                        <span>{member.streakDays} Days</span>
                      </div>

                      {/* Cheers Count & Interactive Cheer Button */}
                      <button
                        type="button"
                        onClick={() => setCheerTargetMember(member)}
                        className={`touch-target px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-1.5 transition-all shadow-sm ${
                          member.userCheered
                            ? 'bg-emerald-100 dark:bg-emerald-900/40 text-emerald-900 dark:text-emerald-300 border border-emerald-300'
                            : 'bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white active:scale-95'
                        }`}
                      >
                        {member.userCheered ? (
                          <>
                            <Heart className="w-3.5 h-3.5 text-emerald-600 fill-emerald-600" />
                            <span>Cheered ({member.cheersCount})</span>
                          </>
                        ) : (
                          <>
                            <Send className="w-3.5 h-3.5" />
                            <span>Send Cheer ({member.cheersCount})</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: LIVE ACTIVITY ROSTER */}
      {activeTab === 'live' && (
        <div className="relative z-10 grid grid-cols-1 sm:grid-cols-2 gap-3">
          {members.map((member) => (
            <div
              key={member.id}
              className={`flex items-center gap-3.5 p-3.5 rounded-2xl border transition-all duration-200 ${
                member.isActive
                  ? 'bg-stone-50/80 dark:bg-stone-800/60 border-stone-200 dark:border-stone-700'
                  : 'bg-stone-50/40 dark:bg-stone-800/30 border-stone-100 dark:border-stone-800 opacity-70'
              }`}
            >
              <div className="relative shrink-0">
                <div
                  className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${member.avatarColor} text-white font-extrabold text-sm flex items-center justify-center shadow-sm`}
                >
                  {member.initials}
                </div>
                {member.isActive && (
                  <span className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 bg-emerald-500 border-2 border-white dark:border-stone-900 rounded-full" />
                )}
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-stone-900 dark:text-stone-100 truncate">
                    {member.name}
                  </span>
                  <span className="text-xs text-orange-600 dark:text-orange-400 font-bold flex items-center gap-0.5">
                    <Flame className="w-3 h-3 fill-orange-500" /> {member.streakDays}d
                  </span>
                </div>
                <div className="text-[11px] text-stone-500 dark:text-stone-400 font-semibold truncate">
                  {member.regionalName} • {member.location}
                </div>
                <div className="mt-1 flex items-center gap-1.5">
                  <span className="text-sm leading-none">{member.activityIcon}</span>
                  <span
                    className={`text-xs font-semibold truncate ${
                      member.isActive
                        ? 'text-stone-700 dark:text-stone-300'
                        : 'text-stone-400 dark:text-stone-500'
                    }`}
                  >
                    {member.currentActivity}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* CHEER MODAL / POPUP OVERLAY */}
      {cheerTargetMember && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-calm-fade-in">
          <div className="bg-white dark:bg-stone-900 rounded-3xl border-2 border-amber-300 dark:border-amber-700 p-6 max-w-md w-full shadow-2xl space-y-4">
            <div className="text-center space-y-1">
              <div className="w-14 h-14 mx-auto rounded-2xl bg-amber-100 dark:bg-amber-900/50 flex items-center justify-center text-amber-700 dark:text-amber-300 mb-2">
                <Heart className="w-8 h-8 fill-amber-500 text-amber-600 animate-gentle-pulse" />
              </div>
              <h3 className="text-xl font-black text-stone-900 dark:text-stone-100">
                Send Warm Wishes to {cheerTargetMember.name}
              </h3>
              <p className="text-stone-600 dark:text-stone-400 text-xs sm:text-sm font-medium">
                Choose a warm greeting to encourage your fellow senior friend
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-2">
              {CHEER_OPTIONS.map((opt) => (
                <button
                  key={opt.type}
                  type="button"
                  onClick={() => handleSendCheer(cheerTargetMember, opt.type)}
                  className="touch-target-lg p-3 rounded-2xl border-2 border-stone-200 dark:border-stone-700 hover:border-amber-400 dark:hover:border-amber-500 bg-stone-50 dark:bg-stone-800 hover:bg-amber-50 dark:hover:bg-amber-950/30 flex flex-col items-center justify-center text-center transition-all group"
                >
                  <span className="text-2xl mb-1 group-hover:scale-110 transition-transform">
                    {opt.icon}
                  </span>
                  <span className="font-bold text-xs sm:text-sm text-stone-900 dark:text-stone-100">
                    {opt.label}
                  </span>
                  <span className="text-[11px] text-amber-800 dark:text-amber-400 font-semibold">
                    {opt.regionalLabel}
                  </span>
                </button>
              ))}
            </div>

            <div className="pt-2">
              <button
                type="button"
                onClick={() => setCheerTargetMember(null)}
                className="w-full py-2.5 rounded-xl border border-stone-200 dark:border-stone-700 text-stone-600 dark:text-stone-400 text-xs sm:text-sm font-bold hover:bg-stone-100 dark:hover:bg-stone-800"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Encouraging footer */}
      <div className="relative z-10 mt-5 pt-3 border-t border-stone-100 dark:border-stone-800 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs sm:text-sm text-stone-500 dark:text-stone-400 font-medium text-center sm:text-left">
        <div className="inline-flex items-center gap-2">
          <Award className="w-4 h-4 text-amber-600 dark:text-amber-400" />
          <span>Every daily step keeps your memory strong and bright 💛</span>
        </div>
        <span className="text-amber-900 dark:text-amber-300 font-bold bg-amber-50 dark:bg-amber-900/30 px-3 py-1 rounded-full border border-amber-200 dark:border-amber-800">
          লগ হৈ আগবাঢ়ি যাওঁ (Growing Together)
        </span>
      </div>
    </section>
  );
};
