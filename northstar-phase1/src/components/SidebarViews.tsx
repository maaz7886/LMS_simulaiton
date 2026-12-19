import React, { useState } from 'react';
import {
  Building2,
  ClipboardList,
  Users,
  FileText,
  NotebookPen,
  Laptop,
  Award,
  BarChart3,
  Download,
  RotateCcw,
  Plus,
  CheckCircle2,
  MapPin,
  Lock,
} from 'lucide-react';
import { CHARACTERS, CharacterId } from '../data/characters';
import { SIMULATION_DOCUMENTS } from '../data/documents';
import { CERTIFICATIONS } from '../data/certifications';
import { PROCESS_MAP_ROWS } from '../data/assessments';
import { NavSection, usePhase1Store, computePhase1Score } from '../store/usePhase1Store';
import { downloadPhase1DeliverablePdf } from '../utils/pdfDeliverable';
import { OfficeMapPanel } from './OfficeMapPanel';

export const LEFT_NAV_ITEMS: { id: NavSection; label: string; icon: React.ReactNode }[] = [
  { id: 'my_office', label: 'My Office', icon: <Building2 className="w-4 h-4" /> },
  {
    id: 'current_assignment',
    label: 'Current Assignment',
    icon: <ClipboardList className="w-4 h-4" />,
  },
  { id: 'people', label: 'People', icon: <Users className="w-4 h-4" /> },
  { id: 'documents', label: 'Documents', icon: <FileText className="w-4 h-4" /> },
  {
    id: 'investigation_notes',
    label: 'Investigation Notes',
    icon: <NotebookPen className="w-4 h-4" />,
  },
  { id: 'my_workstation', label: 'My Workstation', icon: <Laptop className="w-4 h-4" /> },
  { id: 'deliverables', label: 'Deliverables', icon: <Award className="w-4 h-4" /> },
  {
    id: 'skills_progress',
    label: 'Skills and Progress',
    icon: <BarChart3 className="w-4 h-4" />,
  },
];

export const SidebarSecondaryViews: React.FC = () => {
  const state = usePhase1Store();
  const {
    activeNav,
    investigationNotes,
    reviewedDocs,
    unlockedScenes,
    processMap,
    processMapSubmitted,
    processMapScore,
    phase2Locked,
  } = state;

  const [newNoteText, setNewNoteText] = useState('');
  const [confirmReset, setConfirmReset] = useState(false);

  const exportProgressJson = () => {
    const payload = {
      learnerName: state.learnerName,
      currentScene: state.currentScene,
      unlockedScenes: state.unlockedScenes,
      score: computePhase1Score(state),
      mcqAnswers: state.mcqAnswers,
      decisionAnswers: state.decisionAnswers,
      processMap: state.processMap,
      investigationNotes: state.investigationNotes,
      exportedAt: new Date().toISOString(),
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `northstar_phase1_progress_${state.learnerName.replace(/\s+/g, '_')}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (activeNav === 'my_office') {
    return (
      <div className="space-y-5">
        <OfficeMapPanel />
      </div>
    );
  }

  if (activeNav === 'people') {
    return (
      <div className="space-y-4">
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
          <h2 className="text-lg font-bold text-slate-900">Sahyadri Tech — Key Contacts</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Fictional stakeholders for Northstar Bank Card Complaint Delivery (Phase 1).
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {(['ravi', 'vikram', 'meera'] as CharacterId[]).map((id) => {
            const c = CHARACTERS[id];
            const sceneNum = id === 'ravi' ? 2 : id === 'vikram' ? 3 : 4;
            const isUnlocked = unlockedScenes.includes(sceneNum as 2 | 3 | 4);
            return (
              <div
                key={c.id}
                className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <div
                      className="w-11 h-11 rounded-full flex items-center justify-center text-white font-bold text-sm shrink-0"
                      style={{ backgroundColor: c.avatarBg }}
                    >
                      {c.initials}
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-slate-900">{c.name}</h3>
                      <p className="text-xs text-[#0F766E] font-semibold">{c.role}</p>
                    </div>
                  </div>
                  <div className="text-xs text-slate-600 space-y-1">
                    <p>
                      <strong>Department:</strong> {c.department}
                    </p>
                    <p>
                      <strong>Experience:</strong> {c.experience}
                    </p>
                    <p>
                      <strong>Style:</strong> {c.personality}
                    </p>
                    <p>
                      <strong>Focus:</strong> {c.responsibility}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  disabled={!isUnlocked}
                  onClick={() => {
                    state.goToScene(
                      sceneNum as 2 | 3 | 4,
                      c.locationId as 'delivery_cabin' | 'finance_dept' | 'delivery_floor'
                    );
                    state.setActiveNav('current_assignment');
                  }}
                  className={`w-full py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 ${
                    isUnlocked
                      ? 'bg-[#064E3B] hover:bg-[#053e2f] text-white cursor-pointer'
                      : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                  }`}
                >
                  {isUnlocked ? (
                    <>
                      <MapPin className="w-3.5 h-3.5 text-[#FFD43B]" />
                      Visit {c.name.split(' ')[0]}
                    </>
                  ) : (
                    <>
                      <Lock className="w-3.5 h-3.5" />
                      Unlock in Scene 0{sceneNum}
                    </>
                  )}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  if (activeNav === 'documents') {
    return (
      <div className="space-y-4">
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Phase 1 Document Vault</h2>
            <p className="text-xs text-slate-500">
              {reviewedDocs.length}/3 documents reviewed in Ravi&apos;s cabin.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              state.goToScene(2, 'delivery_cabin');
              state.setActiveNav('current_assignment');
            }}
            className="px-4 py-2 rounded-xl bg-[#064E3B] text-white text-xs font-semibold cursor-pointer"
          >
            Open Interactive Reader (Scene 02)
          </button>
        </div>

        <div className="space-y-3">
          {SIMULATION_DOCUMENTS.map((doc) => {
            const isReviewed = reviewedDocs.includes(doc.id);
            return (
              <div
                key={doc.id}
                className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-mono font-bold text-[#0F766E]">
                    {doc.code} · {doc.category}
                  </span>
                  {isReviewed && (
                    <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-[#064E3B] text-[11px] font-semibold flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Reviewed
                    </span>
                  )}
                </div>
                <h3 className="text-sm font-bold text-slate-900">{doc.title}</h3>
                <p className="text-xs text-slate-600">{doc.summary}</p>
                <ul className="list-disc pl-4 text-xs text-slate-700 space-y-1 pt-1">
                  {doc.highlights.map((h, i) => (
                    <li key={i}>{h}</li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  if (activeNav === 'investigation_notes') {
    return (
      <div className="space-y-4">
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-3">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Investigation Notes</h2>
            <p className="text-xs text-slate-500">
              Evidence collected from documents, Vikram&apos;s calculator, and Meera&apos;s ticket
              walkthroughs.
            </p>
          </div>
          <div className="flex gap-2">
            <input
              type="text"
              value={newNoteText}
              onChange={(e) => setNewNoteText(e.target.value)}
              placeholder="Add your own observation or field note..."
              className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-800 focus:outline-none focus:border-[#0F766E]"
            />
            <button
              type="button"
              onClick={() => {
                if (!newNoteText.trim()) return;
                state.addInvestigationNote('PM Field Note', newNoteText.trim());
                setNewNoteText('');
              }}
              className="px-4 py-2 rounded-xl bg-[#064E3B] text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Note
            </button>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-2.5">
          {investigationNotes.length === 0 ? (
            <p className="text-xs text-slate-500">
              No notes saved yet. Use “Save” on document highlights or Meera&apos;s Q&amp;A responses.
            </p>
          ) : (
            investigationNotes.map((n) => (
              <div
                key={n.id}
                className="border border-slate-200 rounded-xl p-3 bg-slate-50/70 flex items-start justify-between gap-3"
              >
                <div>
                  <span className="text-[10px] font-mono font-bold uppercase text-[#0F766E]">
                    {n.source}
                  </span>
                  <p className="text-xs text-slate-800 mt-0.5">{n.text}</p>
                </div>
                <span className="text-[10px] font-mono text-slate-400 shrink-0">
                  {new Date(n.createdAt).toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </span>
              </div>
            ))
          )}
        </div>
      </div>
    );
  }

  if (activeNav === 'deliverables') {
    return (
      <div className="space-y-4">
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Deliverable — Northstar Bank Current State Process Assessment
            </h2>
            <p className="text-xs text-slate-500">
              Status: {processMapSubmitted ? `Submitted (${processMapScore}/40 pts)` : 'In Progress'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => downloadPhase1DeliverablePdf(state)}
            className="px-4 py-2 rounded-xl bg-[#FFD43B] hover:bg-amber-300 text-slate-900 font-bold text-xs flex items-center gap-2 cursor-pointer"
          >
            <Download className="w-4 h-4" />
            Download as PDF
          </button>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-3">
          <h3 className="text-sm font-bold text-slate-900">4 × 4 As-Is Process Map Snapshot</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {PROCESS_MAP_ROWS.map((r) => {
              const c = processMap[r.key];
              return (
                <div key={r.key} className="border border-slate-200 rounded-xl p-3.5 text-xs space-y-1">
                  <p className="font-bold text-[#064E3B]">{r.label}</p>
                  <p>
                    <strong>Task:</strong> {c.exactTask || '—'}
                  </p>
                  <p>
                    <strong>Info:</strong> {c.requiredInfo || '—'}
                  </p>
                  <p>
                    <strong>Owner:</strong> {c.owner || '—'}
                  </p>
                  <p>
                    <strong>Bottleneck:</strong> {c.bottlenecks || '—'}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  // skills_progress (default fallback for remaining nav)
  const score = computePhase1Score(state);
  return (
    <div className="space-y-4">
      <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Skills &amp; Phase 1 Progress</h2>
          <p className="text-xs text-slate-500">
            Current Score: <strong>{score.total} / 100</strong> ({score.band}) · Phase 2:{' '}
            {phase2Locked ? 'Locked (Awaiting Instructor)' : 'Unlocked'}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={exportProgressJson}
            className="px-3.5 py-2 rounded-xl border border-slate-200 hover:border-[#0F766E] text-xs font-semibold text-slate-700 flex items-center gap-1.5 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Export Progress JSON
          </button>
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="px-3.5 py-2 rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-800 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Progress
          </button>
        </div>
      </div>

      {confirmReset && (
        <div className="bg-rose-50 border border-rose-200 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3 text-xs text-rose-950">
          <span>
            Confirm resetting all Phase 1 progress, scores, and saved investigation notes?
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setConfirmReset(false)}
              className="px-3 py-1.5 rounded-lg bg-white border border-slate-200 font-semibold cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => {
                state.resetSimulation();
                setConfirmReset(false);
              }}
              className="px-3 py-1.5 rounded-lg bg-rose-700 text-white font-semibold cursor-pointer"
            >
              Yes, Reset Simulation
            </button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {CERTIFICATIONS.map((cert) => (
          <div key={cert.id} className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-bold text-slate-900">{cert.name}</span>
              <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-[#064E3B] text-[10px] font-bold">
                {score.total >= 60 ? 'Demonstrated' : 'Developing'}
              </span>
            </div>
            <p className="text-xs text-slate-600 mt-1">{cert.phase1Focus}</p>
          </div>
        ))}
      </div>
    </div>
  );
};
