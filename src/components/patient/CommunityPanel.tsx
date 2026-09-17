import React from 'react';
import { DEMO_COMMUNITY_MEMBERS } from '../../data/seedData';
import { Users, Wifi } from 'lucide-react';

export const CommunityPanel: React.FC = () => {
  const members = DEMO_COMMUNITY_MEMBERS;
  const activeCount = members.filter(m => m.isActive).length;

  return (
    <section
      aria-label="Community Activity"
      className="bg-white dark:bg-stone-900 rounded-3xl border-2 border-warm-border dark:border-stone-800 p-6 sm:p-7 shadow-warm overflow-hidden relative"
    >
      {/* Subtle decorative background */}
      <div className="absolute top-0 right-0 -mt-12 -mr-12 w-48 h-48 bg-purple-200/15 dark:bg-purple-700/10 rounded-full blur-3xl pointer-events-none" />

      {/* Header */}
      <div className="relative z-10 flex items-center justify-between mb-5 pb-3 border-b border-stone-100 dark:border-stone-800">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-purple-800 dark:text-purple-400 uppercase tracking-wider mb-0.5">
            <span>সম্প্ৰদায়</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-stone-900 dark:text-stone-100">
            Community
          </h2>
          <p className="text-stone-500 dark:text-stone-400 text-xs sm:text-sm mt-0.5">
            Others on their care journey today
          </p>
        </div>

        {/* Active count badge */}
        <div className="flex items-center gap-2 px-3.5 py-2 rounded-2xl bg-emerald-50 dark:bg-emerald-900/30 border border-emerald-200 dark:border-emerald-800 shadow-sm">
          <div className="relative">
            <Wifi className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            <span className="absolute -top-0.5 -right-0.5 w-2 h-2 bg-emerald-500 rounded-full animate-gentle-pulse" />
          </div>
          <span className="text-xs sm:text-sm font-bold text-emerald-800 dark:text-emerald-300">
            {activeCount} Active
          </span>
        </div>
      </div>

      {/* Community Members Grid */}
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
            {/* Avatar */}
            <div className="relative shrink-0">
              <div
                className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${member.avatarColor} text-white font-extrabold text-sm flex items-center justify-center shadow-sm`}
              >
                {member.initials}
              </div>
              {/* Online indicator dot */}
              {member.isActive && (
                <span className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 bg-emerald-500 border-2 border-white dark:border-stone-900 rounded-full" />
              )}
            </div>

            {/* Info */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="text-sm font-bold text-stone-900 dark:text-stone-100 truncate">
                  {member.name}
                </span>
              </div>
              <div className="text-[11px] text-stone-500 dark:text-stone-400 font-semibold truncate">
                {member.regionalName}
              </div>
              {/* Activity */}
              <div className="mt-1 flex items-center gap-1.5">
                <span className="text-sm leading-none">{member.activityIcon}</span>
                <span className={`text-xs font-semibold truncate ${
                  member.isActive
                    ? 'text-stone-700 dark:text-stone-300'
                    : 'text-stone-400 dark:text-stone-500'
                }`}>
                  {member.currentActivity}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Encouraging footer */}
      <div className="relative z-10 mt-4 pt-3 border-t border-stone-100 dark:border-stone-800 text-center">
        <div className="inline-flex items-center gap-2 text-xs sm:text-sm text-stone-500 dark:text-stone-400 font-medium">
          <Users className="w-4 h-4 text-amber-600 dark:text-amber-400" />
          <span>You are not alone — your community walks with you 💛</span>
        </div>
      </div>
    </section>
  );
};
