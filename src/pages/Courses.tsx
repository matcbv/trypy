import { useRef, useState, type FocusEvent } from 'react';

const categoriesMap = [
	'Automações com Python',
	'Python com Excel',
	'Git e GitHub',
];

export function Courses() {
	const [searchValue, setSearchValue] = useState('');
	const [showCategories, setShowCategories] = useState(false);
	const [category, setCategory] = useState('');
	const divRef = useRef<HTMLDivElement>(null);

	const toggleText = (e: FocusEvent<HTMLInputElement | HTMLImageElement>) => {
		if (divRef.current?.contains(e.relatedTarget)) {
			return;
		}
		setShowCategories(false);
	};

	return (
		<div className="mx-5 my-30 flex flex-col items-center">
			<div className="mb-5 flex w-full max-w-300 flex-col gap-y-5">
				<h1 className="text-title-4xl text-main-green">
					Conheça nossos cursos
				</h1>
				<p className="text-section-lg">
					Com os cursos extras do TryPy, você pode expandir seus conhecimentos
					para além da trilha de aprendizagem. Cada curso conta com materiais
					didáticos e aulas próprias, além de um certificado de conclusão que
					ficará sempre disponível após emiti-lo.
				</p>
			</div>
			<div className="text-section-base mb-10 flex w-full max-w-150 flex-col gap-5 self-start lg:max-w-300 lg:flex-row lg:self-center">
				<div className="relative flex-2">
					<input
						type="search"
						value={searchValue}
						className="w-full rounded-full border-2 border-white/10 bg-white/10 py-2 pr-8 pl-3 outline-none placeholder:text-gray-400 focus:shadow-[0_0_15px_#ffffff]/15 lg:cursor-pointer lg:transition-shadow lg:duration-300"
						onChange={(e) => setSearchValue(e.currentTarget.value)}
						placeholder="Digite um nome ou palavra-chave"
					/>
					<img
						src={`/assets/images/icons/${searchValue ? 'cancel' : 'search'}.png`}
						alt={searchValue ? 'Cancelar' : 'Pesquisar'}
						className="absolute top-1/2 right-0 -translate-x-1/2 -translate-y-1/2 lg:cursor-pointer"
						onClick={() => setSearchValue('')}
					/>
				</div>
				<div className="flex flex-1 gap-x-5">
					<div
						className="relative grow"
						ref={divRef}
						tabIndex={0}
						role="button"
						onBlur={toggleText}
					>
						<div
							className={`flex cursor-pointer items-center justify-between rounded-md border-2 border-white/10 bg-white/10 p-2 focus:outline-none ${showCategories ? 'rounded-b-none' : 'rounded-b-md'}`}
							onClick={() => setShowCategories((prev) => !prev)}
						>
							<p className={`${category ? 'text-gray-200' : 'text-gray-400'}`}>
								{category || 'Escolha uma categoria'}
							</p>
							<img
								src="/assets/images/icons/arrow-down.png"
								alt="Exibir categorias"
							/>
						</div>
						<div
							className={`${showCategories ? 'translate-y-0 opacity-100' : 'pointer-events-none -translate-y-2 opacity-0'} transition-[opacity, translate] absolute w-full rounded-b-md border-2 border-t-0 border-white/10 bg-white/10 duration-300`}
						>
							{categoriesMap.map((category, i) => (
								<p
									key={i}
									className="cursor-pointer p-2 transition-colors duration-300 lg:hover:bg-white/15"
									onClick={(e) => {
										setCategory(e.currentTarget.textContent);
										setShowCategories(false);
									}}
								>
									{category}
								</p>
							))}
						</div>
					</div>
					<button
						type="button"
						className="transition-[background-color, box-shadow] flex cursor-pointer items-center gap-x-2 rounded-md border-2 border-white/10 bg-white/10 px-4 py-2 duration-300 lg:hover:bg-white/15 lg:hover:shadow-[0_0_15px_#ffffff]/20"
						onClick={() => {
							setSearchValue('');
							setCategory('');
						}}
					>
						Limpar{' '}
						<img
							src="/assets/images/icons/clean-filters.png"
							alt="Limpar filtros"
						/>
					</button>
				</div>
			</div>
			<div className="flex flex-col items-center justify-center gap-y-5 opacity-60">
				<div className="rounded-full bg-[radial-gradient(circle,#00B34780,transparent_70%)]">
					<img
						src="/assets/images/task.png"
						alt="Tarefa"
						draggable="false"
						className="w-account-img"
					/>
				</div>
				<p className="text-section-xl select-none text-shadow-[0_0_15px_#00B34780]">
					Estamos preparando tudo por aqui...
				</p>
			</div>
		</div>
	);
}
