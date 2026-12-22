import { GameScreen, ProjectId } from '../store/useSimulationStore';

export interface ParsedSimRoute {
  project: ProjectId | null;
  screen: GameScreen | null;
  instructor: boolean;
  authCallback: boolean;
}

/**
 * Parses URL pathname and query parameters into simulation-v2 route targets:
 *   - /, /dashboard                       -> Simulator Dashboard (active project intro)
 *   - /northstar, /project-01             -> Project 01 Dashboard (Intro)
 *   - /northstar/office, /project-01/office -> Project 01 3D Office
 *   - /wispr, /project-02                 -> Project 02 Dashboard (Intro)
 *   - /wispr/office, /project-02/office   -> Project 02 3D Office
 *   - /instructor, /admin (or ?instructor=1 / ?admin=1) -> Instructor Control Room (ADMIN only)
 *   - /auth/callback (?next=/northstar...) -> Cross-origin token handoff fallback
 */
export function parseSimRoute(pathname: string, search: string): ParsedSimRoute {
  const cleanPath = pathname.replace(/\/+$/, '').toLowerCase() || '/';
  const params = new URLSearchParams(search);

  if (cleanPath === '/auth/callback') {
    const rawNext = params.get('next') || params.get('redirect') || '/northstar';
    const nextPath = rawNext.startsWith('/') && !rawNext.startsWith('//') ? rawNext : '/northstar';
    const [nextPathname, nextSearch = ''] = nextPath.split('?');
    const nested =
      nextPathname.toLowerCase() === '/auth/callback'
        ? { project: 'northstar' as ProjectId, screen: 'intro' as GameScreen, instructor: false }
        : parseSimRoute(nextPathname, nextSearch ? `?${nextSearch}` : '');
    return {
      project: nested.project ?? 'northstar',
      screen: nested.screen ?? 'intro',
      instructor: nested.instructor,
      authCallback: true,
    };
  }

  const queryProject = params.get('project')?.toLowerCase();
  const hasInstructorParam =
    params.get('instructor') === '1' || params.get('admin') === '1';

  if (
    cleanPath === '/instructor' ||
    cleanPath.endsWith('/instructor') ||
    cleanPath === '/admin' ||
    cleanPath.endsWith('/admin') ||
    cleanPath === '/control-room' ||
    hasInstructorParam
  ) {
    return { project: null, screen: null, instructor: true, authCallback: false };
  }

  let project: ProjectId | null = null;
  let screen: GameScreen | null = null;

  if (cleanPath.startsWith('/northstar') || cleanPath.startsWith('/project-01')) {
    project = 'northstar';
    screen = cleanPath.endsWith('/office') ? 'office' : 'intro';
  } else if (cleanPath.startsWith('/wispr') || cleanPath.startsWith('/project-02')) {
    project = 'wispr';
    screen = cleanPath.endsWith('/office') ? 'office' : 'intro';
  } else if (queryProject === 'wispr' || queryProject === 'wispr-flow' || queryProject === 'project-02') {
    project = 'wispr';
    screen = cleanPath.endsWith('/office') ? 'office' : 'intro';
  } else if (queryProject === 'northstar' || queryProject === 'project-01') {
    project = 'northstar';
    screen = cleanPath.endsWith('/office') ? 'office' : 'intro';
  } else if (cleanPath === '/' || cleanPath === '/dashboard') {
    screen = 'intro';
  }

  return { project, screen, instructor: false, authCallback: false };
}

export function buildSimPath(
  project: ProjectId,
  screen: GameScreen,
  instructor: boolean
): string {
  if (instructor) return '/instructor';
  return screen === 'office' ? `/${project}/office` : `/${project}`;
}
