'use client';

import React, { useState } from 'react';
import {
  Activity,
  CheckCircle2,
  Clock,
  Cpu,
  FileText,
  Layers,
  Lock,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { TeamBuildArtifacts } from '@/types/wisprWorkspace';

interface WisprVisualArtifactsProps {
  darkMode: boolean;
  build: TeamBuildArtifacts;
}

type VisualSubTab = 'wireframe' | 'architecture' | 'metrics' | 'transcript';

const SAMPLE_QUEUE = [
  {
    id: 'lumina',
    company: 'Lumina Health',
    signal: 'Sales manager reported reps losing time on manual post-call notes',
    source: 'Call Transcript · 2 days ago',
    status: 'Recommended',
    needsApproval: true,
  },
  {
    id: 'novascale',
    company: 'NovaScale Robotics',
    signal: 'Hiring 4 AI Ops roles + VP Sales posted about CRM hygiene',
    source: 'LinkedIn Signal · 5 days ago',
    status: 'Recommended',
    needsApproval: true,
  },
  {
    id: 'cloudscale',
    company: 'CloudScale DevOps',
    signal: 'Individual developer pricing visits (no team buyer yet)',
    source: 'Product Telemetry · 1 day ago',
    status: 'Needs Verification',
    needsApproval: true,
  },
];

export const WisprVisualArtifacts: React.FC<WisprVisualArtifactsProps> = ({
  darkMode,
  build,
}) => {
  const [subTab, setSubTab] = useState<VisualSubTab>('wireframe');
  const [toolVersion, setToolVersion] = useState<'V1' | 'V2' | 'V3'>('V1');
  const [decisions, setDecisions] = useState<Record<string, string>>({});
  const [selectedNode, setSelectedNode] = useState<string>('freshness');
  const [auditChecks, setAuditChecks] = useState<Record<string, boolean>>({
    sample: true,
    approval: true,
    logging: false,
    freshness: true,
  });

  const boxCls = `rounded-[var(--radius-control)] border p-3.5 ${
    darkMode
      ? 'bg-[#034C3C]/35 border-[#034C3C] text-[#FFFFEC]'
      : 'bg-[#FFFFEC]/75 border-[#034C3C]/20 text-[#161616]'
  }`;

  const baseline = build.baselineMinutes || 40;
  const target = build.targetMinutes || 10;
  const trialParsed = parseFloat(build.outsideTimeMinutes || '');
  const currentTime = Number.isFinite(trialParsed) ? trialParsed : target;
  const reductionPct = Math.max(
    0,
    Math.min(100, Math.round(((baseline - currentTime) / baseline) * 100))
  );

  return (
    <div
      className={`rounded-[var(--radius-card)] border p-4 space-y-4 ${
        darkMode
          ? 'bg-[#161616]/90 border-[#034C3C] text-[#FFFFEC]'
          : 'bg-white/90 border-[#034C3C]/20 text-[#161616]'
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-[11px] font-mono font-semibold uppercase tracking-wider text-[#034C3C] dark:text-[#EEDBFF] flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 text-[#FFA53B]" />
          Interactive Visual Artifacts
        </span>
        <div className="flex flex-wrap gap-1">
          {[
            { id: 'wireframe', label: 'Prototype UI', icon: Layers },
            { id: 'architecture', label: 'AI Architecture', icon: Cpu },
            { id: 'metrics', label: 'Live Metrics', icon: Activity },
            { id: 'transcript', label: 'Transcript & Audit', icon: FileText },
          ].map((item) => {
            const Icon = item.icon;
            const active = subTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSubTab(item.id as VisualSubTab)}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold cursor-pointer transition-colors ${
                  active
                    ? 'bg-[#034C3C] text-[#FFFFEC]'
                    : 'border border-[#034C3C]/25 hover:bg-[#EEDBFF]/40'
                }`}
              >
                <Icon className="w-3 h-3" />
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* 1. Interactive Prototype Wireframe (V1 -> V2 -> V3) */}
      {subTab === 'wireframe' && (
        <div className="space-y-2.5 sr-animate-enter">
          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
            <div className="inline-flex rounded-lg border border-rule p-0.5">
              {(['V1', 'V2', 'V3'] as const).map((v) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => setToolVersion(v)}
                  className={`px-2 py-0.5 rounded-md text-[11px] font-mono font-bold cursor-pointer ${
                    toolVersion === v
                      ? 'bg-[#034C3C] text-[#FFFFEC]'
                      : 'text-muted hover:text-[#161616]'
                  }`}
                >
                  {v}
                </button>
              ))}
            </div>
            <span className="px-2 py-0.5 rounded-full bg-[#EEDBFF] text-[#161616] font-mono font-semibold">
              {toolVersion === 'V1'
                ? 'V1 · Lovable Prototype'
                : toolVersion === 'V2'
                  ? 'V2 · n8n Rule Engine'
                  : 'V3 · Antigravity Final'}
            </span>
          </div>

          {toolVersion === 'V2' && (
            <div className="p-2.5 rounded-lg bg-amber-500/10 border border-amber-500/30 text-[11px]">
              <strong>V2 Rule Check:</strong> Stale (&gt;90d) filtered; missing-date accounts capped at 3 slots in Priya’s queue.
            </div>
          )}

          {toolVersion === 'V3' && (
            <div className="p-2.5 rounded-lg bg-brand-mint-light/70 border border-brand-mint/40 text-[11px]">
              <strong>V3 Human Approval Gate:</strong> Every Accept / Hold / Override logs a reason before external outreach is permitted.
            </div>
          )}

          {SAMPLE_QUEUE.map((acc) => {
            const action = decisions[acc.id];
            return (
              <div key={acc.id} className={`${boxCls} space-y-2 text-xs`}>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold">{acc.company}</span>
                  <span
                    className={`text-[10px] font-mono px-2 py-0.5 rounded-full ${
                      darkMode
                        ? 'bg-[#EEDBFF]/20 text-[#EEDBFF]'
                        : 'bg-[#EEDBFF]/70 text-[#161616]'
                    }`}
                  >
                    {acc.source}
                  </span>
                </div>
                <p className="text-muted leading-snug">{acc.signal}</p>
                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <div className="flex gap-1.5">
                    {['Accept & Approve', 'Hold', 'Override'].map((btn) => (
                      <button
                        key={btn}
                        type="button"
                        onClick={() =>
                          setDecisions((prev) => ({ ...prev, [acc.id]: btn }))
                        }
                        className={`px-2 py-1 rounded text-[11px] font-semibold border cursor-pointer ${
                          action === btn
                            ? 'bg-brand-mint text-brand-dark border-brand-mint'
                            : 'border-rule hover:border-brand-mint/50'
                        }`}
                      >
                        {btn}
                      </button>
                    ))}
                  </div>
                  {action && (
                    <span className="text-[10px] font-mono text-brand-mint-text flex items-center gap-1">
                      <Lock className="w-3 h-3" />
                      Logged: {action}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* 2. Interactive AI Architecture Diagram */}
      {subTab === 'architecture' && (
        <div className="space-y-3 sr-animate-enter text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
            {[
              {
                id: 'ingest',
                title: '1. Signals Ingest',
                desc: 'CRM notes + LinkedIn + URLs',
              },
              {
                id: 'freshness',
                title: '2. Freshness Gate',
                desc: 'Reject >90d; flag missing dates',
              },
              {
                id: 'scoring',
                title: '3. Tiered AI Score',
                desc: 'Fast model + CO-STAR reason',
              },
              {
                id: 'approval',
                title: '4. Human Approval',
                desc: 'Max 3 queue + Meera audit log',
              },
            ].map((node) => (
              <button
                key={node.id}
                type="button"
                onClick={() => setSelectedNode(node.id)}
                className={`p-3 rounded-[var(--radius-control)] border text-left cursor-pointer transition-all ${
                  selectedNode === node.id
                    ? 'border-brand-mint bg-brand-mint-light/60'
                    : 'border-rule bg-paper-2 hover:border-brand-mint/50'
                }`}
              >
                <p className="font-bold text-[11px]">{node.title}</p>
                <p className="text-[10px] text-muted mt-0.5">{node.desc}</p>
              </button>
            ))}
          </div>

          <div className={boxCls}>
            <p className="font-semibold text-brand-mint-text mb-1">
              Node Specification ({selectedNode.toUpperCase()})
            </p>
            <p className="text-muted leading-relaxed">
              {selectedNode === 'ingest' &&
                'Pulls approved classroom sample accounts with company name, CRM notes, and source URLs.'}
              {selectedNode === 'freshness' &&
                'Deterministic rule: blocks stale signals (>90 days old) and routes undated records to human review.'}
              {selectedNode === 'scoring' &&
                'Generates a 1-line call rationale with source date under 5s latency and strict token budget.'}
              {selectedNode === 'approval' &&
                'Caps Priya’s review queue at 3 accounts/morning and logs every Accept, Hold, or Override before outreach.'}
            </p>
          </div>
        </div>
      )}

      {/* 3. Live Bottleneck Metrics Dashboard */}
      {subTab === 'metrics' && (
        <div className="space-y-3 sr-animate-enter text-xs">
          <div className="grid grid-cols-3 gap-2">
            <div className={boxCls}>
              <span className="text-[10px] text-muted block">Baseline</span>
              <span className="text-lg font-mono font-bold">{baseline}m</span>
            </div>
            <div className={boxCls}>
              <span className="text-[10px] text-muted block">Target</span>
              <span className="text-lg font-mono font-bold text-brand-mint-text">
                {target}m
              </span>
            </div>
            <div className={boxCls}>
              <span className="text-[10px] text-muted block">Time Saved</span>
              <span className="text-lg font-mono font-bold text-emerald-500">
                -{reductionPct}%
              </span>
            </div>
          </div>

          <div className={`${boxCls} space-y-2`}>
            <div className="flex justify-between text-[11px]">
              <span className="font-semibold">
                Research Time per Account (Manual vs. Tool)
              </span>
              <span className="font-mono">
                <Clock className="w-3 h-3 inline mr-1" />
                {currentTime}m / {baseline}m
              </span>
            </div>
            <div className="h-2.5 rounded-full bg-paper-3 overflow-hidden">
              <div
                className="h-full bg-brand-mint transition-all duration-500"
                style={{ width: `${Math.max(12, 100 - reductionPct)}%` }}
              />
            </div>
            <p className="text-[11px] text-muted">
              Quality Check: {build.qualityCheckNote}
            </p>
          </div>
        </div>
      )}

      {/* 4. Mock Sales Call Transcript & Security Audit Checklist */}
      {subTab === 'transcript' && (
        <div className="space-y-3 sr-animate-enter text-xs">
          <div className={`${boxCls} space-y-1.5`}>
            <p className="font-semibold text-brand-mint-text">
              Mock Call Transcript · Lumina Health (2 days ago)
            </p>
            <p className="text-muted leading-relaxed italic">
              “Our reps finish 8–10 discovery calls a day and spend another 45
              minutes typing follow-up notes into the CRM. We’d love to pilot
              voice-to-text if it passes compliance.”
            </p>
          </div>

          <div className={`${boxCls} space-y-2`}>
            <p className="font-semibold flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-brand-mint-text" />
              Meera’s Security Audit Checklist
            </p>
            {[
              { id: 'sample', label: 'Approved classroom sample data only' },
              { id: 'freshness', label: 'Source URL + date visible on every card' },
              { id: 'approval', label: 'Human approval gate before external outreach' },
              { id: 'logging', label: 'Override & decision audit log verified' },
            ].map((item) => (
              <label
                key={item.id}
                className="flex items-center gap-2 cursor-pointer"
              >
                <input
                  type="checkbox"
                  checked={Boolean(auditChecks[item.id])}
                  onChange={(e) =>
                    setAuditChecks((prev) => ({
                      ...prev,
                      [item.id]: e.target.checked,
                    }))
                  }
                />
                <span className={auditChecks[item.id] ? 'font-medium' : 'text-muted'}>
                  {item.label}
                </span>
                {auditChecks[item.id] && (
                  <CheckCircle2 className="w-3 h-3 text-emerald-500 ml-auto" />
                )}
              </label>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
