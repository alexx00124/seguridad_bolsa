import { useNavigate } from "react-router-dom";
import { useState } from "react";
import { AuthRedirect } from "../../components/common/AuthRedirect/AuthRedirect.jsx";
import { LogoLayout } from "../../assets/layout/LogoLayout.jsx";
import { House } from "lucide-react";
import { EmailLogin } from "../../components/auth/AuthForms/EmailLogin.jsx";
import { EmailRegister } from "../../components/auth/AuthForms/EmailRegister.jsx";
import { motion } from "framer-motion";

export const LoginPage = () => {
	const navigate = useNavigate();
	const [form, setForm] = useState("login");

	const handleChange = () =>
		setForm((f) => (f === "login" ? "register" : "login"));

	const handleHomeClick = (e) => {
		e.preventDefault();
		e.stopPropagation();
		try {
			navigate("/");
		} catch (error) {
			console.error("Error con navigate:", error);
			window.location.href = "/";
		}
	};

	const login =
		"relative w-full max-w-md sm:max-w-xl md:max-w-2xl 2xl:max-w-7xl bg-white rounded-2xl sm:rounded-3xl md:rounded-[40px] shadow-2xl overflow-hidden px-0 md:px-10 py-0 md:py-6 border border-slate-200";
	const register =
		"relative w-full max-w-md sm:max-w-xl md:max-w-2xl 2xl:max-w-7xl bg-white rounded-2xl sm:rounded-3xl md:rounded-[40px] shadow-2xl overflow-hidden px-0 md:px-10 py-0 md:py-6 border border-slate-200 my-20 xl:my-0";

	return (
		<AuthRedirect>
			{/* Fondo */}
			<div className="relative min-h-screen flex bg-radial from-slate-50 from-50% to-slate-300">
				{/* Header flotante (responsive) */}
				<div className="fixed top-4 left-4 right-4 z-40 flex items-center justify-between">
					<div className="pointer-events-auto">
						<LogoLayout />
					</div>

					<button
						onClick={handleHomeClick}
						type="button"
						className=" relative z-50 bg-white/95 hover:bg-white p-3 rounded-full shadow-lg transition cursor-pointer"
						title="Ir al inicio"
					>
						<House className="text-slate-800" />
					</button>
				</div>

				{/* Contenido centrado */}
				<div className="relative z-10 w-full md:h-screen flex items-center justify-center ">
					{/* Tarjeta */}
					<div className={form === "login" ? login : register}>
						<div className="absolute left-0 top-0 w-full h-3 bg-blue-500" />
						<div className="h-full grid grid-cols-1 2xl:grid-cols-2">
							{/* Izquierda */}
							<div className="flex flex-col justify-center items-center md:items-start px-6 2xl:px-0 py-10 2xl:py-0">
								<div className="w-full text-center 2xl:text-left">
									<motion.h1
										className="text-3xl sm:text-4xl md:text-5xl font-bold text-slate-800"
										initial={{ opacity: 0, x: -20 }}
										animate={{ opacity: 1, x: 0 }}
										transition={{ duration: 1, delay: 0.2 }}
									>
										{form === "login" ? "Bienvenido" : "Regístrate"}
									</motion.h1>

									<motion.p
										className="mt-2 text-sm sm:text-base text-slate-500"
										initial={{ opacity: 0, x: -20 }}
										animate={{ opacity: 1, x: 0 }}
										transition={{ duration: 1 }}
									>
										Por favor ingresa tus datos para{" "}
										{form === "login" ? "iniciar sesión" : "registrarte"}.
									</motion.p>
								</div>

								<div className="mt-7 w-full">
									{form === "login" ? <EmailLogin /> : <EmailRegister />}
								</div>

								{/* Separador */}
								<div className="my-6 flex w-full items-center gap-4">
									<div className="h-px flex-1 bg-slate-200" />
									<span className="text-xs text-slate-400">O</span>
									<div className="h-px flex-1 bg-slate-200" />
								</div>

								{/* Toggle */}
								<div className="w-full flex justify-center lg:text-left text-sm text-slate-600">
									{form === "login" ? (
										<p>
											¿No tienes una cuenta?{" "}
											<button
												type="button"
												onClick={handleChange}
												className="text-blue-600 font-semibold hover:underline"
											>
												Regístrate
											</button>
										</p>
									) : (
										<p>
											¿Ya tienes una cuenta?{" "}
											<button
												type="button"
												onClick={handleChange}
												className="text-blue-600 font-semibold hover:underline"
											>
												Iniciar sesión
											</button>
										</p>
									)}
								</div>
							</div>

						<div className="w-full text-center">
							{form == "login" ? (
								<p>
								¿No tienes una cuenta?{" "}
								<span
									className="text-blue-600 font-medium hover:underline cursor-pointer"
									onClick={() => handleChange()}
								>
									Registrate
								</span>
							</p>
							) : (
								<p>
								¿Ya tienes una cuenta?{" "}
								<span
									className="text-blue-600 font-medium hover:underline cursor-pointer"
									onClick={() => handleChange()}
								>
									Iniciar Sesión
								</span>
							</p>
							)
						}
						</div>

						{/* Separador */}

						{/* Enlace recuperar contraseña */}

						{/* Decorativos internos */}
						<div className="absolute -bottom-6 -right-6 w-12 h-12 bg-blue-100 rounded-full"></div>
						<div className="absolute top-4 left-1 w-8 h-8 bg-purple-100 rounded-full"></div>
						<div className="absolute top-1/2 -right-4 w-6 h-6 bg-indigo-200 rounded-full"></div>
							{/* Derecha (solo en pantallas grandes) */}
							<div className="h-full pl-10 pr-3 items-center justify-center hidden 2xl:flex">
								<div className="w-full 2xl:h-[95%] rounded-[30px] ring-2 ring-slate-200 overflow-hidden">
									<motion.img
										initial={{ scale: 1.1 }}
										animate={{ scale: 1 }}
										transition={{ duration: 1.5 }}
										src="/auth-img.jpg"
										alt="Visual"
										className="h-full w-full object-cover"
									/>
								</div>
							</div>
						</div>
					</div>
				</div>

				<div className="absolute inset-0 pointer-events-none z-0">
					<div className="absolute top-20 left-20 w-24 h-24 bg-blue-600 rounded-full opacity-10"></div>
					<div className="absolute top-1/3 right-1/4 w-8 h-8 bg-blue-500 rounded-full opacity-12"></div>
					<div className="absolute bottom-32 right-16 w-16 h-16 bg-slate-700 rounded-full opacity-8"></div>
					<div className="absolute bottom-1/4 left-1/4 w-12 h-12 bg-slate-600 rounded-full opacity-10"></div>
				</div>
			</div>
		</AuthRedirect>
	);
};
