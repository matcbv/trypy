import { useEffect, useState, type MouseEvent } from 'react';
import { HeroBanner } from '../components/HeroBanner';
import { Link } from 'react-router-dom';
import { SvgPath } from '../components/SvgPath';
import { ProgressBar } from '../components/ProgressBar';
import { logError } from '../utils/logger';
import CodeMirror, { EditorView } from '@uiw/react-codemirror';
import { catppuccinFrappe } from '@catppuccin/codemirror';
import { python } from '@codemirror/lang-python';
import { highlightCode } from '../lib/shiki';
import { TerminalContext } from '../contexts/TerminalProvider/context';
import { useSafeContext } from '../hooks/useSafeContext';
import { LoadingPage } from './LoadingPage';

type Content = {
	title: string;
	text: string;
};

const savedExerciseCode = `etapas = ["Aprendendo Python...", "Fazendo exercícios...", "Criando projetos..."]

for etapa in etapas:
    print(etapa)

print("E isso é só o começo.")
`;

const exampleOutput = `Aprendendo Python...
Fazendo exercícios...
Criando projetos...
E isso é só o começo.`;

const codeExamples = [
	{
		name: 'Par ou ímpar',
		description:
			'Verifica o resto da divisão por 2 para mostrar se um número é par ou ímpar.',
		code: `numero = 8

if numero % 2 == 0:
    print(f"{numero} é par.")
else:
    print(f"{numero} é ímpar.")`,
	},
	{
		name: 'Maior número',
		description: 'Compara dois números e mostra qual deles é o maior.',
		code: `numero_a = 12
numero_b = 7

if numero_a > numero_b:
    print(f"{numero_a} é maior.")
elif numero_b > numero_a:
    print(f"{numero_b} é maior.")
else:
    print("Os números são iguais.")`,
	},
	{
		name: 'Tabuada',
		description:
			'Multiplica um número pelos valores de 1 a 10 e exibe os resultados.',
		code: `numero = 6

for multiplicador in range(1, 11):
    resultado = numero * multiplicador
    print(f"{numero} × {multiplicador} = {resultado}")`,
	},
	{
		name: 'Lista de compras',
		description: 'Percorre uma lista de itens e exibe cada um deles.',
		code: `itens = ["maçã", "pão", "leite"]

for item in itens:
    print(f"- {item}")`,
	},
	{
		name: 'Conversor de temperatura',
		description: 'Converte uma temperatura de Celsius para Fahrenheit.',
		code: `celsius = 25
fahrenheit = (celsius * 9 / 5) + 32

print(f"{celsius}°C equivalem a {fahrenheit}°F.")`,
	},
];

const cardsContent = [
	{
		title: 'Conteúdo didático',
		preview: 'Vá dos primeiros passos aos conceitos avançados de Python.',
		text: 'Explicações claras e diretas, com exemplos de código para você entender cada conceito. Tudo com base na documentação oficial do Python.',
		path: '/assets/videos/educational-materials.mp4',
	},
	{
		title: 'Uma trilha de aprendizado',
		preview: 'Aprenda Python com uma trilha organizada e fácil de acompanhar.',
		text: 'Tudo separado em módulos, tópicos e subtópicos, pra você não se perder. É só seguir a trilha ou usar a busca pra achar o que precisa.',
		path: '/assets/videos/terminal-demonstration.mp4',
	},
	{
		title: 'Exercícios para praticar',
		preview: 'Coloque em prática o que você aprende ao longo da trilha.',
		text: 'Escreva e execute seu código direto no navegador, sem instalar nada. Não deu certo de primeira? Veja o resultado, ajuste e tente de novo.',
		path: '/assets/videos/terminal-demonstration.mp4',
	},
];

const progressSectionContent: Record<number, Content> = {
	1: {
		title: 'Acompanhe sua evolução',
		text: 'Veja como seu aprendizado avança conforme você conclui cada etapa da trilha.',
	},
	2: {
		title: 'Continue de onde parou',
		text: 'Seus estudos ficam salvos para que você possa retomar o aprendizado a qualquer momento.',
	},
	3: {
		title: 'Descubra o que falta aprender',
		text: 'Visualize as etapas concluídas e saiba quanto falta para finalizar o módulo.',
	},
};

const supportChannelsContent = [
	{
		title: 'YouTube',
		text: 'Alguma dúvida sobre um exercício? Entre no respectivo vídeo em nosso canal e faça sua pergunta.',
		icon: 'youtube.png',
	},
	{
		title: 'Discord',
		text: 'Fique a vontade para entrar em nosso servidor no Discord e conhecer nossa comunidade.',
		icon: 'discord.png',
	},
	{
		title: 'E-mail',
		text: 'Algum problema em sua conta ou assinatura? Entre em contato conosco via e-mail.',
		icon: 'gmail.png',
	},
];

export function Home() {
	const [studentName, setStudentName] = useState('');
	const [currentContentIndex, setCurrentContentIndex] = useState(1);
	const [isProgressSectionDone, setIsProgressSectionDone] = useState(false);
	const [doneProgressSubtopics, setDoneProgressSubtopics] = useState<number[]>(
		[],
	);
	const { terminalState, runCode, stopCodeExecution } =
		useSafeContext(TerminalContext);
	const [userCode, setUserCode] = useState<string>('');
	const [currentExample, setCurrentExample] = useState<string | null>(null);
	const [selectedCard, setSelectedCard] = useState(cardsContent[0]!.title);
	const [isVisible, setIsVisible] = useState(false);

	const percentual =
		(doneProgressSubtopics.length * 100) /
		Object.keys(progressSectionContent).length;
	const roundedPercentual = Math.round(Number(percentual.toFixed(2)));

	useEffect(() => {
		const underlineLoop = setInterval(() => {
			setIsVisible((prev) => !prev);
		}, 600);

		return () => clearInterval(underlineLoop);
	}, []);

	const handlePrevious = () => {
		setCurrentContentIndex((prev) => (prev > 1 ? prev - 1 : prev));
	};

	const handleNext = () => {
		setCurrentContentIndex((prev) => prev + 1);
		setDoneProgressSubtopics((prev) =>
			prev.includes(currentContentIndex)
				? prev
				: [...prev, currentContentIndex],
		);
	};

	const handleFinish = () => {
		if (isProgressSectionDone) return;

		const key = Object.keys(progressSectionContent).length;

		setDoneProgressSubtopics((prev) =>
			prev.includes(key) ? prev : [...prev, key],
		);
		setIsProgressSectionDone(true);
	};

	const handleFullscreen = async (video: HTMLVideoElement) => {
		try {
			if (video.requestFullscreen) {
				await video.requestFullscreen();
			} else if ('webkitEnterFullscreen' in video) {
				const safariVideo = video as HTMLVideoElement & {
					webkitEnterFullscreen: () => void;
				};
				safariVideo.webkitEnterFullscreen();
			}
		} catch (error) {
			logError({
				error,
				text: 'Não foi possível exibir o vídeo em tela cheia. Tente novamente.',
			});
		}
	};

	const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
		if (window.innerWidth < 1024) return;

		const rect = e.currentTarget.getBoundingClientRect();

		const x = e.clientX - rect.x;
		const y = e.clientY - rect.y;

		const centerX = rect.width / 2;
		const centerY = rect.height / 2;

		const rotateY = ((x - centerX) / centerX) * 10;
		const rotateX = ((centerY - y) / centerY) * 10;

		e.currentTarget.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
	};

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

	return (
		<>
			<div className="flex w-full justify-center">
				<HeroBanner />
			</div>
			<hr className="border-indigo-900" />
			<section className="relative mx-5 flex items-center justify-center py-30 lg:mx-10">
				<div className="flex flex-col gap-y-5">
					<div className="max-w-300">
						<h2 className="text-main-green text-title-4xl mb-5">
							Aprenda Python passo a passo
						</h2>
						<p className="text-section-xl">
							Aqui, aprender vai além de ler ou assistir a aulas. Você aprende
							Python na prática, com conteúdos didáticos e exercícios
							interativos, e escreve seus próprios códigos em vez de só copiar e
							colar.
						</p>
					</div>
					<div className="flex max-w-300 flex-col-reverse items-start gap-7 lg:flex-row">
						<div className="flex-2">
							<div className="mb-5 rounded-md bg-white/10 p-5 outline outline-white/30 lg:h-135">
								<div className="group bg-main-bg relative mb-5 aspect-video overflow-hidden">
									<video
										src={
											cardsContent.find(({ title }) => title === selectedCard)
												?.path
										}
										loop
										muted
										autoPlay
										playsInline
										disablePictureInPicture
										controlsList="nodownload"
										className="rounded-md object-contain"
									></video>
									<img
										src="/assets/images/icons/fullscreen.png"
										alt="Tela cheia"
										className="absolute right-2 bottom-2 transition-opacity duration-300 group-hover:opacity-100 lg:cursor-pointer lg:opacity-40"
										tabIndex={0}
										role="button"
										onClick={(e) => {
											const video = e.currentTarget
												.previousSibling as HTMLVideoElement;
											void handleFullscreen(video);
										}}
									/>
								</div>
								<p className="text-section-lg font-bold">
									{
										cardsContent.find(({ title }) => title === selectedCard)
											?.text
									}
								</p>
							</div>
							<div>
								<p className="text-section-xl mb-5">
									Pronto para começar sua jornada pela trilha de aprendizagem?
								</p>
								<Link
									to="/playground"
									type="button"
									className="lg:hover:bg-main-green/80 px-section-btn py-section-btn text-section-btn border-main-green relative inline-block cursor-pointer self-start rounded-md border bg-white/5 font-bold transition-all duration-300 lg:hover:border-black lg:hover:shadow-[0_0_15px_var(--color-main-green)]/30"
								>
									Acessar trilha
								</Link>
							</div>
						</div>
						<div className="flex flex-1 flex-col self-center lg:self-start">
							{cardsContent.map(({ title, preview }, i) => (
								<div
									key={i}
									className="relative flex max-w-100 flex-col items-center"
								>
									<div
										className={`${selectedCard !== title ? 'border-white/50' : 'border-main-green/80'} lg:hover:border-main-green flex cursor-pointer items-start gap-x-3 rounded-md border bg-black/30 p-5 transition-[border-color] duration-300`}
										onClick={() => setSelectedCard(title)}
									>
										<span
											className={`${selectedCard !== title ? 'outline-main-green bg-white/5' : 'bg-main-green text-black outline-black'} inline-flex size-9 shrink-0 items-center justify-center rounded-full outline transition-colors duration-300`}
										>
											{'0' + String(i + 1)}
										</span>
										<div>
											<p className="text-section-lg mb-2 font-bold">{title}</p>
											<p className="text-section-base">{preview}</p>
										</div>
									</div>
									{i < cardsContent.length - 1 && (
										<svg className="right-1/2 h-[50px] w-[5px]">
											<polyline
												className="fill-none stroke-white stroke-5"
												points="0,2 0,48"
												strokeDasharray="5"
											/>
										</svg>
									)}
								</div>
							))}
						</div>
					</div>
				</div>
			</section>
			<hr className="border-indigo-900" />
			<section className="relative mx-5 flex items-center justify-center py-30 lg:mx-10">
				<div className="flex w-full max-w-300 flex-col gap-y-5">
					<div>
						<h2 className="text-main-purple text-title-4xl mb-5">
							Um espaço para explorar Python
						</h2>
						<p className="text-section-xl">
							Pratique Python direto no navegador, sem precisar instalar nada.
							Escreva seus próprios códigos, execute-os no terminal integrado e
							veja os resultados na hora. Explore exemplos, teste ideias e
							aprenda programação no seu ritmo.
						</p>
					</div>
					<div className="flex flex-col gap-5 lg:flex-row">
						<div className="bg-terminal-background/50 outline-main-purple/40 flex flex-1 flex-col rounded-md p-5 outline">
							<h3 className="text-section-lg mb-5 font-bold">
								Exemplos de código:
							</h3>
							<div className="flex flex-col">
								<ul className="mb-5 flex flex-col gap-y-5">
									{codeExamples.map(({ name, description, code }, i) => (
										<div key={i}>
											<li className="mb-3 flex items-center gap-x-3">
												<input
													type="radio"
													id={name}
													name={name}
													checked={name === currentExample}
													className="checked:outline-main-purple checked:bg-main-purple/60 -mt-px size-4 shrink-0 appearance-none rounded-full bg-white/10 outline-2 outline-gray-400 transition-all duration-300 checked:shadow-[0_0_20px_#ffffff]/30 lg:cursor-pointer"
													value={name}
													onChange={() => {
														setCurrentExample(name);
														setUserCode(code);
													}}
												/>
												<label
													className="text-section-base font-bold lg:cursor-pointer"
													htmlFor={name}
												>
													{name}
												</label>
											</li>
											<p className="text-section-sm">{description}</p>
										</div>
									))}
								</ul>
								<button
									type="button"
									className="form-btn text-section-base self-start"
									onClick={() => {
										setCurrentExample(null);
										setUserCode('');
									}}
								>
									Limpar terminal
								</button>
							</div>
						</div>
						<div className="flex h-[50vh] flex-none flex-col lg:h-auto lg:flex-2">
							<div className="mb-3">
								<div className="flex gap-x-5">
									<button
										onClick={() =>
											runCode({
												userCode,
												testCode: null,
												expectedOutput: null,
											})
										}
										className="lg:hover:bg-glow-green/20 border-main-green/80 flex items-center gap-x-1 rounded-md border bg-white/10 px-4 py-2 lg:cursor-pointer lg:transition-colors lg:duration-300"
									>
										Executar
										<img
											src="/assets/images/icons/run.png"
											alt="Executar código"
											className="w-5"
										/>
									</button>
									<button
										onClick={stopCodeExecution}
										className="lg:hover:bg-main-red/20 border-main-red/50 flex items-center gap-x-1 rounded-md border bg-white/10 px-4 py-2 lg:cursor-pointer lg:transition-colors lg:duration-300"
									>
										Interromper
										<img
											src="/assets/images/icons/stop.png"
											alt="Interromper código"
											className="w-5"
										/>
									</button>
								</div>
							</div>
							<div className="relative flex flex-1 flex-col gap-y-2 lg:gap-x-2">
								<div className="relative flex-2 overflow-hidden">
									{terminalState.status === 'loading' ? (
										<LoadingPage />
									) : (
										<CodeMirror
											value={userCode}
											extensions={[python(), EditorView.lineWrapping]}
											theme={catppuccinFrappe}
											height="100%"
											className="h-full overflow-hidden rounded-t-md text-sm [&_.cm-scroller]:scrollbar-none"
											onChange={(value) => setUserCode(value)}
										></CodeMirror>
									)}
								</div>
								<div className="bg-terminal-background customScrollbar flex flex-1 flex-col overflow-auto rounded-b-md lg:h-full">
									<div className="border-main-purple font-jetbrains flex items-center gap-x-2 border-b px-5 py-2 text-sm">
										Saída:
										{statusIcon()}
									</div>
									<div className="flex-1 px-5 py-2">
										<code className="text-sm whitespace-pre-wrap">
											{terminalState.error || terminalState.output}
										</code>
									</div>
								</div>
							</div>
						</div>
					</div>
					<div>
						<p className="text-section-xl mb-5">
							O que está esperando pra escrever sua primeira linha de código?
						</p>
						<Link
							to="/playground"
							type="button"
							className="lg:hover:bg-main-purple/70 px-section-btn py-section-btn text-section-btn font-jetbrains border-main-purple relative inline-block cursor-pointer self-start rounded-md border bg-white/5 font-bold transition-all duration-300 lg:hover:border-black lg:hover:shadow-[0_0_15px_var(--color-main-purple)]/30"
						>
							<p className="relative">
								Experimente o terminal
								{isVisible && <span className="absolute">_</span>}
							</p>
						</Link>
					</div>
				</div>
			</section>
			<hr className="border-indigo-900" />
			<section className="relative mx-5 flex flex-col items-center justify-center gap-y-10 py-30 lg:mx-10">
				<div className="flex w-full max-w-300 flex-col gap-y-10">
					<div className="flex max-w-300 flex-col">
						<div className="mb-5">
							<div className="mb-5 flex items-end gap-x-2 lg:gap-x-3">
								<h2 className="text-main-green text-title-4xl">
									Acompanhe seu progresso
								</h2>
								<img
									src="/assets/images/icons/done.png"
									alt="Concluído"
									className={`${isProgressSectionDone ? 'inline' : 'hidden'} w-6 lg:w-8`}
								/>
							</div>
							<p className="text-section-xl">
								Acompanhe sua evolução ao longo da trilha de aprendizagem, veja
								o que já concluiu e saiba exatamente onde continuar. Cada etapa
								concluída aproxima você do seu objetivo.
							</p>
						</div>
						<div className="bg-dashboard-background/70 flex max-w-300 flex-col gap-10 rounded-md p-5 lg:flex-row lg:p-7">
							<div className="flex flex-1 flex-col gap-y-6 sm:gap-x-6">
								<ProgressBar progressPercentual={roundedPercentual} />
								<div className="flex flex-col gap-y-5">
									<p className="flex flex-col">
										Módulo atual:{' '}
										<span className="text-glow-green/90 font-bold">
											Acompanhe seu progresso
										</span>
									</p>
									<p className="flex flex-col">
										Tópico atual:{' '}
										<span className="text-glow-green/90 font-bold">
											Saiba como funciona
										</span>
									</p>
									<p className="flex flex-col">
										Subtópico atual:{' '}
										<span className="text-glow-green/90 font-bold">
											{progressSectionContent[currentContentIndex]!.title}
										</span>
									</p>
								</div>
							</div>
							<span className="block h-px bg-white lg:h-auto lg:w-px"></span>
							<div className="flex min-h-50 flex-1 flex-col justify-between">
								<div>
									<h3 className="text-section-xl mb-3 font-bold">
										{progressSectionContent[currentContentIndex]!.title}
									</h3>
									<p className="text-section-lg">
										{progressSectionContent[currentContentIndex]!.text}
									</p>
								</div>
								<div className="flex justify-end gap-x-6">
									<button
										type="button"
										className={`module-btn bg-main-green/10 border-main-green group ${currentContentIndex > 1 ? 'opacity-100' : 'cursor-default opacity-60 shadow-none'}`}
										onClick={handlePrevious}
									>
										<img
											src={`/assets/images/icons/left-arrow.png`}
											alt="Voltar"
											className={`lg:transition-transform lg:duration-300 ${currentContentIndex > 1 ? 'lg:group-hover:-translate-x-2' : 'lg:group-hover:translate-none'}`}
										/>
										Voltar
									</button>
									{currentContentIndex ===
									Object.keys(progressSectionContent).length ? (
										<button
											type="button"
											className="module-btn bg-main-green/10 border-main-green group"
											onClick={handleFinish}
											disabled={isProgressSectionDone}
										>
											Concluir
											<img
												src={`/assets/images/icons/done.png`}
												alt="Concluir"
												className="w-6 lg:transition-transform lg:duration-300 lg:group-hover:scale-105"
											/>
										</button>
									) : (
										<button
											type="button"
											className="module-btn bg-main-green/10 border-main-green group"
											onClick={handleNext}
										>
											Avançar
											<img
												src={`/assets/images/icons/right-arrow.png`}
												alt="Avançar"
												className="lg:transition-transform lg:duration-300 lg:group-hover:translate-x-2"
											/>
										</button>
									)}
								</div>
							</div>
						</div>
					</div>
					<div className="flex w-full max-w-300 flex-col rounded-md lg:flex-row">
						<div className="mb-5 lg:hidden">
							<h2 className="text-title-2xl text-main-purple mb-3">
								Suas resoluções ficam salvas
							</h2>
							<p className="text-section-lg">
								Reveja suas resoluções, relembre o que aprendeu e compare
								diferentes formas de resolver cada exercício.
							</p>
						</div>
						<div className="min-w-0 flex-1 rounded-md">
							<div className="mb-5">
								<h3 className="text-section-lg mb-2 font-bold">
									Exercício proposto - Sua jornada em Python
								</h3>
								<p className="text-section-base">
									Aprenda Python como você nunca viu antes.
								</p>
							</div>
							<div className="flex flex-col gap-y-1">
								<CodeMirror
									value={savedExerciseCode}
									extensions={[python(), EditorView.lineWrapping]}
									theme={catppuccinFrappe}
									editable={false}
									height="200px"
									className="w-full overflow-hidden rounded-t-md text-sm [&_.cm-scroller]:scrollbar-none"
								/>
								<div className="bg-terminal-background customScrollbar flex h-fit flex-col overflow-auto rounded-b-md">
									<div className="border-main-purple font-jetbrains flex items-center gap-x-2 border-b px-5 py-2 text-sm">
										Saída:
										<img
											src="/assets/images/icons/success.png"
											alt="Status"
											className="w-5"
										/>
									</div>
									<div className="flex-1 px-5 py-2">
										<code className="text-sm whitespace-pre-wrap">
											{exampleOutput}
										</code>
									</div>
								</div>
							</div>
						</div>
						<img
							src="/assets/images/icons/right-arrow.png"
							alt="Resultado"
							className="animate-translate-x m-5 rotate-90 self-center lg:rotate-none"
						/>
						<div className="min-w-0 flex-1 rounded-md">
							<div className="s mb-5 hidden lg:block">
								<h2 className="text-title-2xl text-main-purple mb-3">
									Suas resoluções ficam salvas
								</h2>
								<p className="text-section-lg">
									Reveja suas resoluções, relembre o que aprendeu e compare
									diferentes formas de resolver cada exercício.
								</p>
							</div>
							<div className="bg-terminal-background overflow-hidden rounded-md shadow-[0_0_20px_var(--color-main-purple)]/40">
								<div className="border-b-main-purple flex items-center justify-between gap-x-3 border-b p-[10px]">
									<h1 className="font-jetbrains text-xs">
										Exercício proposto - Sua jornada em Python
									</h1>
									<span className="flex shrink-0 gap-x-2">
										<img
											src="/assets/images/icons/redirect.png"
											alt="Visitar exercício"
											draggable={false}
										/>
										<img
											src="/assets/images/icons/show.png"
											alt="Ver código"
											draggable={false}
										/>
										<img
											src="/assets/images/icons/copy.png"
											alt="Copiar"
											draggable={false}
										/>
									</span>
								</div>
								<div className="customScrollbar h-50 overflow-y-auto duration-300">
									<div
										className="customScrollbar h-full overflow-x-auto"
										dangerouslySetInnerHTML={{
											__html: highlightCode(savedExerciseCode),
										}}
									></div>
								</div>
							</div>
						</div>
					</div>
					<div className="max-w-300 self-start">
						<p className="text-section-xl mb-5">
							Não perca nada! Comece já a registrar seu aprendizado.
						</p>
						<Link
							to="/session"
							type="button"
							className="px-section-btn py-section-btn text-section-btn relative inline-block cursor-pointer rounded-md border border-white bg-white/5 font-bold transition-all duration-300 lg:hover:bg-white/20 lg:hover:shadow-[0_0_15px_white]/20"
						>
							Crie sua conta
						</Link>
					</div>
				</div>
			</section>
			<hr className="border-indigo-900" />
			<section className="relative mx-5 flex items-center justify-center py-30 lg:mx-10">
				<div className="flex flex-col items-center gap-x-5 gap-y-10 p-5 lg:flex-row-reverse lg:p-10">
					<div className="flex max-w-150 flex-col items-start gap-y-5">
						<div>
							<h2 className="text-main-cyan text-title-4xl mb-5">
								Suporte ao aluno
							</h2>
							<p className="text-section-xl">
								Travou em um exercício ou teve algum problema com sua conta?
								Consulte nossas{' '}
								<Link
									to="/help"
									className="decoration-main-cyan underline underline-offset-4"
								>
									perguntas frequentes
								</Link>{' '}
								ou escolha o canal que preferir e receba ajuda durante sua
								jornada de aprendizado.
							</p>
						</div>
						<div className="flex flex-col gap-y-5 rounded-md bg-black/30 p-5 backdrop-blur-xl">
							{supportChannelsContent.map(({ title, text, icon }, i) => (
								<div key={i}>
									<div className="mb-2 flex items-center gap-x-2">
										<img
											src={`/assets/images/icons/${icon}`}
											alt={title}
											className="w-8"
										/>
										<h2 className="text-section-lg font-bold">{title}</h2>
									</div>
									<p className="text-section-base">{text}</p>
								</div>
							))}
						</div>
						<Link
							to="/support"
							className="lg:hover:bg-main-cyan/60 px-section-btn py-section-btn text-section-btn border-main-cyan rounded-md border bg-white/5 font-bold transition-all duration-300 lg:bg-transparent lg:hover:border-black lg:hover:shadow-[0_0_15px_var(--color-main-cyan)]/30"
						>
							Ver canais de suporte
						</Link>
					</div>
					<SvgPath />
				</div>
			</section>
			<hr className="border-indigo-900" />
			<section className="relative mx-5 flex items-center justify-center py-30 lg:mx-10">
				<div className="flex flex-col items-center gap-10 lg:flex-row-reverse lg:items-start">
					<div className="flex max-w-150 min-w-0 flex-1 flex-col gap-y-5 lg:gap-y-10">
						<div>
							<h2 className="text-main-green text-title-4xl mb-5">
								Certificado gratuito e personalizado
							</h2>
							<p className="text-section-xl">
								Ao concluir a trilha de aprendizagem, você recebe um certificado
								digital emitido em seu nome, contendo a carga horária total, os
								módulos concluídos e os principais conteúdos estudados durante o
								curso. Uma forma simples e importante de registrar e
								compartilhar sua evolução.
							</p>
						</div>
						<input
							value={studentName}
							onChange={(e) => setStudentName(e.target.value)}
							placeholder="Digite seu nome..."
							className="border-main-green text-section-xl placeholder:text-section-xl py-section-btn w-full max-w-2/3 rounded-md border bg-white/5 px-5 transition-shadow duration-300 focus:shadow-[0_0_20px_var(--color-glow-green)]/20 focus:outline-none"
						/>
					</div>
					<div
						className="w-section-img relative rounded-md shadow-[0_0_30px_black]/50 transition-shadow duration-500"
						onMouseMove={handleMouseMove}
						onMouseLeave={(e) => (e.currentTarget.style.transform = '')}
					>
						<span className="text-student-name absolute top-[40%] left-[10%] max-w-[calc(var(--width-section-img)-20%)] truncate select-none">
							{studentName || 'Aluno'}
						</span>
						<img
							src="/assets/images/trypy-certificate.png"
							alt="Certificado TryPy"
							className="rounded-md"
							draggable="false"
						/>
					</div>
				</div>
			</section>
			<section className="animate-appear appear-animation relative flex items-center justify-center px-5 py-10 backdrop-blur-sm lg:py-20">
				<div
					aria-hidden="true"
					className="pointer-events-none absolute inset-0 bg-[radial-gradient(rgb(133_88_214/0.35)_1px,transparent_1px)] mask-[radial-gradient(ellipse_at_center,black_30%,transparent_75%)] bg-size-[24px_24px]"
				/>
				<div className="flex flex-col items-center gap-y-5 lg:items-start lg:gap-y-10">
					<div className="flex flex-col items-center gap-y-5 text-shadow-[0_0_20px_var(--color-main-purple)]/50 lg:items-start">
						<h1 className="text-title-4xl">Pronto para começar?</h1>
						<p className="text-section-lg text-center lg:text-start">
							Sua jornada rumo ao domínio do Python começa aqui.
						</p>
					</div>
					<div className="flex flex-col gap-y-2">
						<Link
							to="/learning-path"
							className="lg:hover:bg-main-purple/60 px-section-btn py-section-btn text-section-btn border-main-purple cursor-pointer self-start rounded-md border bg-white/5 font-bold transition-all duration-300 lg:hover:border-black lg:hover:shadow-[0_0_15px_var(--color-main-purple)]/30"
						>
							Começar a aprender
						</Link>
						<p className="text-sm text-gray-400">
							Gratuito · Sem instalar nada
						</p>
					</div>
				</div>
			</section>
		</>
	);
}
