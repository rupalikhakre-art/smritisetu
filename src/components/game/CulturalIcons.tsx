import React from 'react';
import { CulturalItemId } from '../../types/game';

interface CulturalIconProps {
  id: CulturalItemId;
  className?: string;
}

export const CulturalIcon: React.FC<CulturalIconProps> = ({ id, className = "w-20 h-20" }) => {
  switch (id) {
    case 'muga_silk':
      return (
        <svg viewBox="0 0 120 120" fill="none" className={className} xmlns="http://www.w3.org/2000/svg">
          <defs>
            <radialGradient id="mugaGoldGrad" cx="40%" cy="40%" r="60%">
              <stop offset="0%" stopColor="#FEF08A" />
              <stop offset="50%" stopColor="#F59E0B" />
              <stop offset="100%" stopColor="#B45309" />
            </radialGradient>
            <linearGradient id="shuttleGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#92400E" />
              <stop offset="50%" stopColor="#D97706" />
              <stop offset="100%" stopColor="#78350F" />
            </linearGradient>
            <filter id="goldDrop" x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="0" dy="4" stdDeviation="3" floodColor="#B45309" floodOpacity="0.25" />
            </filter>
          </defs>

          {/* Golden Silk Cocoon */}
          <ellipse cx="48" cy="60" rx="26" ry="38" fill="url(#mugaGoldGrad)" stroke="#B45309" strokeWidth="3.5" filter="url(#goldDrop)" />
          {/* Silk Thread Weaving Strands */}
          <path d="M30 42C42 50 54 50 66 42M28 60C40 70 56 70 68 60M32 78C44 86 56 86 68 78" stroke="#FFFBEB" strokeWidth="2.5" strokeLinecap="round" strokeOpacity="0.8" />
          <path d="M36 50C46 58 52 58 62 50M34 68C44 76 52 76 64 68" stroke="#78350F" strokeWidth="2" strokeLinecap="round" strokeOpacity="0.4" />

          {/* Shimmering Silk Filament Lines Spooling Off */}
          <path d="M60 52C75 42 85 58 98 44" stroke="#FBBF24" strokeWidth="3" strokeDasharray="3 3" strokeLinecap="round" />
          <path d="M56 68C72 60 82 74 95 62" stroke="#F59E0B" strokeWidth="2.5" strokeLinecap="round" />

          {/* Traditional Assamese Handloom Shuttle (Maku) */}
          <g transform="rotate(28 88 50)">
            <rect x="74" y="32" width="18" height="46" rx="9" fill="url(#shuttleGrad)" stroke="#451A03" strokeWidth="2.5" />
            {/* Center Bobbin opening */}
            <rect x="80" y="44" width="6" height="22" rx="3" fill="#FEF3C7" stroke="#92400E" strokeWidth="1.5" />
            <line x1="83" y1="46" x2="83" y2="64" stroke="#D97706" strokeWidth="2" />
          </g>

          {/* Sparkle glints */}
          <circle cx="38" cy="38" r="3.5" fill="#FFFFFF" />
          <circle cx="98" cy="36" r="2.5" fill="#FDE68A" />
        </svg>
      );

    case 'tea_leaves':
      return (
        <svg viewBox="0 0 120 120" fill="none" className={className} xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="teaStemGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#15803D" />
              <stop offset="100%" stopColor="#166534" />
            </linearGradient>
            <linearGradient id="teaLeafLeft" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#86EFAC" />
              <stop offset="50%" stopColor="#22C55E" />
              <stop offset="100%" stopColor="#15803D" />
            </linearGradient>
            <linearGradient id="teaLeafRight" x1="100%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#4ADE80" />
              <stop offset="50%" stopColor="#16A34A" />
              <stop offset="100%" stopColor="#14532D" />
            </linearGradient>
            <linearGradient id="teaBud" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#DCFCE7" />
              <stop offset="100%" stopColor="#4ADE80" />
            </linearGradient>
            <filter id="leafShadow" x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="0" dy="4" stdDeviation="3" floodColor="#14532D" floodOpacity="0.2" />
            </filter>
          </defs>

          {/* Main Stem */}
          <path d="M60 106V54" stroke="url(#teaStemGrad)" strokeWidth="5" strokeLinecap="round" />

          {/* Left Leaf ("Two Leaves and a Bud") */}
          <g filter="url(#leafShadow)">
            <path d="M58 72C34 66 22 46 32 28C52 32 58 54 58 72Z" fill="url(#teaLeafLeft)" stroke="#14532D" strokeWidth="3" strokeLinejoin="round" />
            {/* Primary Vein */}
            <path d="M42 48C49 56 55 62 58 72" stroke="#166534" strokeWidth="2.5" strokeLinecap="round" />
            {/* Secondary Veins */}
            <path d="M40 40C46 44 50 48 52 56M36 50C42 54 48 60 52 64" stroke="#86EFAC" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.8" />
          </g>

          {/* Right Leaf */}
          <g filter="url(#leafShadow)">
            <path d="M62 62C86 56 96 34 86 18C66 22 62 42 62 62Z" fill="url(#teaLeafRight)" stroke="#14532D" strokeWidth="3" strokeLinejoin="round" />
            <path d="M76 38C70 47 65 54 62 62" stroke="#14532D" strokeWidth="2.5" strokeLinecap="round" />
            <path d="M78 30C72 36 68 42 66 48M82 42C76 48 70 54 66 58" stroke="#BBF7D0" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.8" />
          </g>

          {/* Tender Top Bud ("Xukan Kaam") */}
          <path d="M60 54C53 38 56 16 60 10C64 16 67 38 60 54Z" fill="url(#teaBud)" stroke="#15803D" strokeWidth="2.5" filter="url(#leafShadow)" />

          {/* Dew Drops on Leaf */}
          <circle cx="44" cy="38" r="3" fill="#FFFFFF" fillOpacity="0.8" />
          <circle cx="82" cy="28" r="2.5" fill="#FFFFFF" fillOpacity="0.8" />
        </svg>
      );

    case 'majuli_mask':
      return (
        <svg viewBox="0 0 120 120" fill="none" className={className} xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="maskClayGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#FED7AA" />
              <stop offset="60%" stopColor="#FB923C" />
              <stop offset="100%" stopColor="#EA580C" />
            </linearGradient>
            <linearGradient id="crownGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#B45309" />
              <stop offset="50%" stopColor="#F59E0B" />
              <stop offset="100%" stopColor="#B45309" />
            </linearGradient>
            <filter id="maskShadow" x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="0" dy="5" stdDeviation="4" floodColor="#7C2D12" floodOpacity="0.3" />
            </filter>
          </defs>

          {/* Majuli Sattra Mask Face Shape */}
          <g filter="url(#maskShadow)">
            <path d="M30 36C30 20 48 14 60 14C72 14 90 20 90 36C90 68 78 98 60 104C42 98 30 68 30 36Z" fill="url(#maskClayGrad)" stroke="#9A3412" strokeWidth="4" strokeLinejoin="round" />
          </g>

          {/* Sattra Mukut (Royal Vaishnavite Crown) */}
          <path d="M38 18L48 28L60 14L72 28L82 18L78 28H42L38 18Z" fill="url(#crownGrad)" stroke="#78350F" strokeWidth="2.5" strokeLinejoin="round" />
          <circle cx="60" cy="14" r="3.5" fill="#EF4444" />
          <circle cx="48" cy="26" r="2.5" fill="#EF4444" />
          <circle cx="72" cy="26" r="2.5" fill="#EF4444" />

          {/* Traditional Tilak Forehead Iconography */}
          <path d="M60 22V36M56 36H64" stroke="#DC2626" strokeWidth="3" strokeLinecap="round" />
          <circle cx="60" cy="38" r="2" fill="#DC2626" />

          {/* Expressive Bhaona Stage Eyes */}
          <ellipse cx="48" cy="46" rx="7" ry="5" fill="#431407" />
          <ellipse cx="72" cy="46" rx="7" ry="5" fill="#431407" />
          <circle cx="50" cy="45" r="2" fill="#FFFFFF" />
          <circle cx="74" cy="45" r="2" fill="#FFFFFF" />
          {/* Eyebrow Arches */}
          <path d="M38 40C44 36 52 38 56 42M82 40C76 36 68 38 64 42" stroke="#431407" strokeWidth="3" strokeLinecap="round" />

          {/* Sculpted Nose */}
          <path d="M60 42V64L54 68H66L60 64" stroke="#7C2D12" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />

          {/* Serene Theatrical Smile */}
          <path d="M48 76C54 84 66 84 72 76" stroke="#991B1B" strokeWidth="4" strokeLinecap="round" />
          <path d="M46 76C44 74 42 75 42 77M74 76C76 74 78 75 78 77" stroke="#991B1B" strokeWidth="2.5" strokeLinecap="round" />

          {/* Cheek Ornaments */}
          <circle cx="40" cy="62" r="3.5" fill="#EF4444" fillOpacity="0.8" />
          <circle cx="80" cy="62" r="3.5" fill="#EF4444" fillOpacity="0.8" />
        </svg>
      );

    case 'kaziranga_rhino':
      return (
        <svg viewBox="0 0 120 120" fill="none" className={className} xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="rhinoSkinGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#BAE6FD" />
              <stop offset="50%" stopColor="#38BDF8" />
              <stop offset="100%" stopColor="#0284C7" />
            </linearGradient>
            <linearGradient id="hornGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#0369A1" />
              <stop offset="100%" stopColor="#082F49" />
            </linearGradient>
            <filter id="rhinoShadow" x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="0" dy="5" stdDeviation="4" floodColor="#0369A1" floodOpacity="0.25" />
            </filter>
          </defs>

          {/* Armored Great Indian Rhino Head & Neck */}
          <g filter="url(#rhinoShadow)">
            <path d="M26 78C20 66 22 52 36 46L50 46L66 32L82 42L92 64C98 74 92 88 78 90L42 90C30 90 26 84 26 78Z" fill="url(#rhinoSkinGrad)" stroke="#0369A1" strokeWidth="4" strokeLinejoin="round" />
          </g>

          {/* Prominent Kaziranga Single Horn (Khag) */}
          <path d="M22 58C18 36 30 26 38 30C36 40 32 50 30 58" fill="url(#hornGrad)" stroke="#082F49" strokeWidth="3" strokeLinejoin="round" />
          <path d="M28 42C32 46 34 52 35 56" stroke="#38BDF8" strokeWidth="1.5" strokeLinecap="round" />

          {/* Natural Armor Skin Fold Plates */}
          <path d="M58 52C54 66 56 80 60 88" stroke="#075985" strokeWidth="3" strokeLinecap="round" />
          <path d="M74 54C74 68 76 80 80 88" stroke="#075985" strokeWidth="3" strokeLinecap="round" />
          <path d="M42 54C40 64 42 74 44 82" stroke="#075985" strokeWidth="2" strokeLinecap="round" />

          {/* Alert Ear */}
          <path d="M82 34C88 24 96 28 92 40Z" fill="#7DD3FC" stroke="#0369A1" strokeWidth="3" strokeLinejoin="round" />

          {/* Expressive Calm Eye */}
          <circle cx="68" cy="50" r="4.5" fill="#0C4A6E" />
          <circle cx="70" cy="49" r="1.5" fill="#FFFFFF" />

          {/* Muzzle and Nostril */}
          <ellipse cx="32" cy="74" rx="3.5" ry="5" fill="#0369A1" />
        </svg>
      );

    case 'jaapi':
      return (
        <svg viewBox="0 0 120 120" fill="none" className={className} xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="jaapiConeGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#FFF1F2" />
              <stop offset="60%" stopColor="#FEE2E2" />
              <stop offset="100%" stopColor="#FECDD3" />
            </linearGradient>
            <filter id="jaapiShadow" x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="0" dy="5" stdDeviation="4" floodColor="#991B1B" floodOpacity="0.25" />
            </filter>
          </defs>

          {/* Conical Bamboo Jaapi Hat */}
          <g filter="url(#jaapiShadow)">
            <polygon points="60,16 108,86 12,86" fill="url(#jaapiConeGrad)" stroke="#DC2626" strokeWidth="4" strokeLinejoin="round" />
          </g>

          {/* Central Sacred Red Felt Star / Chakra Motif */}
          <circle cx="60" cy="60" r="18" fill="#DC2626" stroke="#991B1B" strokeWidth="2" />
          <circle cx="60" cy="60" r="9" fill="#FEF2F2" />
          <circle cx="60" cy="60" r="4" fill="#DC2626" />

          {/* Concentric Bamboo Woven Ribs (Taku) */}
          <path d="M60 16V86" stroke="#991B1B" strokeWidth="3" strokeLinecap="round" />
          <path d="M36 50L84 50" stroke="#B91C1C" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M24 70L96 70" stroke="#B91C1C" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M48 32L72 32" stroke="#B91C1C" strokeWidth="2" strokeLinecap="round" />

          {/* Outer Black & Red Woven Felt Border Fringe */}
          <path d="M12 86C36 94 84 94 108 86" stroke="#1C1917" strokeWidth="4.5" strokeLinecap="round" />
          <path d="M16 82C40 90 80 90 104 82" stroke="#DC2626" strokeWidth="2" strokeLinecap="round" />

          {/* Traditional decorative red corner diamonds */}
          <polygon points="34,68 38,62 42,68 38,74" fill="#DC2626" />
          <polygon points="78,68 82,62 86,68 82,74" fill="#DC2626" />
        </svg>
      );

    case 'gamosa':
      return (
        <svg viewBox="0 0 120 120" fill="none" className={className} xmlns="http://www.w3.org/2000/svg">
          <defs>
            <filter id="gamosaShadow" x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="0" dy="4" stdDeviation="3" floodColor="#000000" floodOpacity="0.1" />
            </filter>
          </defs>

          {/* Pure White Handwoven Cotton Cloth */}
          <rect x="18" y="24" width="84" height="72" rx="6" fill="#FFFFFF" stroke="#E5E7EB" strokeWidth="3.5" filter="url(#gamosaShadow)" />

          {/* Broad Red Woven Border (Aash) */}
          <rect x="18" y="72" width="84" height="18" fill="#EF4444" />
          <rect x="18" y="68" width="84" height="2" fill="#B91C1C" />

          {/* Intricate Red Floral Embroidery (Phulam Kalka Motifs) */}
          <g fill="#DC2626">
            {/* Flower 1 */}
            <path d="M32 54L40 42L48 54L40 66Z" />
            <circle cx="40" cy="54" r="2.5" fill="#FFFFFF" />
            {/* Flower 2 */}
            <path d="M52 54L60 42L68 54L60 66Z" />
            <circle cx="60" cy="54" r="2.5" fill="#FFFFFF" />
            {/* Flower 3 */}
            <path d="M72 54L80 42L88 54L80 66Z" />
            <circle cx="80" cy="54" r="2.5" fill="#FFFFFF" />
          </g>

          {/* Lower border geometric triangle stitching */}
          <polygon points="26,86 30,76 34,86" fill="#FFFFFF" />
          <polygon points="46,86 50,76 54,86" fill="#FFFFFF" />
          <polygon points="66,86 70,76 74,86" fill="#FFFFFF" />
          <polygon points="86,86 90,76 94,86" fill="#FFFFFF" />

          {/* Fringe Threads (Dahi) */}
          <g stroke="#DC2626" strokeWidth="2.5" strokeLinecap="round">
            <line x1="24" y1="90" x2="24" y2="102" />
            <line x1="36" y1="90" x2="36" y2="102" />
            <line x1="48" y1="90" x2="48" y2="102" />
            <line x1="60" y1="90" x2="60" y2="102" />
            <line x1="72" y1="90" x2="72" y2="102" />
            <line x1="84" y1="90" x2="84" y2="102" />
            <line x1="96" y1="90" x2="96" y2="102" />
          </g>
        </svg>
      );

    case 'pepa_horn':
      return (
        <svg viewBox="0 0 120 120" fill="none" className={className} xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="hornCurveGrad" x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#3B0764" />
              <stop offset="50%" stopColor="#7E22CE" />
              <stop offset="100%" stopColor="#A855F7" />
            </linearGradient>
            <filter id="pepaShadow" x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="0" dy="4" stdDeviation="4" floodColor="#581C87" floodOpacity="0.3" />
            </filter>
          </defs>

          {/* Curved Buffalo Horn Body */}
          <g filter="url(#pepaShadow)">
            <path d="M22 86C32 52 62 36 94 34L98 48C74 50 50 62 38 92Z" fill="url(#hornCurveGrad)" stroke="#3B0764" strokeWidth="4" strokeLinejoin="round" />
          </g>

          {/* Bamboo Reed Pipe & Mouthpiece (Thula) */}
          <rect x="16" y="80" width="14" height="20" rx="3" transform="rotate(-32 16 80)" fill="#FDE047" stroke="#A16207" strokeWidth="2.5" />
          <line x1="12" y1="94" x2="22" y2="88" stroke="#713F12" strokeWidth="2" />

          {/* Tuning Holes along the Horn */}
          <circle cx="56" cy="54" r="3.5" fill="#FAF5FF" stroke="#3B0764" strokeWidth="2" />
          <circle cx="68" cy="48" r="3.5" fill="#FAF5FF" stroke="#3B0764" strokeWidth="2" />
          <circle cx="80" cy="44" r="3.5" fill="#FAF5FF" stroke="#3B0764" strokeWidth="2" />

          {/* Flared Buffalo Horn Bell Mouth */}
          <ellipse cx="96" cy="41" rx="6" ry="11" fill="#C084FC" stroke="#581C87" strokeWidth="3" />
          <ellipse cx="97" cy="41" rx="3" ry="7" fill="#3B0764" />

          {/* Traditional decorative red yarn tassels */}
          <path d="M96 52C98 62 94 72 90 78M96 52C102 62 104 70 106 76" stroke="#EF4444" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );

    case 'dhol_drum':
      return (
        <svg viewBox="0 0 120 120" fill="none" className={className} xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="dholWoodGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#FEF08A" />
              <stop offset="50%" stopColor="#EAB308" />
              <stop offset="100%" stopColor="#854D0E" />
            </linearGradient>
            <linearGradient id="leatherFace" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#FEF9C3" />
              <stop offset="100%" stopColor="#CA8A04" />
            </linearGradient>
            <filter id="dholShadow" x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="0" dy="5" stdDeviation="4" floodColor="#713F12" floodOpacity="0.3" />
            </filter>
          </defs>

          {/* Barrel Wooden Body (Khol) */}
          <g filter="url(#dholShadow)">
            <path d="M28 40C46 32 74 32 92 40V78C74 86 46 86 28 78Z" fill="url(#dholWoodGrad)" stroke="#713F12" strokeWidth="4" strokeLinejoin="round" />
          </g>

          {/* Left Leather Drum Head (Dagga) */}
          <ellipse cx="28" cy="59" rx="10" ry="19" fill="url(#leatherFace)" stroke="#713F12" strokeWidth="3.5" />
          <ellipse cx="28" cy="59" rx="5" ry="11" fill="#A16207" fillOpacity="0.4" />

          {/* Right Leather Drum Head (Tali) */}
          <ellipse cx="92" cy="59" rx="10" ry="19" fill="url(#leatherFace)" stroke="#713F12" strokeWidth="3.5" />
          <ellipse cx="92" cy="59" rx="4.5" ry="10" fill="#A16207" fillOpacity="0.4" />

          {/* Braided Leather Tension Thongs (Kharikoti / Jaal) */}
          <g stroke="#713F12" strokeWidth="2.5" strokeLinecap="round">
            <line x1="28" y1="44" x2="92" y2="74" />
            <line x1="28" y1="74" x2="92" y2="44" />
            <line x1="28" y1="59" x2="92" y2="59" />
          </g>

          {/* Central Tightening Ring */}
          <rect x="56" y="35" width="8" height="48" rx="3" fill="#D97706" stroke="#713F12" strokeWidth="2" />

          {/* Drum Beater Stick (Kathi) */}
          <g transform="rotate(18 24 24)">
            <path d="M16 26C30 42 42 54 48 58" stroke="#451A03" strokeWidth="4" strokeLinecap="round" />
            <circle cx="16" cy="26" r="4.5" fill="#713F12" />
          </g>
        </svg>
      );

    default:
      return null;
  }
};
