import {
	useEffect,
	useRef,
	useState,
	type KeyboardEvent,
	type ReactElement,
} from 'react';
import { TerminalContext } from '../contexts/TerminalProvider/context';
import { useSafeContext } from '../hooks/useSafeContext';

export function TerminalOutput() {
	const { terminalState, inputPrompt, submitInput } =
		useSafeContext(TerminalContext);
	const [inputValue, setInputValue] = useState('');
	const [statusIcon, setStatusIcon] = useState<ReactElement | null>(null);
	const textareaRef = useRef<HTMLTextAreaElement>(null);

	useEffect(() => {
		switch (terminalState.status) {
			case 'running':
			case 'input-request':
				setStatusIcon(
					<img
						src={`/assets/images/loading.png`}
						alt="Executando"
						className="w-5"
					/>,
				);
				break;
			case 'success':
				setStatusIcon(
					<img
						src="/assets/images/icons/success.png"
						alt="Sucesso"
						className="w-5"
					/>,
				);
				break;
			case 'error':
				setStatusIcon(
					<img
						src="/assets/images/icons/warning.png"
						alt="Falha"
						className="w-5"
					/>,
				);
				break;
			case 'loading':
			case 'ready':
				setStatusIcon(null);
				break;
		}

		setInputValue('');

		const input = textareaRef.current;
		if (terminalState.status !== 'input-request' || !input) return;

		input.focus();
	}, [terminalState.status]);

	const handleKeyDown = (e: KeyboardEvent) => {
		if (e.key !== 'Enter') return;
		e.preventDefault();
		submitInput(inputValue);
		setInputValue('');
	};

	return (
		<>
			<div className="border-main-purple font-jetbrains flex items-center gap-x-2 border-b px-5 py-2 text-sm">
				Saída:
				{statusIcon}
			</div>
			<div className="flex-1 px-5 py-2">
				{terminalState.status === 'input-request' ? (
					<form className="font-jetbrains flex items-start gap-x-1 text-sm">
						<label htmlFor="inputValue" className="shrink-0 lg:cursor-pointer">
							{inputPrompt}
						</label>
						<textarea
							ref={textareaRef}
							id="inputValue"
							value={inputValue}
							onKeyDown={(e) => handleKeyDown(e)}
							onChange={(e) => setInputValue(e.target.value)}
							className="field-sizing-content min-w-10 resize-none outline-none lg:cursor-pointer"
						></textarea>
					</form>
				) : (
					<code className="font-jetbrains text-sm whitespace-pre-wrap">
						{terminalState.error || terminalState.output}
					</code>
				)}
			</div>
		</>
	);
}
