import { Link } from "react-router-dom";
import { ROUTES } from "../../../utils/constants";

export const ResetPassword = () => {
	return (
		<div className="min-h-screen bg-slate-100 flex items-center justify-center relative overflow-hidden py-12 px-4 sm:px-6 lg:px-8">
			{/* Elementos decorativos */}
			<div className="absolute top-20 left-10 w-20 h-20 bg-blue-600 rounded-full opacity-10"></div>
			<div className="absolute bottom-20 right-10 w-32 h-32 bg-slate-700 rounded-full opacity-8"></div>
			<div className="absolute top-1/2 right-20 w-16 h-16 bg-blue-500 rounded-full opacity-12"></div>

			{/* Header con navegación */}
			<div className="absolute top-0 left-0 w-full p-6">
				<div className="flex items-center justify-between">
					<Link
						to={ROUTES.HOME}
						className="flex items-center space-x-3 text-slate-700 hover:text-blue-600 transition-colors"
					>
						<div className="flex items-center space-x-6">
							{/* Imagen del logotipo integrada */}
							<div className="relative group">
								<img
									src="/LOGOTIPO.png"
									alt="Logotipo"
									className="w-8 h-8 object-contain transform group-hover:scale-105 transition-all duration-300 opacity-90 group-hover:opacity-100"
									style={{
										filter:
											"drop-shadow(0 1px 3px rgba(2,0,102,0.15)) brightness(1.02)",
									}}
								/>
								{/* Sutil resplandor en hover */}
								<div className="absolute inset-0 rounded-lg bg-gradient-to-br from-blue-50 to-yellow-50 opacity-0 group-hover:opacity-30 transition-all duration-300 -z-10 blur-sm scale-110"></div>
							</div>

							{/* Logo textual UDC | EMPLEO */}
							<div className="flex items-center space-x-3 relative group cursor-pointer">
								<div className="relative transform transition-all duration-500 group-hover:scale-105">
									<div className="flex items-center space-x-3">
										{/* UDC */}
										<div className="relative">
											<h1 className="text-2xl font-black tracking-tight leading-none relative">
												<span
													style={{ color: "rgb(2,0,102)" }}
													className="relative z-10"
												>
													UDC
												</span>
											</h1>
										</div>

										{/* Separador */}
										<div className="relative flex items-center">
											<div
												className="w-1 h-6 rounded-full relative overflow-hidden transform group-hover:scale-110 transition-transform duration-500"
												style={{ backgroundColor: "rgb(255,203,0)" }}
											></div>
										</div>

										{/* EMPLEO */}
										<div className="relative flex flex-col">
											<h2
												className="text-sm font-black tracking-wider leading-none relative"
												style={{ color: "rgb(211,30,41)" }}
											>
												EMPLEO
												{/* PORTAL */}
												<span
													className="absolute -top-1 -right-8 text-[8px] font-bold opacity-50 tracking-widest"
													style={{ color: "rgb(2,0,102)" }}
												>
													PORTAL
												</span>
											</h2>
											<div className="relative mt-0.5">
												<div
													className="h-0.5 w-full rounded-full relative overflow-hidden"
													style={{
														background: `linear-gradient(90deg, rgb(211,30,41) 0%, rgb(255,150,50) 50%, rgb(255,203,0) 100%)`,
													}}
												></div>
											</div>
										</div>
									</div>
								</div>
							</div>
						</div>
					</Link>
					<Link
						to={ROUTES.HOME}
						className="flex items-center justify-center text-slate-600 hover:text-slate-800 transition-all duration-200 bg-white bg-opacity-80 hover:bg-opacity-100 p-3 rounded-full border border-slate-200 hover:border-slate-300 hover:shadow-sm"
						title="Ir al inicio"
					>
						{/* Ícono de casa más grande */}
						<svg
							className="w-6 h-6"
							fill="none"
							stroke="currentColor"
							viewBox="0 0 24 24"
							xmlns="http://www.w3.org/2000/svg"
						>
							<title>Ir al inicio</title>
							<path
								strokeLinecap="round"
								strokeLinejoin="round"
								strokeWidth={2}
								d="M3 12l2-2m0 0l7-7 7 7m-9 2v6a2 2 0 002 2h4a2 2 0 002-2v-6m-6 0H3"
							/>
						</svg>
					</Link>
				</div>
			</div>

			<div className="max-w-md w-full space-y-8 relative z-10">
				<div className="bg-white p-8 rounded-2xl shadow-lg border border-gray-200">
					<div className="text-center mb-8">
						<div className="w-16 h-16 bg-blue-600 rounded-xl flex items-center justify-center mx-auto mb-4">
							<svg
								className="w-8 h-8 text-white"
								fill="none"
								stroke="currentColor"
								viewBox="0 0 24 24"
							>
								<title>Icono de candado</title>
								<path
									strokeLinecap="round"
									strokeLinejoin="round"
									strokeWidth={2}
									d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
								/>
							</svg>
						</div>
						<h2 className="text-3xl font-bold text-gray-900 mb-2">
							Restablecer <span className="text-blue-600">Contraseña</span>
						</h2>
						<p className="text-gray-600">
							Restablecimiento de contraseña no disponible por el momento.
						</p>
					</div>
				</div>
			</div>
		</div>
	);
};
