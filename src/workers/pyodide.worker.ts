import { loadPyodide, type PyodideInterface } from 'pyodide';
import type { WorkerRequest, WorkerResponse } from '../types/workers';

let pyodideInstance: PyodideInterface | null = null;

const INPUT_SETUP = `
def _setup():
    import builtins
    from pyodide.ffi import run_sync
    from trypy_io import requestInput

    def input(prompt=""):
        return run_sync(requestInput(str(prompt)))

    builtins.input = input

_setup()
del _setup
`;

let resolveInput: ((value: string) => void) | null = null;

function requestInput(prompt: string): Promise<string> {
	return new Promise((resolve) => {
		resolveInput = resolve;
		self.postMessage({
			type: 'input-request',
			prompt,
		} satisfies WorkerResponse);
	});
}

// * Wrapper aplicando tipagem para a mensagem de resposta do worker.
const postMessageWrapper = (message: WorkerResponse) =>
	self.postMessage(message);

// * Função responsável por inicializar o worker.
async function initPyodide(): Promise<PyodideInterface> {
	const pyodide = await loadPyodide({
		stdout: (output: string) => {
			postMessageWrapper({ type: 'stdout', data: output });
		},

		stderr: (error: string) => {
			postMessageWrapper({ type: 'stderr', error });
		},
	});

	pyodide.registerJsModule('trypy_io', { requestInput });
	await pyodide.runPythonAsync(INPUT_SETUP);

	return pyodide;
}

// * Requisição recebida pelo worker:
self.onmessage = async (event: MessageEvent<WorkerRequest>) => {
	const { type, value, userCode, testCode } = event.data;

	if (type === 'init') {
		postMessageWrapper({ type: 'status', status: 'loading' });
		pyodideInstance = await initPyodide();
		postMessageWrapper({ type: 'status', status: 'ready' });
	}

	if (type === 'run') {
		if (!pyodideInstance) {
			postMessageWrapper({
				type: 'error',
				data: 'O terminal ainda não foi inicializado. Tente novamente em instantes.',
			});
			return;
		}

		postMessageWrapper({ type: 'status', status: 'running' });

		try {
			const fullCode = `${userCode}\n${testCode || ''}`;
			await pyodideInstance.runPythonAsync(fullCode);
			postMessageWrapper({ type: 'status', status: 'success' });
		} catch (error) {
			postMessageWrapper({ type: 'error', error: (error as Error).message });
		} finally {
			postMessageWrapper({ type: 'status', status: 'ready' });
		}
	}

	if (type === 'input-response') {
		resolveInput?.(value ?? '');
		resolveInput = null;
		return;
	}
};
