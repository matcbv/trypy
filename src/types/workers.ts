import type { TerminalState } from './states';

export interface WorkerRequest {
	type: 'init' | 'run' | 'input-response';
	value?: string;
	userCode?: string;
	testCode?: string;
}

export interface WorkerResponse {
	type: 'stdout' | 'stderr' | 'input-request' | 'status' | 'error';
	prompt?: string;
	status?: TerminalState['status'];
	data?: string;
	error?: string;
}
