import { ProfileForm } from "./components/ProfileForm.jsx";
import { ProfileImage } from "./components/ProfileImage.jsx";
import { CurriculumSection } from "./components/CurriculumSection.jsx";
import { CurriculumTextSection } from "./components/CurriculumTextSection.jsx";
import { AttachmentsSection } from "./components/AttachmentsSection.jsx";
import { useProfile } from "./hooks/useProfile.js";
import { useTheme } from "../../../hooks/useTheme.jsx";

export const Profile = () => {
	const { profile, error, updateProfile, refreshProfile } = useProfile();
	const { getThemeClasses, isDark } = useTheme();
	const theme = getThemeClasses();

	if (error) {
		return (
			<div
				className={`min-h-screen ${isDark ? "bg-gray-900" : "bg-gray-50"} flex justify-center items-center p-4`}
			>
				<div
					className={`${isDark ? "bg-gray-800" : "bg-white"} rounded-xl shadow-xl p-8 max-w-md w-full border ${theme.border}`}
				>
					<div className="flex items-center mb-6">
						<div className="flex-shrink-0 rounded-full p-3">
							<svg
								className={`h-8 w-8 ${isDark ? "text-gray-300" : "text-gray-700"}`}
								viewBox="0 0 20 20"
								fill="currentColor"
							>
								<title>Error de perfil</title>
								<path
									fillRule="evenodd"
									d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
									clipRule="evenodd"
								/>
							</svg>
						</div>
						<div className="ml-4">
							<h3 className={`text-xl font-bold ${theme.text}`}>
								Error al cargar el perfil
							</h3>
						</div>
					</div>
					<p className={`${theme.textSecondary} mb-6`}>{error}</p>
					<button
						type="button"
						onClick={refreshProfile}
						className={`w-full ${isDark ? "bg-gray-700 text-gray-100 hover:bg-gray-600" : "bg-gray-800 text-white hover:bg-gray-900"} font-semibold py-3 px-6 rounded-lg transition-colors duration-200`}
					>
						Intentar de nuevo
					</button>
				</div>
			</div>
		);
	}

	return (
		<div
			className={`min-h-screen ${isDark ? "bg-gray-900" : "bg-transparent"}`}
		>
			{/* Contenido principal */}
			<div className="w-full px-6 lg:px-10 py-8">
				<div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
					{/* Sidebar izquierdo - Imagen de perfil y Hoja de Vida */}
					<div className="xl:col-span-3">
						<div className="sticky top-8 space-y-4">
							<ProfileImage />

							{/* Hoja de Vida */}
							<div
								className={`${isDark ? "bg-gray-800" : "bg-white"} rounded-xl shadow-lg border ${theme.border} overflow-hidden`}
							>
								<div
									className={`${isDark ? "bg-gray-800" : theme.panelHeader} px-6 py-4 border-b ${theme.border}`}
								>
									<h2
										className={`text-xl font-semibold ${isDark ? theme.text : theme.panelHeaderText} flex items-center`}
									>
										<svg
											className="w-6 h-6 mr-2"
											fill="none"
											stroke="currentColor"
											viewBox="0 0 24 24"
										>
											<title>Hoja de vida</title>
											<path
												strokeLinecap="round"
												strokeLinejoin="round"
												strokeWidth={2}
												d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
											/>
										</svg>
										Hoja de Vida
									</h2>
								</div>
								<div className="p-6">
									<CurriculumSection />
								</div>
							</div>
						</div>
					</div>

					{/* Contenido principal */}
					<div className="xl:col-span-9">
						<div className="space-y-8">
							{/* Información Personal */}
							<div
								className={`${isDark ? "bg-gray-800" : "bg-white"} rounded-xl shadow-lg border ${theme.border} overflow-hidden`}
							>
								<div
									className={`${isDark ? "bg-gray-800" : theme.panelHeader} px-6 py-4 border-b ${theme.border}`}
								>
									<h2
										className={`text-xl font-semibold ${isDark ? theme.text : theme.panelHeaderText} flex items-center`}
									>
										<svg
											className="w-6 h-6 mr-2"
											fill="none"
											stroke="currentColor"
											viewBox="0 0 24 24"
										>
											<title>Informacion personal</title>
											<path
												strokeLinecap="round"
												strokeLinejoin="round"
												strokeWidth={2}
												d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
											/>
										</svg>
										Información Personal
									</h2>
								</div>
								<div className="p-6">
									<ProfileForm
										profile={profile}
										onUpdate={updateProfile}
										onRefresh={refreshProfile}
									/>
								</div>
							</div>

							{/* Curriculum Escrito */}
							<div
								className={`${isDark ? "bg-gray-800" : "bg-white"} rounded-xl shadow-lg border ${theme.border} overflow-hidden`}
							>
								<div
									className={`${isDark ? "bg-gray-800" : theme.panelHeader} px-6 py-4 border-b ${theme.border}`}
								>
									<h2
										className={`text-xl font-semibold ${isDark ? theme.text : theme.panelHeaderText} flex items-center`}
									>
										<svg
											className="w-6 h-6 mr-2"
											fill="none"
											stroke="currentColor"
											viewBox="0 0 24 24"
										>
											<title>Curriculum escrito</title>
											<path
												strokeLinecap="round"
												strokeLinejoin="round"
												strokeWidth={2}
												d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"
											/>
										</svg>
										Curriculum Escrito
									</h2>
								</div>
								<div className="p-6">
									<CurriculumTextSection />
								</div>
							</div>

							{/* Certificaciones y Soportes */}
							<div
								className={`${isDark ? "bg-gray-800" : "bg-white"} rounded-xl shadow-lg border ${theme.border} overflow-hidden`}
							>
								<div
									className={`${isDark ? "bg-gray-800" : theme.panelHeader} px-6 py-4 border-b ${theme.border}`}
								>
									<h2
										className={`text-xl font-semibold ${isDark ? theme.text : theme.panelHeaderText} flex items-center`}
									>
										<svg
											className="w-6 h-6 mr-2"
											fill="none"
											stroke="currentColor"
											viewBox="0 0 24 24"
										>
											<title>Certificaciones y soportes</title>
											<path
												strokeLinecap="round"
												strokeLinejoin="round"
												strokeWidth={2}
												d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
											/>
										</svg>
										Certificaciones y Soportes
									</h2>
								</div>
								<div className="p-6">
									<AttachmentsSection />
								</div>
							</div>
						</div>
					</div>
				</div>
			</div>
		</div>
	);
};
