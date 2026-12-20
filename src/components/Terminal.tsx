import { useSafeContext } from '../hooks/useSafeContext';
import { TerminalContext } from '../contexts/TerminalProvider/context';
import { useEffect, useMemo, useRef, useState } from 'react';
import CodeMirror, { EditorView } from '@uiw/react-codemirror';
import { python } from '@codemirror/lang-python';
import { catppuccinFrappe } from '@catppuccin/codemirror';
import { LoadingPage } from '../pages/LoadingPage';
import type { SubtopicData } from '../types/content';
import { ProgressContext } from '../contexts/ProgressProvider/context';
import { arrayUnion, writeBatch } from 'firebase/firestore';
import { userDataRef, userProgressRef } from '../database/refs/userRefs';
import { logError, logSuccess } from '../utils/logger';
import { db } from '../database/configs/firebase';
import { useRequireUser } from '../hooks/useRequireUser';
import { TerminalOutput } from './TerminalOutput';
import { useParams } from 'react-router-dom';
import { ContentfulContentContext } from '../contexts/ContentfulContentProvider/context';

export function Terminal({ subtopicData }: { subtopicData: SubtopicData }) {
	const { modules } = useSafeContext(ContentfulContentContext);
	const { progressState, setProgressState } = useSafeContext(ProgressContext);
	const { terminalState, setTerminalState, runCode, stopCodeExecution } =
		useSafeContext(TerminalContext);
	const [userCode, setUserCode] = useState<string>('');
	const lastRunRef = useRef<{ slug: string; code: string } | null>(null);
	const requireUser = useRequireUser();
	const params = useParams<{ moduleId: string }>();

	const currentModule = useMemo(
		() => modules?.find((module) => module.slug === params.moduleId) ?? null,
		[modules, params.moduleId],
	);

	const solved =
		terminalState.solved ||
		progressState.doneSubtopics.includes(subtopicData.slug);

	// * useEffect responsável pela conclusão do exercício resolvido
	useEffect(() => {
		if (!terminalState.solved) return;

		const lastRun = lastRunRef.current;
		// * Caso a execução seja iniciada estando em outro subtópico, iremos descartar o resultado:
		if (lastRun?.slug !== subtopicData.slug) {
			setTerminalState((prev) => ({ ...prev, solved: false }));
			return;
		}

		if (progressState.doneSubtopics.includes(subtopicData.slug)) return;

		void (async () => {
			try {
				const user = await requireUser();

				let title: string;

				const titleParts = subtopicData.title.split(' - ');
				if (titleParts[0]!.trim() === 'Desafio final') {
					title = titleParts.join(' - ');
				} else {
					title = titleParts.at(-1)!;
				}

				const batch = writeBatch(db);
				batch.update(userDataRef(user.uid), {
					[`resolutions.${currentModule!.title}`]: arrayUnion({
						slug: subtopicData.slug,
						title,
						code: lastRun.code,
					}),
				});
				batch.update(userProgressRef(user.uid), {
					doneSubtopics: arrayUnion(subtopicData.slug),
				});
				await batch.commit();

				setProgressState((prev) => ({
					...prev,
					doneSubtopics: [...prev.doneSubtopics, subtopicData.slug],
				}));
				setTerminalState((prev) => ({ ...prev, solved: false }));
				logSuccess('Exercício resolvido com sucesso!');
			} catch (error) {
				logError({
					error,
					text: 'Não foi possível seguir com a conclusão do exercício. Tente novamente.',
				});
			}
		})();

		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [terminalState.solved]);

	// * useEffect para limpeza do output ao navegar entrem módulos.
	useEffect(() => {
		setTerminalState((prev) => ({
			...prev,
			output: null,
			error: null,
			solved: false,
		}));
		setUserCode(subtopicData.starterCode || '');
	}, [subtopicData, setTerminalState]);

	return (
		<div className="flex flex-col">
			<div className="mb-5 flex items-center gap-x-2">
				<p className="text-section-base tracking-wide">Status do exercício:</p>
				<span className="text-section-lg flex items-center gap-x-1 font-bold">
					{solved ? 'Finalizado' : 'Em progresso...'}
					<img
						src={`/assets/images/icons/${solved ? 'success' : 'loading'}.png`}
						alt="Status"
						className="w-5"
					/>
				</span>
			</div>
			<div className="mb-3 flex gap-x-5">
				<button
					onClick={() => {
						lastRunRef.current = { slug: subtopicData.slug, code: userCode };
						runCode({
							userCode,
							testCode: subtopicData.testCode || null,
							expectedOutput: subtopicData.expectedOutput || null,
						});
					}}
					className="lg:hover:bg-glow-green/20 border-main-green/80 flex items-center gap-x-1 rounded-md border bg-white/10 px-4 py-2 lg:cursor-pointer lg:transition-colors lg:duration-300"
				>
					Executar
					<img
						src="/assets/images/icons/run.png"
						className="w-5"
						alt="Executar código"
					/>
				</button>
				<button
					onClick={stopCodeExecution}
					className="lg:hover:bg-main-red/20 border-main-red/50 flex items-center gap-x-1 rounded-md border bg-white/10 px-4 py-2 lg:cursor-pointer lg:transition-colors lg:duration-300"
				>
					Interromper
					<img
						src="/assets/images/icons/stop.png"
						className="w-5"
						alt="Interromper código"
					/>
				</button>
			</div>
			<div className="flex w-full flex-col gap-y-1">
				<div className="relative h-100">
					{terminalState.status === 'loading' ? (
						<LoadingPage />
					) : (
						<CodeMirror
							value={userCode}
							extensions={[python(), EditorView.lineWrapping]}
							theme={catppuccinFrappe}
							height="400px"
							className="overflow-hidden rounded-t-md text-sm [&_.cm-scroller]:scrollbar-none"
							onChange={(value) => setUserCode(value)}
						></CodeMirror>
					)}
				</div>
				<div className="bg-terminal-background h-50 rounded-b-md">
					<TerminalOutput />
				</div>
			</div>
		</div>
	);
}
