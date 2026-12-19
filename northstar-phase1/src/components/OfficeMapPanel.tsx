import React from 'react';
import { Lock, MapPin, CheckCircle2, ArrowRight } from 'lucide-react';
import { LocationId, OFFICE_LOCATIONS } from '../data/locations';
import { SceneId, usePhase1Store } from '../store/usePhase1Store';
import { CHARACTERS } from '../data/characters';

export const OfficeMapPanel: React.FC = () => {
  const s = usePhase1Store();

  const handleVisit = (locId: LocationId) => {
    if (!s.unlockedLocations.includes(locId)) return;
    const targetSceneMap: Record<LocationId, SceneId> = {
      reception: 1,
      delivery_cabin: s.unlockedScenes.includes(6) ? 6 : 2,
      client_meeting: 2,
      finance_dept: 3,
      delivery_floor: 4,
      pm_workstation: 5,
    };
    s.goToScene(targetSceneMap[locId], locId);
    if (locId === 'client_meeting') {
      s.setActiveNav('documents');
    }
  };

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="text-[10px] font-mono uppercase tracking-wider text-[#0F766E] font-bold">
            Sahyadri Tech · Pune Delivery Centre
          </span>
          <h2 className="text-base font-bold text-slate-900">Interactive Workplace Map</h2>
        </div>
        <span className="text-xs text-slate-500">
          {s.unlockedLocations.length} / {OFFICE_LOCATIONS.length} Locations Unlocked
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {OFFICE_LOCATIONS.map((loc) => {
          const unlocked = s.unlockedLocations.includes(loc.id);
          const isActive = s.activeLocation === loc.id;
          const char = loc.characterId ? CHARACTERS[loc.characterId] : null;

          return (
            <button
              key={loc.id}
              type="button"
              disabled={!unlocked}
              onClick={() => handleVisit(loc.id)}
              className={`text-left p-4 rounded-xl border transition-all flex flex-col justify-between gap-3 ${
                !unlocked
                  ? 'bg-slate-50 border-slate-200 opacity-60 cursor-not-allowed'
                  : isActive
                    ? 'bg-emerald-50/70 border-[#064E3B] ring-1 ring-[#064E3B] cursor-pointer'
                    : 'bg-white border-slate-200 hover:border-[#0F766E] hover:shadow-sm cursor-pointer'
              }`}
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-mono font-bold text-[#0F766E]">
                    LOC {loc.number}
                  </span>
                  {unlocked ? (
                    isActive ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#064E3B] text-white text-[10px] font-semibold">
                        <MapPin className="w-3 h-3" /> Here
                      </span>
                    ) : (
                      <CheckCircle2 className="w-4 h-4 text-[#0F766E]" />
                    )
                  ) : (
                    <Lock className="w-4 h-4 text-slate-400" />
                  )}
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">{loc.name}</h3>
                  <p className="text-xs text-slate-600 mt-0.5">{loc.purpose}</p>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px]">
                <span className="text-slate-500 font-medium">
                  {char ? `${char.name} · ${char.role}` : loc.sceneLabel}
                </span>
                {unlocked && <ArrowRight className="w-3.5 h-3.5 text-[#064E3B]" />}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
