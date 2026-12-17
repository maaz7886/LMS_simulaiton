'use client';

import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import {
  CertificationBadge,
  ConsequenceRating,
  GateOption,
  OptionKey,
  PortfolioProject,
  SimulationGate,
} from '@/types/situationRoom';

const BADGES: CertificationBadge[] = [
  'AI Foundation',
  'AI-Native Product Mgmt',
  'AI-Native Project Mgmt',
  'AI Agents & Orchestration',
];

const RATINGS: ConsequenceRating[] = [
  'Optimal',
  'Partial Trade-off',
  'High-Risk Trap',
];

const DEFAULT_OPTIONS: GateOption[] = [
  { key: 'A', label: '', rating: 'Partial Trade-off', whyItWorks: '', whatBreaksNext: '' },
  { key: 'B', label: '', rating: 'Optimal', whyItWorks: '', whatBreaksNext: '' },
  { key: 'C', label: '', rating: 'Partial Trade-off', whyItWorks: '', whatBreaksNext: '' },
  { key: 'D', label: '', rating: 'High-Risk Trap', whyItWorks: '', whatBreaksNext: '' },
];

interface GateEditorModalProps {
  isOpen: boolean;
  darkMode: boolean;
  projects: PortfolioProject[];
  initialGate: SimulationGate | null;
  defaultProjectSlug: string;
  nextGateNumber: number;
  onClose: () => void;
  onSave: (gate: SimulationGate) => Promise<void>;
}

export const GateEditorModal: React.FC<GateEditorModalProps> = ({
  isOpen,
  darkMode,
  projects,
  initialGate,
  defaultProjectSlug,
  nextGateNumber,
  onClose,
  onSave,
}) => {
  const [projectSlug, setProjectSlug] = useState(defaultProjectSlug);
  const [gateNumber, setGateNumber] = useState(nextGateNumber);
  const [title, setTitle] = useState('');
  const [certificationBadge, setCertificationBadge] =
    useState<CertificationBadge>('AI-Native Product Mgmt');
  const [scenario, setScenario] = useState('');
  const [optimalOption, setOptimalOption] = useState<OptionKey>('B');
  const [debriefSummary, setDebriefSummary] = useState('');
  const [options, setOptions] = useState<GateOption[]>(DEFAULT_OPTIONS);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    if (initialGate) {
      setProjectSlug(initialGate.projectSlug);
      setGateNumber(initialGate.gateNumber);
      setTitle(initialGate.title);
      setCertificationBadge(initialGate.certificationBadge);
      setScenario(initialGate.scenario);
      setOptimalOption(initialGate.optimalOption);
      setDebriefSummary(initialGate.debriefSummary);
      setOptions(initialGate.options);
    } else {
      setProjectSlug(defaultProjectSlug);
      setGateNumber(nextGateNumber);
      setTitle('');
      setCertificationBadge('AI-Native Product Mgmt');
      setScenario('');
      setOptimalOption('B');
      setDebriefSummary('');
      setOptions(DEFAULT_OPTIONS.map((o) => ({ ...o })));
    }
  }, [defaultProjectSlug, initialGate, isOpen, nextGateNumber]);

  if (!isOpen) return null;

  const updateOption = (
    key: OptionKey,
    field: keyof GateOption,
    value: string
  ) => {
    setOptions((prev) =>
      prev.map((o) => (o.key === key ? { ...o, [field]: value } : o))
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const id =
      initialGate?.id || `${projectSlug}-gate-${gateNumber}-${Date.now()}`;
    await onSave({
      id,
      projectSlug,
      gateNumber: Number(gateNumber),
      title: title.trim(),
      certificationBadge,
      scenario: scenario.trim(),
      options,
      optimalOption,
      isUnlocked: initialGate?.isUnlocked ?? false,
      isLockedForDebrief: initialGate?.isLockedForDebrief ?? false,
      timerEndsAt: initialGate?.timerEndsAt ?? null,
      debriefSummary: debriefSummary.trim(),
    });
    setSaving(false);
    onClose();
  };

  const inputClass = `w-full px-3 py-2 text-xs rounded-lg border outline-none ${
    darkMode
      ? 'bg-zinc-900 border-zinc-800 text-zinc-100 focus:border-emerald-500'
      : 'bg-paper-2 border-rule-2 text-ink focus:border-emerald-600'
  }`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm overflow-y-auto">
      <div
        className={`w-full max-w-3xl my-8 rounded-2xl border p-6 shadow-2xl max-h-[90dvh] overflow-y-auto ${
          darkMode
            ? 'bg-zinc-950 border-zinc-800 text-zinc-100'
            : 'bg-surface border-rule text-ink'
        }`}
      >
        <div className="flex items-center justify-between mb-5">
          <div>
            <h2 className="text-lg font-semibold">
              {initialGate ? 'Edit Decision Gate' : 'Add New Decision Gate'}
            </h2>
            <p className={`text-xs ${darkMode ? 'text-zinc-400' : 'text-muted'}`}>
              Configure scenario, 4 MCQ options, and downstream consequences without
              touching code.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-zinc-400 hover:bg-zinc-900"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-medium mb-1">Company</label>
              <select
                value={projectSlug}
                onChange={(e) => setProjectSlug(e.target.value)}
                className={inputClass}
              >
                {projects.map((p) => (
                  <option key={p.slug} value={p.slug}>
                    {p.name} ({p.status})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Gate #</label>
              <input
                type="number"
                min={1}
                max={20}
                required
                value={gateNumber}
                onChange={(e) => setGateNumber(Number(e.target.value))}
                className={inputClass}
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">
                Certification Badge
              </label>
              <select
                value={certificationBadge}
                onChange={(e) =>
                  setCertificationBadge(e.target.value as CertificationBadge)
                }
                className={inputClass}
              >
                {BADGES.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium mb-1">
                Gate Title
              </label>
              <input
                type="text"
                required
                placeholder="e.g., Discovery & Prioritization"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className={inputClass}
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">
                Optimal Option
              </label>
              <select
                value={optimalOption}
                onChange={(e) => setOptimalOption(e.target.value as OptionKey)}
                className={inputClass}
              >
                {(['A', 'B', 'C', 'D'] as OptionKey[]).map((k) => (
                  <option key={k} value={k}>
                    Option {k}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium mb-1">
              Crisis Scenario
            </label>
            <textarea
              rows={3}
              required
              placeholder="Describe the live decision scenario..."
              value={scenario}
              onChange={(e) => setScenario(e.target.value)}
              className={inputClass}
            />
          </div>

          <div>
            <label className="block text-xs font-medium mb-1">
              Instructor Debrief Summary
            </label>
            <textarea
              rows={2}
              required
              placeholder="Concise summary shown on the projector debrief card..."
              value={debriefSummary}
              onChange={(e) => setDebriefSummary(e.target.value)}
              className={inputClass}
            />
          </div>

          <div className="space-y-3">
            <p className="text-xs font-semibold uppercase tracking-wider text-emerald-500">
              Options &amp; Downstream Consequences
            </p>
            {options.map((opt) => (
              <div
                key={opt.key}
                className={`p-3.5 rounded-xl border space-y-2 ${
                  darkMode
                    ? 'bg-zinc-900/50 border-zinc-800'
                    : 'bg-paper-2 border-rule'
                }`}
              >
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
                  <div className="sm:col-span-3">
                    <label className="block text-[11px] font-medium mb-1">
                      Option {opt.key} Label
                    </label>
                    <input
                      type="text"
                      required
                      value={opt.label}
                      onChange={(e) =>
                        updateOption(opt.key, 'label', e.target.value)
                      }
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium mb-1">
                      Rating
                    </label>
                    <select
                      value={opt.rating}
                      onChange={(e) =>
                        updateOption(opt.key, 'rating', e.target.value)
                      }
                      className={inputClass}
                    >
                      {RATINGS.map((r) => (
                        <option key={r} value={r}>
                          {r}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[11px] font-medium mb-1">
                      Why this works
                    </label>
                    <input
                      type="text"
                      required
                      value={opt.whyItWorks}
                      onChange={(e) =>
                        updateOption(opt.key, 'whyItWorks', e.target.value)
                      }
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium mb-1">
                      What breaks next in execution
                    </label>
                    <input
                      type="text"
                      required
                      value={opt.whatBreaksNext}
                      onChange={(e) =>
                        updateOption(opt.key, 'whatBreaksNext', e.target.value)
                      }
                      className={inputClass}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg text-xs font-medium border border-zinc-700 hover:bg-zinc-900"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2 rounded-lg text-xs font-semibold bg-emerald-500 hover:bg-emerald-400 text-zinc-950 cursor-pointer"
            >
              {saving ? 'Saving...' : 'Save Gate'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
