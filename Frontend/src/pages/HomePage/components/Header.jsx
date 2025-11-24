import { Link } from "react-router-dom";
import { ROUTES } from "../../../utils/constants";
import { useState } from "react";

export const Header = () => {
	const [menuOpen, setMenuOpen] = useState(false);

	return (
		<header
			className="fixed top-0 left-0 w-full z-50"
			style={{
				background:
					"linear-gradient(180deg, rgba(255,255,255,0.98) 90%, rgba(255,255,255,0.8) 100%)",
				borderBottom: "1px solid rgba(0,0,0,0.05)",
				boxShadow: "0 4px 10px rgba(0,0,0,0.06)",
				backdropFilter: "blur(8px)",
			}}
		>
			<div className="max-w-7xl mx-auto px-6 py-3 flex items-center justify-between">
				{/* Logo separado */}
				<div className="flex items-center space-x-6">
					{/* Imagen del logotipo integrada */}
					<div className="relative group">
						<img
							src="/LOGOTIPO.png"
							alt="Logotipo"
							className="w-11 h-11 object-contain transform group-hover:scale-105 transition-all duration-300 opacity-90 group-hover:opacity-100"
							style={{
								filter:
									"drop-shadow(0 1px 3px rgba(2,0,102,0.15)) brightness(1.02)",
							}}
						/>
						{/* Sutil resplandor en hover */}
						<div className="absolute inset-0 rounded-lg bg-gradient-to-br from-blue-50 to-yellow-50 opacity-0 group-hover:opacity-30 transition-all duration-300 -z-10 blur-sm scale-110"></div>
					</div>

					{/* Logo textual UDC | EMPLEO */}
					<div className="flex items-center space-x-4 relative group cursor-pointer">
						<div className="relative transform transition-all duration-500 group-hover:scale-105">
							<div className="flex items-center space-x-4">
								{/* UDC */}
								<div className="relative">
									<h1 className="text-4xl font-black tracking-tight leading-none relative">
										<span
											style={{ color: "rgb(2,0,102)" }}
											className="relative z-10"
										>
											UDC
										</span>
									</h1>
									<div
										className="absolute -top-2 -right-2 w-2 h-2 rounded-full opacity-60 animate-ping"
										style={{
											backgroundColor: "rgb(2,0,102)",
											animationDuration: "2s",
											animationDelay: "0.5s",
										}}
									></div>
								</div>

								{/* Separador */}
								<div className="relative flex items-center">
									<div
										className="w-1.5 h-10 rounded-full relative overflow-hidden transform group-hover:scale-110 transition-transform duration-500"
										style={{ backgroundColor: "rgb(255,203,0)" }}
									></div>
								</div>

								{/* EMPLEO */}
								<div className="relative flex flex-col">
									<h2
										className="text-xl font-black tracking-wider leading-none relative"
										style={{ color: "rgb(211,30,41)" }}
									>
										EMPLEO
									</h2>
									<div className="relative mt-1">
										<div
											className="h-1 w-full rounded-full relative overflow-hidden"
											style={{
												background: `linear-gradient(90deg, rgb(211,30,41) 0%, rgb(255,150,50) 50%, rgb(255,203,0) 100%)`,
											}}
										></div>
									</div>
								</div>
							</div>

							{/* PORTAL */}
							<div
								className="absolute -top-1 right-0 text-[10px] font-bold opacity-50 tracking-widest"
								style={{ color: "rgb(2,0,102)" }}
							>
								PORTAL
							</div>
						</div>
					</div>
				</div>

				{/* Navegación Desktop */}
				<nav className="hidden md:flex space-x-8">
					{["Inicio", "Servicios", "Nosotros", "Contacto"].map((item, i) => (
						<a
							key={i}
							href={`#${item.toLowerCase()}`}
							className="relative text-gray-700 font-semibold transition-all duration-300 group hover:text-[rgb(211,30,41)]"
						>
							{item}
							<span
								className="absolute left-0 -bottom-1 w-0 rounded-full transition-all duration-300 group-hover:w-full"
								style={{ backgroundColor: "rgb(211,30,41)" }}
							></span>
							<span
								className="absolute inset-0 opacity-0 group-hover:opacity-20 transition-opacity duration-300 rounded"
								style={{ backgroundColor: "rgba(211,30,41,0.1)" }}
							></span>
						</a>
					))}
				</nav>

				{/* Botón Ingresar */}
				<Link
					to={ROUTES.AUTH}
					className="hidden md:inline-block relative overflow-hidden group"
					style={{
						backgroundColor: "rgb(255,203,0)",
						color: "rgb(2,0,102)",
						padding: "14px 28px",
						borderRadius: "14px",
						fontWeight: "800",
						fontSize: "15px",
						letterSpacing: "0.5px",
					}}
				>
					<span className="relative flex items-center space-x-3">
						<span>Ingresar</span>
						<svg
							className="w-4 h-4 transform group-hover:translate-x-1 transition-all duration-300"
							fill="none"
							stroke="currentColor"
							strokeWidth={2.5}
							viewBox="0 0 24 24"
						>
							<path
								strokeLinecap="round"
								strokeLinejoin="round"
								d="M9 5l7 7-7 7"
							/>
						</svg>
					</span>
				</Link>

				{/* Botón hamburguesa móvil */}
				<button
					className="md:hidden text-gray-700 focus:outline-none p-2 rounded-lg transition-all duration-300 hover:bg-gray-100"
					onClick={() => setMenuOpen(!menuOpen)}
					style={{
						background: menuOpen ? "rgba(211,30,41,0.1)" : "transparent",
					}}
				>
					<svg
						xmlns="http://www.w3.org/2000/svg"
						className="h-8 w-8 transition-all duration-300"
						fill="none"
						viewBox="0 0 24 24"
						stroke="currentColor"
						style={{ color: menuOpen ? "rgb(211,30,41)" : "inherit" }}
					>
						{menuOpen ? (
							<path
								strokeLinecap="round"
								strokeLinejoin="round"
								strokeWidth={2}
								d="M6 18L18 6M6 6l12 12"
							/>
						) : (
							<path
								strokeLinecap="round"
								strokeLinejoin="round"
								strokeWidth={2}
								d="M4 6h16M4 12h16M4 18h16"
							/>
						)}
					</svg>
				</button>
			</div>

			{/* Menú móvil */}
			<div
				className={`md:hidden border-t border-gray-200 shadow-lg overflow-hidden transition-all duration-500 ease-in-out ${
					menuOpen ? "max-h-96 opacity-100" : "max-h-0 opacity-0"
				}`}
				style={{
					backgroundColor: "rgb(255,255,255)",
					transform: menuOpen ? "translateY(0)" : "translateY(-20px)",
					transition: "all 0.5s cubic-bezier(0.4, 0, 0.2, 1)",
				}}
			>
				<nav className="flex flex-col items-center py-8 space-y-6">
					{["Inicio", "Servicios", "Nosotros", "Contacto"].map((item, i) => (
						<a
							key={i}
							href={`#${item.toLowerCase()}`}
							onClick={() => setMenuOpen(false)}
							className="text-gray-700 text-lg font-semibold hover:text-[rgb(211,30,41)] transition-all duration-300 relative group transform"
							style={{
								opacity: menuOpen ? 1 : 0,
								transform: menuOpen ? "translateY(0)" : "translateY(20px)",
								transition: `all 0.6s cubic-bezier(0.4, 0, 0.2, 1) ${i * 0.1}s`,
							}}
						>
							{item}
							<span
								className="absolute left-1/2 transform -translate-x-1/2 -bottom-1 w-0 h-[2px] rounded-full transition-all duration-300 group-hover:w-full"
								style={{ backgroundColor: "rgb(211,30,41)" }}
							></span>
						</a>
					))}

					{/* Botón Ingresar - versión móvil */}
					<Link
						to={ROUTES.AUTH}
						className="group relative overflow-hidden mt-4 transform"
						style={{
							backgroundColor: "rgb(255,203,0)",
							color: "rgb(2,0,102)",
							padding: "14px 28px",
							borderRadius: "14px",
							fontWeight: "800",
							fontSize: "15px",
							letterSpacing: "0.5px",
							opacity: menuOpen ? 1 : 0,
							transform: menuOpen
								? "translateY(0) scale(1)"
								: "translateY(20px) scale(0.95)",
							transitionDelay: menuOpen ? "0.4s" : "0s",
						}}
					>
						<span className="relative flex items-center space-x-3">
							<span>Ingresar</span>
							<svg
								className="w-4 h-4 transform group-hover:translate-x-1 transition-transform duration-300"
								fill="none"
								stroke="currentColor"
								strokeWidth={2.5}
								viewBox="0 0 24 24"
							>
								<path
									strokeLinecap="round"
									strokeLinejoin="round"
									d="M9 5l7 7-7 7"
								/>
							</svg>
						</span>
					</Link>
				</nav>
			</div>
		</header>
	);
};
