import { AuthContext } from '../contexts/AuthProvider/context';
import { useSafeContext } from '../hooks/useSafeContext';
import {
	ResolutionCard,
	type ResolutionCardProps,
} from '../components/ResolutionCard';
import { useEffect, useState } from 'react';
import { normalizeText } from '../utils/normalizeText';

export function Resolutions() {
	const { authState } = useSafeContext(AuthContext);
	const [searchValue, setSearchValue] = useState('');
	const [searchResult, setSearchResult] = useState<ResolutionCardProps[]>([]);

	useEffect(() => {
		const search = normalizeText(searchValue);

		if (!search) {
			setSearchResult([]);
			return;
		}

		const results: ResolutionCardProps[] = [];

		Object.values(authState.data!.resolutions).forEach((resolutionArray) =>
			resolutionArray.forEach(({ title, code, slug }) => {
				const normalizedTitle = normalizeText(title);
				if (normalizedTitle.includes(search)) {
					results.push({
						title,
						code,
						slug,
					});
				}
			}),
		);

		setSearchResult(results);
	}, [authState.data, searchValue, setSearchResult]);

	return (
		<div>
			<h1 className="mb-5 text-2xl font-bold tracking-wide">
				Exercícios resolvidos
			</h1>
			<div className="relative mb-5">
				<input
					type="search"
					value={searchValue}
					className="w-full rounded-md border-2 border-white/15 bg-white/10 py-2 pr-8 pl-3 outline-none placeholder:text-gray-400 focus:shadow-[0_0_15px_#ffffff]/15 lg:cursor-pointer lg:transition-shadow lg:duration-300"
					onChange={(e) => setSearchValue(e.currentTarget.value)}
					placeholder="Título do exercício ou palavra-chave"
				/>
				<img
					src={`/assets/images/icons/${searchValue ? 'cancel' : 'search'}.png`}
					alt={searchValue ? 'Cancelar' : 'Pesquisar'}
					className="absolute top-1/2 right-0 -translate-x-1/2 -translate-y-1/2 lg:cursor-pointer"
					onClick={() => setSearchValue('')}
				/>
			</div>
			{authState.data && Object.keys(authState.data.resolutions).length > 0 ? (
				searchValue ? (
					searchResult.length > 0 ? (
						<div className="flex flex-col gap-y-3">
							{searchResult.map(({ code, slug, title }) => (
								<ResolutionCard
									key={slug}
									slug={slug}
									title={title}
									code={code}
								/>
							))}
						</div>
					) : (
						<div className="flex flex-col items-center justify-center gap-y-2 rounded-full">
							<img
								src="/assets/images/not-found.png"
								alt="Não encontrado"
								className="opacity-50 drop-shadow-[0_0_20px_#ffffff]"
							/>
							<p className="text-gray-400 text-shadow-[0_0_10px_#ffffff80]">
								Nenhum resultado encontrado
							</p>
						</div>
					)
				) : (
					<div className="flex flex-col gap-y-5">
						{Object.entries(authState.data.resolutions).map(
							([moduleTitle, resolutions], i) => (
								<div key={i} className="flex flex-col gap-y-3">
									<h2 className="text-lg">{moduleTitle}</h2>
									{resolutions.map(({ slug, title, code }) => (
										<ResolutionCard
											key={slug}
											slug={slug}
											title={title}
											code={code}
										/>
									))}
								</div>
							),
						)}
					</div>
				)
			) : (
				<div className="flex flex-col items-center justify-center gap-y-5 opacity-60">
					<div className="rounded-full bg-[radial-gradient(circle,#594486,transparent_70%)]">
						<img
							src="/assets/images/resolutions.png"
							alt="Resolução"
							draggable="false"
							className="w-account-img"
						/>
					</div>
					<p className="text-section-xl select-none text-shadow-[0_0_15px_#624b93]">
						Nenhum exercício resolvido
					</p>
				</div>
			)}
		</div>
	);
}
