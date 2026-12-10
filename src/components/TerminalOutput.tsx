import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { TerminalContext } from '../contexts/TerminalProvider/context';
import { useSafeContext } from '../hooks/useSafeContext';

export function TerminalOutput() {
	const { terminalState, inputPrompt, submitInput } =
		useSafeContext(TerminalContext);
	const [inputValue, setInputValue] = useState('');
	const textareaRef = useRef<HTMLTextAreaElement>(null);

	useEffect(() => {
		setInputValue('');

		const input = textareaRef.current;
		if (terminalState.status !== 'input-request' || !input) return;

		input.focus();
	}, [terminalState.status]);

	const statusIcon = () => {
		if (!terminalState.output && !terminalState.error) return;

		if (terminalState.status === 'running') {
			return (
				<img
					src={`/assets/images/loading.png`}
					alt="Executando"
					className="w-5"
				/>
			);
		}

		return (
			<img
				src={`/assets/images/icons/${terminalState.error ? 'warning' : 'success'}.png`}
				alt={`${terminalState.error ? 'Falha' : 'Sucesso'}`}
				className="w-5"
			/>
		);
	};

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
				{statusIcon()}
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
