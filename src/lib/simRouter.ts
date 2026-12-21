import { GameScreen, ProjectId } from '../store/useSimulationStore';

export interface ParsedSimRoute {
  project: ProjectId | null;
  screen: GameScreen | null;
  instructor: boolean;
}

/**
 * Parses URL pathname and query parameters into simulation-v2 route targets:
 *   - /northstar, /project-01             -> Project 01 Intro
 *   - /northstar/office, /project-01/office -> Project 01 Office
 *   - /wispr, /project-02                 -> Project 02 Intro
 *   - /wispr/office, /project-02/office   -> Project 02 Office
 *   - /instructor (or ?instructor=1 / ?admin=1) -> Instructor Control Room
 */
export function parseSimRoute(pathname: string, search: string): ParsedSimRoute {
  const cleanPath = pathname.replace(/\/+$/, '').toLowerCase() || '/';
  const params = new URLSearchParams(search);
  const queryProject = params.get('project')?.toLowerCase();
  const hasInstructorParam =
    params.get('instructor') === '1' || params.get('admin') === '1';

  if (cleanPath === '/instructor' || cleanPath.endsWith('/instructor') || hasInstructorParam) {
    return { project: null, screen: null, instructor: true };
  }

  let project: ProjectId | null = null;
  let screen: GameScreen | null = null;

  if (cleanPath.startsWith('/northstar') || cleanPath.startsWith('/project-01')) {
    project = 'northstar';
    screen = cleanPath.endsWith('/office') ? 'office' : 'intro';
  } else if (cleanPath.startsWith('/wispr') || cleanPath.startsWith('/project-02')) {
    project = 'wispr';
    screen = cleanPath.endsWith('/office') ? 'office' : 'intro';
  } else if (queryProject === 'northstar' || queryProject === 'project-01') {
    project = 'northstar';
    screen = 'intro';
  } else if (queryProject === 'wispr' || queryProject === 'wispr-flow' || queryProject === 'project-02') {
    project = 'wispr';
    screen = 'intro';
  }

  return { project, screen, instructor: false };
}

export function buildSimPath(
  project: ProjectId,
  screen: GameScreen,
  instructor: boolean
): string {
  if (instructor) return '/instructor';
  return screen === 'office' ? `/${project}/office` : `/${project}`;
}
