import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';

export function HeroBanner() {
	const [pointerPosition, setPointerPosition] = useState({ x: 0, y: 0 });
	const heading = useRef<HTMLHeadingElement>(null);

	useEffect(() => {
		const ext = '.py'.split('');
		const h1 = heading.current;
		if (!h1) return;

		const timerList = ext.map((letter, i) =>
			setTimeout(() => (h1.innerText += letter), 300 * (i + 1)),
		);

		const underlineLoop = setInterval(() => {
			if (!h1.innerText.includes('_')) h1.innerText += '_';

			setTimeout(() => {
				h1.innerText = h1.innerText.replace('_', '');
			}, 600);
			return;
		}, 1200);

		return () => {
			for (const timer of timerList) {
				clearTimeout(timer);
			}
			clearInterval(underlineLoop);
		};
	}, []);

	return (
		<div className="px-hero relative flex h-[66.67vh] min-h-fit w-full items-center justify-between overflow-hidden">
			<div
				className="absolute inset-0 z-10 hidden lg:block"
				onMouseMove={(e) =>
					setPointerPosition({
						x: e.nativeEvent.offsetX,
						y: e.nativeEvent.offsetY,
					})
				}
				style={{
					backgroundImage: `radial-gradient(circle 1200px at ${pointerPosition.x}px ${pointerPosition.y}px, color-mix(in srgb, var(--color-main-purple) 7%, transparent) 0%, transparent 70%)`,
				}}
			></div>
			<div className="my-[70px] flex flex-col items-start gap-y-7">
				<h1
					ref={heading}
					className="font-jetbrains text-main-green text-hero-title"
				>
					try
				</h1>
				<p className="font-jetbrains text-hero-subtitle">
					A melhor maneira de aprender é praticando!
				</p>
				<Link
					className="border-main-green text-hero-subtitle px-section-btn py-section-btn lg:hover:bg-main-green z-20 rounded-md border-2 bg-white/5 duration-300 lg:transition-all lg:hover:border-black lg:hover:text-black"
					to="/learning-path"
				>
					Começar a trilha
				</Link>
			</div>
		</div>
	);
}
