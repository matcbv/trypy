import type { UserData } from './user';

export interface AuthState {
	data: UserData | null;
	loading: boolean;
}

export interface ProgressState {
	inProgressModule: string;
	inProgressTopic: string;
	inProgressSubtopic: string;
	doneModules: string[];
	doneTopics: string[];
	doneSubtopics: string[];
	lastActivityAt: Date | null;
}

interface NavigationItem {
	currentTopic: string;
	currentSubtopic: string;
}

export type NavigationState = Record<string, NavigationItem>;

export interface TerminalState {
	status:
		| 'idle'
		| 'loading'
		| 'ready'
		| 'running'
		| 'success'
		| 'error'
		| 'input-request';
	solved: boolean;
	output: string | null;
	error: string | null;
}
