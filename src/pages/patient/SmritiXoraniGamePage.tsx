import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { VoiceGuidanceButton } from '../../components/common/VoiceGuidanceButton';
import {
  Brain,
  Layers,
  Music,
  Sparkles,
  ArrowRight,
  Heart,
  ShieldCheck,
  ArrowLeft,
} from 'lucide-react';

export const SmritiXoraniGamePage: React.FC = () => {
  const navigate = useNavigate();

  const games = [
    {
      to: '/patient/smriti-xorani/match',
      title: 'Cultural Motif Recognition',
      regionalTitle: 'সাংস্কৃতিক বস্তু চিনাক্তকৰণ (Motif Match)',
      description: 'Find beloved North Eastern cultural symbols among gentle choices. Muga silk, tea leaves, and Majuli masks.',
      cognitiveFocus: 'Visual Semantic Recognition',
      color: 'border-amber-300 bg-gradient-to-br from-white to-amber-50/60',
      iconBg: 'bg-amber-100 text-amber-800 border-amber-300',
      icon: Brain,
      tag: 'Gentle Focus',
    },
    {
      to: '/patient/smriti-xorani/pairs',
      title: 'Paat-Xonjok: Cultural Pair Match',
      regionalTitle: 'পাত-সংযোগ (Card Pair Memory)',
      description: 'Flip traditional handwoven cards to reveal matching regional patterns. Gentle delayed visuospatial recall.',
      cognitiveFocus: 'Visuospatial Working Memory',
      color: 'border-emerald-300 bg-gradient-to-br from-white to-emerald-50/50',
      iconBg: 'bg-emerald-100 text-emerald-800 border-emerald-300',
      icon: Layers,
      tag: 'Pair Match',
    },
    {
      to: '/patient/smriti-xorani/rhythm',
      title: 'Bihu Sondo: Rhythm Recall',
      regionalTitle: 'বিহু ছন্দ (Melodic Sequence Memory)',
      description: 'Listen to traditional folk instruments (Dhol, Pepa, Jaapi) and repeat the gentle melody in sequence.',
      cognitiveFocus: 'Auditory-Visual Sequential Recall',
      color: 'border-purple-300 bg-gradient-to-br from-white to-purple-50/50',
      iconBg: 'bg-purple-100 text-purple-800 border-purple-300',
      icon: Music,
      tag: 'Folk Rhythm',
    },
  ];

  return (
    <div className="space-y-6 animate-calm-fade-in max-w-4xl mx-auto">
      {/* Top Navigation & Greeting Header */}
      <div className="bg-white rounded-3xl border border-warm-border p-6 shadow-warm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate('/patient')}
              type="button"
              className="w-11 h-11 rounded-2xl bg-stone-100 hover:bg-stone-200 flex items-center justify-center text-stone-700 transition-colors"
              title="Return Home"
            >
              <ArrowLeft className="w-6 h-6" />
            </button>
            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-amber-100 text-amber-900 text-xs font-bold mb-1">
                <Sparkles className="w-3.5 h-3.5 text-amber-700" />
                <span>সাংস্কৃতিক স্মৃতি সাধনা (Cognitive Memory Suite)</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-black text-stone-900">
                Smriti Xorani (স্মৃতি সোঁৱৰণি)
              </h1>
              <p className="text-stone-600 text-sm sm:text-base mt-0.5 font-medium">
                Zero-frustration, culturally grounded memory exercises for joy, calm, and focus.
              </p>
            </div>
          </div>

          <VoiceGuidanceButton
            promptText="Welcome to Smriti Xorani. Choose a memory game below, or tap the large golden button to start today's recommended exercise. There is no hurry."
            label="Listen to Guidance"
          />
        </div>
      </div>

      {/* ONE-TAP HERO: START TODAY'S RECOMMENDED GAME */}
      <section aria-label="Quick Start Game">
        <Link
          to="/patient/smriti-xorani/match"
          className="block group touch-target-lg bg-gradient-to-r from-amber-500 via-amber-600 to-amber-700 text-white rounded-3xl p-6 sm:p-7 shadow-warm-hover border-2 border-amber-400 transition-all hover:scale-[1.01]"
        >
          <div className="flex items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-white/20 text-white text-xs font-bold">
                <Sparkles className="w-3.5 h-3.5 text-amber-200" />
                <span>One-Tap Simplicity</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-black text-white">
                Start Today's Recommended Game (আজিৰ খেল)
              </h2>
              <p className="text-amber-100 text-sm sm:text-base font-medium">
                Tap here to begin a calm session of Cultural Motif Recognition.
              </p>
            </div>

            <div className="w-14 h-14 rounded-2xl bg-white text-amber-900 flex items-center justify-center shrink-0 group-hover:translate-x-1 transition-transform shadow-md">
              <ArrowRight className="w-7 h-7 stroke-[3]" />
            </div>
          </div>
        </Link>
      </section>

      {/* THREE DEDICATED MEMORY GAME CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {games.map((game) => {
          const Icon = game.icon;
          return (
            <Link
              key={game.to}
              to={game.to}
              className={`group touch-target-lg rounded-3xl border-2 p-6 shadow-warm hover:shadow-warm-hover transition-all flex flex-col justify-between ${game.color} hover:scale-[1.02]`}
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className={`w-14 h-14 rounded-2xl border-2 flex items-center justify-center shadow-sm ${game.iconBg}`}>
                    <Icon className="w-7 h-7" />
                  </div>
                  <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-white/80 border border-stone-200 text-stone-700">
                    {game.tag}
                  </span>
                </div>

                <div>
                  <h3 className="text-xl font-extrabold text-stone-900 leading-tight">
                    {game.title}
                  </h3>
                  <div className="text-xs font-bold text-amber-800 mt-1">
                    {game.regionalTitle}
                  </div>
                </div>

                <p className="text-stone-600 text-xs sm:text-sm leading-relaxed font-medium">
                  {game.description}
                </p>
              </div>

              <div className="mt-6 pt-4 border-t border-stone-200/70 flex items-center justify-between text-xs font-bold text-stone-900">
                <span>Play This Game</span>
                <ArrowRight className="w-4 h-4 text-amber-800 group-hover:translate-x-1 transition-transform" />
              </div>
            </Link>
          );
        })}
      </div>

      {/* Reassurance Footer */}
      <div className="bg-white rounded-2xl border border-warm-border p-5 text-stone-600 text-sm flex items-center gap-3">
        <Heart className="w-5 h-5 text-amber-600 shrink-0" />
        <span>
          All exercises are adaptive and zero-penalty. If you hesitate or make an error, the system will gently assist you without pressure.
        </span>
      </div>
    </div>
  );
};
