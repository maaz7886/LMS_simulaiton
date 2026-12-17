import { NextRequest, NextResponse } from 'next/server';
import {
  StakeholderPersonaId,
  TeamBuildArtifacts,
  WorkspaceStageId,
} from '@/types/wisprWorkspace';

interface ReplyRequestBody {
  personaId: StakeholderPersonaId;
  question: string;
  stageId: WorkspaceStageId;
  teamBuild?: Partial<TeamBuildArtifacts>;
  releasedEvents?: string[];
}

function generateCaseGroundedReply(body: ReplyRequestBody): {
  reply: string;
  artifactTag?: string;
} {
  const q = (body.question || '').toLowerCase();
  const { personaId, stageId, teamBuild } = body;

  // Guardrail: if learner asks for unprovided numbers like exact ARR/CAC/churn
  if (
    q.includes('arr') ||
    q.includes('revenue') ||
    q.includes('cac') ||
    q.includes('churn') ||
    q.includes('exact budget') ||
    q.includes('conversion rate')
  ) {
    return {
      reply:
        'I don’t have that number in the case brief. How would you find out or measure a comparable baseline during the trial?',
    };
  }

  if (personaId === 'priya') {
    if (q.includes('reject') || q.includes('last account') || q.includes('twice')) {
      return {
        reply:
          'It ranked a large enterprise first because of an 18-month-old partnership announcement. I opened three tabs to check it myself, and by then I’d done the research all over again.',
        artifactTag: 'Interview Note · Stale Signal',
      };
    }
    if (
      q.includes('how many') ||
      q.includes('capacity') ||
      q.includes('queue') ||
      q.includes('review')
    ) {
      return {
        reply:
          'I can review at most three accounts before my first call. If the tool sends four or more uncertain accounts into my queue, I’ll fall behind and stop trusting it.',
        artifactTag: 'Constraint · Max 3 Review Slots',
      };
    }
    if (q.includes('trust') || q.includes('morning') || q.includes('use')) {
      return {
        reply:
          'Give me a short list, the exact reason each account deserves a call today, and the source link with its date. If I still have to open three tabs to verify, what time did we save?',
        artifactTag: 'User Need · Source + Date',
      };
    }
    if (stageId === 'review_v1' || stageId === 'build_v1') {
      return {
        reply:
          teamBuild?.v1PrototypeLink
            ? 'I looked at your V1 prototype. I can see the recommendation, but I still need to see when the evidence was collected so I don’t have to verify it manually.'
            : 'Show me a clickable V1 where I can see the recommendation, the reason, and the source date—and let me challenge or hold it.',
        artifactTag: 'V1 Feedback',
      };
    }
    return {
      reply:
        'Right now I spend ~40 minutes researching an account before a call. Anything you build needs to cut that down and give me a clear reason I can defend on the phone. (Ask Arjun if you need details on raw data fields.)',
    };
  }

  if (personaId === 'arjun') {
    if (
      q.includes('missing') ||
      q.includes('date') ||
      q.includes('stale') ||
      q.includes('rule')
    ) {
      return {
        reply:
          'Company name and source links are generally available, but some dates and buyer roles are missing. What should the workflow do when an account looks promising but the source date is missing?',
        artifactTag: 'Tech Constraint · Missing Dates',
      };
    }
    if (q.includes('data') || q.includes('field') || q.includes('rely') || q.includes('source')) {
      return {
        reply:
          'We can rely on company name, CRM notes, and source URLs. Freshness dates and exact buyer titles are inconsistent—your qualification rule needs an explicit fallback for those records.',
        artifactTag: 'Data Inventory',
      };
    }
    if (q.includes('v1') || q.includes('v2') || q.includes('n8n') || q.includes('feasible')) {
      return {
        reply:
          'For V1, a clickable UI prototype is fast. For V2, we can wire an n8n workflow with fixed rules for freshness/missing fields and AI summarization—just test a strong-fit, stale, and missing-date record.',
      };
    }
    return {
      reply:
        'From Engineering’s side, keep V1 focused on the interface Priya needs, then test edge cases in n8n for V2. If your question is about outreach permissions or sample data rules, check with the Security Lead.',
    };
  }

  if (personaId === 'security') {
    if (q.includes('data') || q.includes('sample') || q.includes('share') || q.includes('leak')) {
      return {
        reply:
          'Use only the supplied sample records for this classroom trial. Do not share raw customer data externally or send unapproved notes to external endpoints.',
        artifactTag: 'Governance · Approved Sample Data',
      };
    }
    if (q.includes('approv') || q.includes('outreach') || q.includes('audit') || q.includes('log')) {
      return {
        reply:
          'The tool can recommend an account and draft a next step, but a human must explicitly approve any external outreach. Who can approve outreach, and where do we see the approval log?',
        artifactTag: 'Control · Human Approval Gate',
      };
    }
    return {
      reply:
        'Before you build, confirm three things in your charter: approved sample data only, explicit human approval before external outreach, and an audit record of overrides.',
    };
  }

  // Founder · Sponsor
  if (q.includes('outcome') || q.includes('measure') || q.includes('success') || q.includes('worked')) {
    return {
      reply:
        `Measure how long it takes Priya to reach a recommendation she can act on (baseline ${teamBuild?.baselineMinutes ?? 40} min → target ${teamBuild?.targetMinutes ?? 10} min) AND whether she can explain why that account deserves a call.`,
      artifactTag: 'Success Measure',
    };
  }
  if (q.includes('pilot') || q.includes('justify') || q.includes('priorit') || q.includes('fix')) {
    return {
      reply:
        'If you can fix one part of sales this week, which one and why? To approve a pilot on Sunday, I need an observed trial result, one unresolved risk, and a named owner.',
      artifactTag: 'Sponsor Criterion',
    };
  }
  return {
    reply:
      'Focus on helping Priya spend less time researching and more time speaking with the right customers. Align with Priya on trust, Arjun on data feasibility, and Security on human approvals.',
  };
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as ReplyRequestBody;
    if (!body.personaId || !body.question?.trim()) {
      return NextResponse.json(
        { error: 'personaId and question are required' },
        { status: 400 }
      );
    }

    const result = generateCaseGroundedReply(body);
    return NextResponse.json(result);
  } catch {
    return NextResponse.json(
      { error: 'Invalid request payload' },
      { status: 400 }
    );
  }
}
