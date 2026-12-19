import React, { useEffect, useState } from 'react';
import { PauseCircle } from 'lucide-react';
import { usePhase1Store } from './store/usePhase1Store';
import { TopBar } from './components/TopBar';
import { RightPanel } from './components/RightPanel';
import { Scenes1To4 } from './components/Scenes1To4';
import { Scenes5To7 } from './components/Scenes5To7';
import { LEFT_NAV_ITEMS, SidebarSecondaryViews } from './components/SidebarViews';
import { InstructorView } from './components/InstructorView';

export function App() {
  const activeNav = usePhase1Store((s) => s.activeNav);
  const currentScene = usePhase1Store((s) => s.currentScene);
  const paused = usePhase1Store((s) => s.paused);
  const setActiveNav = usePhase1Store((s) => s.setActiveNav);

  const [instructorMode, setInstructorMode] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return new URLSearchParams(window.location.search).get('instructor') === '1';
  });

  useEffect(() => {
    const onPop = () => {
      setInstructorMode(new URLSearchParams(window.location.search).get('instructor') === '1');
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const toggleInstructor = () => {
    setInstructorMode((prev) => {
      const next = !prev;
      const url = new URL(window.location.href);
      if (next) url.searchParams.set('instructor', '1');
      else url.searchParams.delete('instructor');
      window.history.replaceState({}, '', url.toString());
      return next;
    });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F7F6] text-[#17211C]">
      <TopBar onOpenInstructor={toggleInstructor} />

      {paused && !instructorMode && (
        <div className="bg-amber-500 text-slate-950 px-4 py-2 text-xs font-bold flex items-center justify-center gap-2">
          <PauseCircle className="w-4 h-4" />
          Simulation Paused by Instructor — Please wait for the facilitator to resume.
        </div>
      )}

      {instructorMode ? (
        <main className="flex-1">
          <InstructorView onClose={toggleInstructor} />
        </main>
      ) : (
        <div className="flex-1 flex flex-col lg:flex-row">
          {/* Left Navigation Rail */}
          <aside className="lg:w-60 shrink-0 bg-white border-b lg:border-b-0 lg:border-r border-slate-200 p-3">
            <p className="px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Workplace Navigation
            </p>
            <nav className="flex lg:flex-col gap-1 overflow-x-auto pb-1 lg:pb-0">
              {LEFT_NAV_ITEMS.map((item) => {
                const isActive = activeNav === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveNav(item.id)}
                    className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-[#064E3B] text-white'
                        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                    }`}
                  >
                    <span className={isActive ? 'text-[#FFD43B]' : 'text-slate-400'}>
                      {item.icon}
                    </span>
                    {item.label}
                  </button>
                );
              })}
            </nav>
          </aside>

          {/* Main Interactive Area */}
          <main className="flex-1 p-4 sm:p-6 overflow-y-auto">
            <div className="max-w-5xl mx-auto">
              {activeNav === 'current_assignment' ? (
                currentScene <= 4 ? (
                  <Scenes1To4 />
                ) : (
                  <Scenes5To7 />
                )
              ) : activeNav === 'my_workstation' ? (
                <Scenes5To7Wrapper />
              ) : (
                <SidebarSecondaryViews />
              )}
            </div>
          </main>

          {/* Right Context Panel */}
          <RightPanel />
        </div>
      )}
    </div>
  );
}

const Scenes5To7Wrapper: React.FC = () => {
  const currentScene = usePhase1Store((s) => s.currentScene);
  const goToScene = usePhase1Store((s) => s.goToScene);
  const unlockedScenes = usePhase1Store((s) => s.unlockedScenes);

  if (currentScene < 5 && !unlockedScenes.includes(5)) {
    return (
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-3">
        <h2 className="text-lg font-bold text-slate-900">Your PM Workstation</h2>
        <p className="text-xs text-slate-600">
          Your workstation opens in Scene 05 after shadowing Meera on the Complaint Delivery Floor
          (or you can jump straight there if you want to test it early).
        </p>
        <button
          type="button"
          onClick={() => goToScene(5, 'pm_workstation')}
          className="px-4 py-2 rounded-xl bg-[#064E3B] text-white text-xs font-semibold cursor-pointer"
        >
          Open Scene 05 Workstation
        </button>
      </div>
    );
  }
  return <Scenes5To7 />;
};

export default App;
