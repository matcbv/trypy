import { Outlet, useLocation } from 'react-router-dom';
import initialState from './initialState';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { TerminalState } from '../../types/states';
import { TerminalContext } from './context';
import type { WorkerRequest, WorkerResponse } from '../../types/workers';
import type { RunCodeParams } from '../../types/contexts';

// * Wrapper aplicando tipagem para a mensagem de requisição do worker.
const postMessageWrapper = (worker: Worker, message: WorkerRequest) =>
	worker.postMessage(message);

export function TerminalProvider() {
	const [terminalState, setTerminalState] =
		useState<TerminalState>(initialState);
	const workerRef = useRef<Worker | null>(null);
	// * Saída esperada do terminal
	const expectedOutputRef = useRef<string | null>(null);
	// * Saída do terminal
	const outputBufferRef = useRef<string>('');
	const [inputPrompt, setInputPrompt] = useState<string | null>(null);
	const { pathname } = useLocation();

	useEffect(() => {
		setTerminalState(initialState);
	}, [pathname]);

	function isExerciseSolved(): { solved: boolean; errorMessage?: string } {
		// * Comparando as saídas caso exista uma saída esperada:
		if (expectedOutputRef.current) {
			if (
				expectedOutputRef.current.trim().toLowerCase() !==
				outputBufferRef.current.trim().toLowerCase()
			) {
				return {
					solved: false,
					errorMessage:
						'A saída gerada não é a esperada. Verifique o resultado e tente novamente.',
				};
			}
		} else {
			if (outputBufferRef.current.trim().length <= 0) {
				return {
					solved: false,
					errorMessage:
						'Nenhuma saída foi gerada. Verifique se o resultado foi exibido corretamente.',
				};
			}
		}
		return { solved: true };
	}

	const createWorker = useCallback(() => {
		const worker = new Worker(
			new URL('../../workers/pyodide.worker.ts', import.meta.url),
			{ type: 'module' },
		);

		postMessageWrapper(worker, { type: 'init' });

		// * Resposta recebida pelo worker:
		worker.onmessage = (event: MessageEvent<WorkerResponse>) => {
			const { type, prompt, status, data, error } = event.data;

			switch (type) {
				case 'status': {
					if (status === 'success') {
						const { solved, errorMessage } = isExerciseSolved();

						if (solved) {
							setTerminalState((prev) => ({ ...prev, solved }));
						} else {
							setTerminalState((prev) => ({
								...prev,
								error: errorMessage!,
								solved,
							}));
						}
					}

					setTerminalState((prev) => ({ ...prev, status: status! }));
					break;
				}
				case 'stdout': {
					// * Concatenando as saídas geradas pelo Pyodide em uma só, caso separadas em mais de uma:
					outputBufferRef.current = outputBufferRef.current
						? outputBufferRef.current + '\n' + data!
						: data!;

					setTerminalState((prev) => ({
						...prev,
						output: prev.output ? prev.output + '\n' + data! : data!,
					}));
					break;
				}
				case 'input-request': {
					setInputPrompt(prompt ?? '');
					setTerminalState((prev) => ({ ...prev, status: 'input-request' }));
					break;
				}
				case 'stderr': {
					setTerminalState((prev) => ({
						...prev,
						output: prev.output ? prev.output + '\n' + error! : error!,
						solved: false,
					}));
					break;
				}
				case 'error': {
					// * Formatando o erro exibido na saída:
					const errorLines = error!.trim().split('\n');
					const errorMessage = errorLines.at(-1);

					const line = error!.match(/File "<exec>", line (\d+)/)?.[1];

					if (!errorMessage) break;

					const isAssertionError = errorMessage.includes('AssertionError');

					const formattedError = isAssertionError
						? errorMessage
						: line
							? `${errorMessage} at line ${line}`
							: errorMessage;

					setTerminalState((prev) => ({
						...prev,
						status: 'error',
						error: formattedError,
						solved: false,
					}));

					break;
				}
			}
		};

		return worker;
	}, []);

	useEffect(() => {
		const worker = createWorker();

		workerRef.current = worker;

		return () => {
			worker.terminate();
		};
	}, [createWorker]);

	// * Função responsável por rodar o código do usuário.
	function runCode({ userCode, testCode, expectedOutput }: RunCodeParams) {
		if (!workerRef.current || !userCode) return;
		setTerminalState((prev) => ({
			...prev,
			output: null,
			error: null,
			status: 'running',
		}));
		expectedOutputRef.current = expectedOutput;
		outputBufferRef.current = '';
		postMessageWrapper(workerRef.current, {
			type: 'run',
			userCode,
			testCode: testCode!,
		});
	}

	// * Função responsável por encerrar e recriar worker, parando a execução do código.
	function stopCodeExecution() {
		if (!workerRef.current) return;

		workerRef.current.terminate();

		const worker = createWorker();
		workerRef.current = worker;

		setTerminalState((prev) => ({
			...prev,
			output: null,
			error: null,
		}));
	}

	function submitInput(value: string) {
		const worker = workerRef.current;
		if (!worker) return;

		worker.postMessage({
			type: 'input-response',
			value,
		} satisfies WorkerRequest);
		setInputPrompt(null);
	}

	return (
		<TerminalContext
			value={{
				terminalState,
				inputPrompt,
				submitInput,
				setTerminalState,
				runCode,
				stopCodeExecution,
			}}
		>
			<Outlet />
		</TerminalContext>
	);
}
