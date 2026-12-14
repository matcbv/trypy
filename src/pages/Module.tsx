import { useNavigate, useParams } from 'react-router-dom';
import { ModuleSideBar } from '../components/ModuleSideBar';
import { useEffect, useMemo, useRef, useState } from 'react';
import { contentfulFormatter } from '../content/formatters/contentfulFormatter';
import { ModuleButtons } from '../components/ModuleButtons';
import { NavigationContext } from '../contexts/NavigationProvider/context';
import { useSafeContext } from '../hooks/useSafeContext';
import { Terminal } from '../components/Terminal';
import { LoadingPage } from './LoadingPage';
import { themeStyles } from '../constants/themeStyle';
import { ContentfulContentContext } from '../contexts/ContentfulContentProvider/context';
import { ErrorPage } from './ErrorPage';
import { CodeBlock } from '../components/CodeBlock';

export function Module() {
	const { modules, isLoading, errorData, refreshModules } = useSafeContext(
		ContentfulContentContext,
	);
	const { navigationState } = useSafeContext(NavigationContext);
	const [scrollY, setScrollY] = useState(0);
	const [topButtonOffset, setTopButtonOffset] = useState(0);
	const [sidebarButtonOffset, setSidebarButtonOffset] = useState(0);
	const [showSolutionCode, setShowSolutionCode] = useState(false);
	const [enableBlurTransition, setEnableBlurTransition] = useState(true);
	const footerRef = useRef<HTMLElement>(null);
	const moduleRef = useRef<HTMLDivElement>(null);
	const params = useParams<{ moduleId: string }>();
	const navigate = useNavigate();

	const currentModule = useMemo(
		() => modules?.find((module) => module.slug === params.moduleId) ?? null,
		[modules, params.moduleId],
	);

	useEffect(() => {
		if (!isLoading.modules && !currentModule) {
			void navigate('/NotFound', { replace: true });
		}
	}, [isLoading.modules, currentModule, navigate]);

	const currentTopic =
		currentModule && navigationState
			? (currentModule.topics.find(
					(topic) =>
						topic.slug === navigationState[currentModule.slug]?.currentTopic,
				) ?? null)
			: null;

	const currentSubtopic =
		currentTopic && currentModule && navigationState
			? (currentTopic.subtopics.find(
					(subtopic) =>
						subtopic.slug ===
						navigationState[currentModule.slug]?.currentSubtopic,
				) ?? null)
			: null;

	useEffect(() => {
		setShowSolutionCode(false);
		setEnableBlurTransition(false);
	}, [currentSubtopic]);

	// * useEffect para aparição e posicionamento do botão de scroll para o topo.
	useEffect(() => {
		footerRef.current = document.querySelector('footer');

		const handleScroll = () => {
			setScrollY(window.scrollY);

			if (!footerRef.current || !moduleRef.current) return;

			// * Calculando a distância do botão de voltar ao topo:
			const footerTop = footerRef.current.getBoundingClientRect().top;
			const footerOverlap = window.innerHeight - footerTop;
			// * Setando o maior valor entre o intervalo citado. Ao descer a tela, o footer ficará cada vez mais próximo da tela, diminuindo o valor de footerTop e aumentando o valor de overlap. Dessa forma, irá sempre acompanhar o tamanho do footer, somado de 20px.
			setTopButtonOffset(Math.max(20, footerOverlap + 20));

			// * Calculando a distância do botão de mostrar a sidebar:
			const moduleRect = moduleRef.current.getBoundingClientRect();
			const moduleBottom = moduleRect.top + moduleRect.height;

			// * Obtendo os valores mínimo e máximo para nosso botão de exibir a sidebar:
			const minOffset = moduleRect.top + 50;
			const maxOffset = moduleBottom - 50;

			// * No caso abaixo, iremos obter o valor máximo entre o offset mínimo, e o valor mínimo entre a metade da tela e o offset máximo. O segundo valor é calculado a medida que a tela se aproxima do final do módulo, o offset máximo começara a ficar menor que a metade da tela, parando nesse ponto.
			const moduleOverlap = Math.max(
				minOffset,
				Math.min(window.innerHeight / 2, maxOffset),
			);

			setSidebarButtonOffset(moduleOverlap);
		};

		handleScroll();

		window.addEventListener('scroll', handleScroll, { passive: true });

		return () => window.removeEventListener('scroll', handleScroll);
	}, []);

	const moduleContent = () => {
		switch (currentSubtopic?.subtopicType) {
			case 'exercise':
				return <Terminal subtopicData={currentSubtopic} />;
			case 'videolesson':
				return (
					currentSubtopic.videoLink && (
						<div>
							<p>{contentfulFormatter(currentSubtopic.videoDescription!)}</p>
							<iframe
								className="aspect-video w-full max-w-180 rounded-md shadow-[0_0_30px_#ffffff0f]"
								src={currentSubtopic?.videoLink}
								title={currentSubtopic?.title}
								allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
								referrerPolicy="strict-origin-when-cross-origin"
								allowFullScreen
							></iframe>
						</div>
					)
				);
			case 'resolution':
				return (
					<div>
						<h3 className="text-content-h3 mb-4">Solução pensada:</h3>
						<div
							className="group/wrapper relative mb-10 cursor-pointer overflow-hidden"
							onClick={() => {
								setShowSolutionCode(true);
								setEnableBlurTransition(true);
							}}
						>
							<img
								src="/assets/images/icons/show-large.png"
								alt="Exibir código"
								className={`${showSolutionCode ? 'hidden' : 'inline'} absolute top-1/2 left-1/2 z-20 -translate-x-1/2 -translate-y-1/2 opacity-80 drop-shadow-[0_0_30px_#ffffff] transition-all duration-300 lg:cursor-pointer lg:group-hover/wrapper:opacity-100 lg:group-hover/wrapper:drop-shadow-[0_0_50px_#ffffff]`}
							/>
							<div
								className={`${enableBlurTransition ? 'transition-opacity duration-500' : 'transition-none'} ${showSolutionCode ? 'pointer-events-none opacity-0' : 'opacity-100'} absolute inset-0 z-10 rounded-md backdrop-blur-sm`}
							/>
							<div inert={!showSolutionCode}>
								<CodeBlock code={currentSubtopic.solutionCode!} />
							</div>
						</div>
						<div className="flex flex-col gap-y-4">
							<h3 className="text-content-h3">Videoaula de resolução:</h3>
							{contentfulFormatter(currentSubtopic.videoDescription!)}
							<iframe
								className="aspect-video w-full max-w-180 rounded-md shadow-[0_0_30px_#ffffff0f]"
								src={currentSubtopic?.videoLink}
								title={currentSubtopic?.title}
								allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
								referrerPolicy="strict-origin-when-cross-origin"
								allowFullScreen
							></iframe>
						</div>
					</div>
				);
		}
	};

	if (errorData.error) {
		return <ErrorPage onRetry={refreshModules} />;
	} else {
		return isLoading.modules ||
			!currentModule ||
			!currentTopic ||
			!currentSubtopic ? (
			<LoadingPage />
		) : (
			<div className="relative mx-[10px] my-30 flex min-h-screen justify-center lg:mx-[50px] lg:gap-x-10">
				<ModuleSideBar
					currentModule={currentModule}
					sidebarButtonOffset={sidebarButtonOffset}
				/>
				<div
					ref={moduleRef}
					className="bg-module-background max-w-300 min-w-0 flex-1 rounded-lg p-[30px] shadow-[0_0_20px_#ffffff]/5 lg:p-10"
					style={
						{
							'--theme-color': `var(${themeStyles[currentModule.theme].color})`,
							'--highlight-theme-color': `var(${themeStyles[currentModule.theme].highlight})`,
						} as React.CSSProperties
					}
				>
					<h1
						className={`text-content-h1 mb-5 tracking-wide text-(--theme-color)`}
					>
						{currentSubtopic?.title}
					</h1>
					<div className="mb-10 flex flex-col gap-y-5 selection:bg-(--theme-color)/50">
						{currentSubtopic?.content &&
							contentfulFormatter(currentSubtopic.content)}
						{moduleContent()}
					</div>
					<ModuleButtons
						moduleData={currentModule}
						topicData={currentTopic}
						subtopicData={currentSubtopic}
					/>
				</div>
				{scrollY > 0 && (
					<button
						className="bg-main-green lg:transition-[transform, shadow] fixed right-[5px] z-10 hidden size-[30px] shrink-0 items-center justify-center rounded-full shadow-[0_0_10px_#000000b0] lg:right-[10px] lg:flex lg:cursor-pointer lg:duration-300 lg:hover:-translate-y-1 lg:hover:shadow-[0_0_10px_var(--color-glow-green)]/50"
						onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
						style={{ bottom: `${topButtonOffset}px` }}
					>
						<img src="/assets/images/icons/arrow-up.png" alt="Ir ao topo" />
					</button>
				)}
			</div>
		);
	}
}
