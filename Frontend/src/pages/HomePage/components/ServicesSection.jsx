export const ServicesSection = () => {
	const services = [
		{
			title: "Búsqueda de Empleo",
			description:
				"Accede a ofertas laborales exclusivas para la comunidad UDC",
			icon: (
				<svg
					className="w-10 h-10 text-yellow-500"
					fill="currentColor"
					viewBox="0 0 24 24"
				>
					<path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
				</svg>
			),
		},
		{
			title: "Prácticas Profesionales",
			description:
				"Conecta con empresas para realizar tus prácticas académicas",
			icon: (
				<svg
					className="w-10 h-10 text-yellow-500"
					fill="currentColor"
					viewBox="0 0 24 24"
				>
					<path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" />
				</svg>
			),
		},
		{
			title: "Asesoría Profesional",
			description: "Recibe orientación para potenciar tu perfil laboral",
			icon: (
				<svg
					className="w-10 h-10 text-yellow-500"
					fill="currentColor"
					viewBox="0 0 24 24"
				>
					<path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
				</svg>
			),
		},
	];

	return (
		<section id="servicios" className="py-28 bg-gray-50">
			<div className="container mx-auto px-6 max-w-7xl">
				{/* Encabezado */}
				<div className="text-center mb-20">
					<h2 className="text-5xl font-extrabold text-[#07074B] mb-4">
						Nuestros Servicios
					</h2>
					<div className="w-24 h-1 bg-yellow-500 mx-auto"></div>
					<p className="text-lg text-gray-600 mt-6 max-w-2xl mx-auto">
						Soluciones integrales para impulsar tu desarrollo profesional
					</p>
				</div>

				{/* Grid de servicios */}
				<div className="grid md:grid-cols-3 gap-10">
					{services.map((service, index) => (
						<div
							key={index}
							className="group relative bg-white border border-gray-200 p-10 rounded-2xl hover:border-yellow-500 transition-all duration-300 hover:shadow-lg"
						>
							{/* Icono */}
							<div className="mb-6 flex items-center justify-center w-20 h-20 bg-[#07074B] rounded-xl">
								{service.icon}
							</div>

							{/* Contenido */}
							<h3 className="text-2xl font-bold text-[#07074B] mb-4">
								{service.title}
							</h3>
							<p className="text-gray-600 text-lg">{service.description}</p>

							{/* Línea inferior */}
							<div className="absolute bottom-0 left-8 right-8 h-0.5 bg-gray-200 group-hover:bg-yellow-500 transition-all duration-300"></div>
						</div>
					))}
				</div>
			</div>
		</section>
	);
};
