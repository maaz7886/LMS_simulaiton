'use client';

import React, { useState } from 'react';
import {
  BarChart3,
  CheckCircle2,
  GitBranch,
  Radio,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { ConfettiBurst } from '@/components/situation-room/ConfettiBurst';
import { playSfx } from '@/lib/situationRoomSfx';

interface McqOption {
  key: 'A' | 'B' | 'C' | 'D';
  label: string;
  baseCount: number;
  outcomeTitle: string;
  outcomeStatus: 'Optimal' | 'Trade-off' | 'Risk';
  consequence: string;
  nextBuildImpact: string;
}

interface DemoCheckpoint {
  id: 'v1_lovable' | 'v2_n8n' | 'v3_antigravity';
  badge: string;
  stackTool: string;
  prompt: string;
  options: McqOption[];
}

const DEMO_CHECKPOINTS: DemoCheckpoint[] = [
  {
    id: 'v1_lovable',
    badge: 'V1 · Lovable Prototype',
    stackTool: 'Lovable',
    prompt:
      'Trainer Checkpoint: Before building the V1 visual prototype in Lovable, what must Priya see first on every account card?',
    options: [
      {
        key: 'A',
        label: 'Only the company name and a numeric AI fit score (e.g. 92/100)',
        baseCount: 4,
        outcomeTitle: 'Priya Rejects the Prototype',
        outcomeStatus: 'Risk',
        consequence:
          'Priya still opens 3 tabs to verify why the score is 92. Research time stays at 40 minutes.',
        nextBuildImpact:
          'Carried to V2: Add source URL + date so Priya can trust the recommendation.',
      },
      {
        key: 'B',
        label: 'Recommendation + 1-line buying reason + source URL & exact date',
        baseCount: 14,
        outcomeTitle: 'Trust Established in Lovable V1',
        outcomeStatus: 'Optimal',
        consequence:
          'Priya verifies Lumina Health in 15 seconds without opening extra tabs.',
        nextBuildImpact:
          'Carried to V2 (n8n): Automate freshness filtering & missing-date routing.',
      },
      {
        key: 'C',
        label: 'Full 10-page raw LinkedIn & CRM history dump',
        baseCount: 3,
        outcomeTitle: 'Cognitive Overload',
        outcomeStatus: 'Trade-off',
        consequence:
          'Information is accurate, but Priya skips the tool before her morning calls.',
        nextBuildImpact:
          'Carried to V2: Summarize into 1 actionable signal + expandable source.',
      },
      {
        key: 'D',
        label: 'Auto-send an email draft without showing the account card',
        baseCount: 1,
        outcomeTitle: 'Security Block by Meera',
        outcomeStatus: 'Risk',
        consequence:
          'Violates the human-approval rule before external outreach.',
        nextBuildImpact:
          'Blocked until V3 adds an explicit Human Approval Gate.',
      },
    ],
  },
  {
    id: 'v2_n8n',
    badge: 'V2 · n8n Logic Workflow',
    stackTool: 'n8n',
    prompt:
      'Trainer Checkpoint: In your V2 n8n workflow, an account looks promising but its source date is missing. What does your logic do?',
    options: [
      {
        key: 'A',
        label: 'Send every undated account straight into Priya’s review queue',
        baseCount: 7,
        outcomeTitle: 'Queue Overflow (4 of 3 Slots)',
        outcomeStatus: 'Trade-off',
        consequence:
          'Four accounts hit Priya’s queue when she only has capacity for three.',
        nextBuildImpact:
          'V3 Fix Required: Cap queue at 3 and hold the 4th item for enrichment.',
      },
      {
        key: 'B',
        label: 'Reject every undated account automatically',
        baseCount: 4,
        outcomeTitle: 'False Negative Drop',
        outcomeStatus: 'Trade-off',
        consequence:
          'A high-intent prospect disappears just because its source lacked a timestamp.',
        nextBuildImpact:
          'V3 Fix Required: Add a secondary enrichment check before discarding.',
      },
      {
        key: 'C',
        label: 'Flag "Missing Date", cap Priya’s queue at 3, and hold extras for enrichment',
        baseCount: 12,
        outcomeTitle: 'Balanced Queue & Freshness Control',
        outcomeStatus: 'Optimal',
        consequence:
          'Priya receives 3 high-confidence accounts; the 4th is held cleanly with an audit tag.',
        nextBuildImpact:
          'Ready for V3 (Antigravity): Wire 1-click Accept / Hold / Override.',
      },
      {
        key: 'D',
        label: 'Invent today’s date so the AI scorer passes it',
        baseCount: 0,
        outcomeTitle: 'Hallucinated Freshness Trap',
        outcomeStatus: 'Risk',
        consequence:
          'Stale 18-month-old leads look brand new, destroying sales trust immediately.',
        nextBuildImpact:
          'Failed Security & Accuracy Audit — must be removed before V3.',
      },
    ],
  },
  {
    id: 'v3_antigravity',
    badge: 'V3 · Antigravity Final Product',
    stackTool: 'Antigravity',
    prompt:
      'Trainer Checkpoint: In the V3 Antigravity internal tool, Priya wants to send outreach to a qualified Fortune 500 account. What happens next?',
    options: [
      {
        key: 'A',
        label: 'Agent auto-sends immediately to maximize speed',
        baseCount: 2,
        outcomeTitle: 'Compliance Violation',
        outcomeStatus: 'Risk',
        consequence:
          'Meera pauses the pilot because external outreach bypassed human approval.',
        nextBuildImpact:
          'Must enforce Human Approval Gate before pilot sign-off.',
      },
      {
        key: 'B',
        label: 'Priya clicks Approve / Edit / Hold in V3, logging her decision and reason',
        baseCount: 16,
        outcomeTitle: 'Pilot-Ready Governance & Speed',
        outcomeStatus: 'Optimal',
        consequence:
          'Research + outreach drops from 40m to 7m while preserving full auditability.',
        nextBuildImpact:
          'Founder approves limited pilot with clear success & stop conditions.',
      },
      {
        key: 'C',
        label: 'Export a CSV and ask Priya to email manually outside the tool',
        baseCount: 3,
        outcomeTitle: 'Broken Feedback Loop',
        outcomeStatus: 'Trade-off',
        consequence:
          'Manual work returns and overrides are never logged to improve the model.',
        nextBuildImpact:
          'Re-integrate approval logging inside Antigravity V3.',
      },
      {
        key: 'D',
        label: 'Require CEO sign-off on every single startup lead',
        baseCount: 2,
        outcomeTitle: 'Approval Bottleneck',
        outcomeStatus: 'Trade-off',
        consequence:
          'Pipeline stalls waiting for executive review on low-ACV accounts.',
        nextBuildImpact:
          'Scope approval to Priya for standard accounts and Founder for strategic.',
      },
    ],
  },
];

export const LearnerLiveMcqPanel: React.FC<{ darkMode: boolean }> = ({
  darkMode,
}) => {
  const [checkpointIdx, setCheckpointIdx] = useState(0);
  const [selectedKey, setSelectedKey] = useState<'A' | 'B' | 'C' | 'D' | null>(
    null
  );
  const [submittedKey, setSubmittedKey] = useState<'A' | 'B' | 'C' | 'D' | null>(
    null
  );

  const cp = DEMO_CHECKPOINTS[checkpointIdx];
  const chosenOption = cp.options.find((o) => o.key === submittedKey) || null;

  const totalVotes =
    cp.options.reduce((acc, o) => acc + o.baseCount, 0) +
    (submittedKey ? 1 : 0);

  const cardCls = darkMode
    ? 'bg-[#161616]/90 border-[#034C3C] text-[#FFFFEC]'
    : 'bg-white/90 border-[#034C3C]/20 text-[#161616]';
  const boxCls = darkMode
    ? 'bg-[#034C3C]/35 border-[#034C3C] text-[#FFFFEC]'
    : 'bg-[#FFFFEC]/75 border-[#034C3C]/20 text-[#161616]';

  return (
    <div className={`rounded-[var(--radius-card)] border p-5 space-y-4 ${cardCls}`}>
      <ConfettiBurst
        triggerKey={`${cp.id}-${submittedKey || ''}`}
        active={chosenOption?.outcomeStatus === 'Optimal'}
      />
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-mono font-semibold uppercase tracking-wider text-[#034C3C] dark:text-[#EEDBFF]">
            <Radio className="w-3.5 h-3.5 animate-pulse text-[#FF6B4A]" />
            Live Trainer Decision Point (MCQ)
          </span>
        </div>

        <div className="flex flex-wrap gap-1">
          {DEMO_CHECKPOINTS.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setCheckpointIdx(idx);
                setSelectedKey(null);
                setSubmittedKey(null);
              }}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-mono font-semibold cursor-pointer ${
                idx === checkpointIdx
                  ? 'bg-[#034C3C] text-[#FFFFEC]'
                  : 'border border-[#034C3C]/25 hover:bg-[#EEDBFF]/40'
              }`}
            >
              {item.stackTool}
            </button>
          ))}
        </div>
      </div>

      <p className="text-sm font-semibold leading-snug">{cp.prompt}</p>

      {!submittedKey ? (
        <div className="space-y-2.5">
          {cp.options.map((opt) => {
            const picked = selectedKey === opt.key;
            return (
              <button
                key={opt.key}
                type="button"
                onClick={() => setSelectedKey(opt.key)}
                className={`w-full text-left p-3 rounded-[var(--radius-control)] border text-xs flex items-start gap-2.5 cursor-pointer transition-all ${
                  picked
                    ? 'border-[#034C3C] bg-[#EEDBFF]/65 text-[#161616] font-semibold'
                    : `${boxCls} hover:border-[#034C3C]/50`
                }`}
              >
                <span
                  className={`w-6 h-6 rounded-md flex items-center justify-center font-mono font-bold shrink-0 ${
                    picked
                      ? 'bg-[#034C3C] text-[#FFFFEC]'
                      : 'bg-[#EEDBFF]/60 text-[#161616]'
                  }`}
                >
                  {opt.key}
                </span>
                <span className="pt-0.5 leading-snug">{opt.label}</span>
              </button>
            );
          })}

          <div className="flex justify-end pt-1">
            <button
              type="button"
              disabled={!selectedKey}
              onClick={() => {
                setSubmittedKey(selectedKey);
                const picked = cp.options.find((o) => o.key === selectedKey);
                playSfx(
                  picked?.outcomeStatus === 'Optimal'
                    ? 'reveal_optimal'
                    : 'lock',
                  true
                );
              }}
              className={`inline-flex items-center gap-1.5 h-9 px-4 rounded-[var(--radius-control)] bg-[#034C3C] hover:bg-[#161616] disabled:opacity-40 text-[#FFFFEC] font-semibold text-xs cursor-pointer ${
                selectedKey ? 'sr-shimmer-btn' : ''
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              Lock Decision &amp; See Outcome
            </button>
          </div>
        </div>
      ) : (
        chosenOption && (
          <div className="space-y-3 sr-animate-enter">
            {/* Dynamic Outcome */}
            <div
              className={`p-3.5 rounded-[var(--radius-control)] border text-xs space-y-1.5 ${
                chosenOption.outcomeStatus === 'Optimal'
                  ? 'border-emerald-500/40 bg-emerald-500/10'
                  : chosenOption.outcomeStatus === 'Trade-off'
                    ? 'border-amber-500/40 bg-amber-500/10'
                    : 'border-red-500/40 bg-red-500/10'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-sm flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4" />
                  Option {chosenOption.key} · {chosenOption.outcomeTitle}
                </span>
                <span className="text-[11px] font-mono font-semibold px-2 py-0.5 rounded-full border border-current">
                  {chosenOption.outcomeStatus}
                </span>
              </div>
              <p className="leading-relaxed">{chosenOption.consequence}</p>
              <p className="pt-1 font-semibold flex items-center gap-1.5">
                <GitBranch className="w-3.5 h-3.5" />
                {chosenOption.nextBuildImpact}
              </p>
            </div>

            {/* Live Choice Distribution */}
            <div className={`${boxCls} space-y-2 text-xs`}>
              <div className="flex items-center justify-between">
                <span className="font-semibold flex items-center gap-1.5">
                  <BarChart3 className="w-3.5 h-3.5 text-brand-mint-text" />
                  Live Cohort Choice Distribution ({totalVotes} responses)
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setSubmittedKey(null);
                    setSelectedKey(null);
                  }}
                  className="inline-flex items-center gap-1 text-[11px] text-brand-mint-text hover:underline cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
                  Try Another
                </button>
              </div>
              {cp.options.map((opt) => {
                const count =
                  opt.baseCount + (opt.key === submittedKey ? 1 : 0);
                const pct = Math.round((count / totalVotes) * 100);
                return (
                  <div key={opt.key} className="space-y-1">
                    <div className="flex justify-between text-[11px]">
                      <span>
                        <strong>{opt.key})</strong> {opt.label}
                      </span>
                      <span className="font-mono font-semibold">{pct}%</span>
                    </div>
                    <div className="h-2 rounded-full bg-paper-3 overflow-hidden">
                      <div
                        className={`h-full transition-all duration-500 ${
                          opt.key === submittedKey
                            ? 'bg-brand-mint'
                            : 'bg-brand-dark/40'
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )
      )}
    </div>
  );
};
