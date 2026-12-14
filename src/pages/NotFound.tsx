import { Link } from 'react-router-dom';

export function NotFound() {
	return (
		<div className="flex min-h-screen items-center justify-center bg-[url('/assets/images/question-marks-background.svg')]">
			<div className="mx-5 my-30 flex flex-col items-center gap-10 lg:flex-row">
				<div className="flex flex-col items-start gap-y-6">
					<h1 className="flex flex-col gap-y-4">
						<span className="text-3xl font-bold">Página não encontrada</span>
						<span className="text-lg">Parece que não há nada por aqui...</span>
					</h1>
					<Link
						className="text-section-btn border-main-green lg:hover:bg-main-green z-20 rounded-md border-2 bg-white/5 px-6 py-4 lg:cursor-pointer lg:transition-all lg:duration-300 lg:hover:border-black lg:hover:text-black"
						to="/"
						replace
					>
						Página inicial
					</Link>
				</div>
				<img
					src="/assets/images/confused-snake.png"
					alt="Cobra confusa"
					className="w-confused-snake drop-shadow-[0_0_50px_var(--color-main-green)]/20"
				/>
			</div>
		</div>
	);
}
