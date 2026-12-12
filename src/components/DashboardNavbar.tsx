import { Link, useNavigate } from 'react-router-dom';
import { logError, logSuccess } from '../utils/logger';
import { signOutAndClear } from '../services/auth/signOutAndClear';

const objectsMap = [
	{ slug: '', title: 'Visão geral', icon: 'user-overview.png' },
	{ slug: 'edit-profile', title: 'Editar dados', icon: 'edit-profile.png' },
	{ slug: 'resolutions', title: 'Resoluções', icon: 'resolution.png' },
	{ slug: 'certifications', title: 'Certificações', icon: 'certificate.png' },
	{ slug: 'support-us', title: 'Apoie-nos', icon: 'support-us.png' },
	{
		slug: 'account-and-security',
		title: 'Conta e segurança',
		icon: 'settings.png',
	},
];

export function DashboardNavbar() {
	const navigate = useNavigate();

	const logoutWrapper = async () => {
		try {
			await signOutAndClear();
			void navigate('/', { replace: true });
			logSuccess('Você foi deslogado com sucesso!');
		} catch (error) {
			logError({ error, text: 'Falha ao deslogar. Tente novamente.' });
		}
	};

	return (
		<div className="h-fit overflow-hidden rounded-l-md shadow-[0_0_20px_#ffffff]/10">
			<ul className="hidden flex-col lg:flex">
				{objectsMap.map((object) => (
					<li key={object.title}>
						<Link
							to={`/dashboard/${object.slug}`}
							className="flex w-full gap-x-2 bg-white/10 px-6 py-5 transition-[background-color] duration-300 hover:bg-white/20"
						>
							<img
								alt="Ícone"
								src={`/assets/images/icons/${object.icon}`}
								className="hidden lg:inline"
							/>
							{object.title}
						</Link>
					</li>
				))}
				<li>
					<button
						type="button"
						className="flex w-full cursor-pointer gap-x-2 bg-white/10 px-6 py-5 transition-[background-color] duration-300 hover:bg-red-400/20"
						onClick={() => void logoutWrapper()}
					>
						<img
							src="/assets/images/icons/logout.png"
							alt="Deslogar"
							className="hidden w-6 lg:inline"
						/>
						Deslogar
					</button>
				</li>
			</ul>
		</div>
	);
}
