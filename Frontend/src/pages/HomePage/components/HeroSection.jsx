import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { ROUTES } from "../../../utils/constants";

// Actualizar los colores del heroSlides con una paleta más armoniosa
const heroSlides = [
	{
		id: 1,
		image: "/udc-hero-1.jpg",
		title: "Tu Futuro Profesional Comienza Aquí",
		subtitle: "Conectamos el talento de la UDC con las mejores oportunidades",
		description:
			"Únete a miles de estudiantes y egresados que ya encontraron su camino profesional a través de nuestra plataforma.",
		bgColor: "#F0F4F8",
	},
	{
		id: 2,
		image: "/udc-hero-2.jpg",
		title: "IA que Potencia tu Hoja de Vida",
		subtitle: "Tecnología avanzada para destacar tu perfil profesional",
		description:
			"Nuestra inteligencia artificial analiza y mejora tu CV, optimizándolo según las tendencias del mercado laboral actual.",
		bgColor: "#FDF2F8",
	},
	{
		id: 3,
		image: "/udc-hero-3.jpg",
		title: "Miles de Ofertas Actualizadas",
		subtitle: "Web scraping inteligente trae oportunidades en tiempo real",
		description:
			"Nuestro sistema rastrea automáticamente las mejores ofertas laborales de Colombia, manteniéndote al día con oportunidades frescas.",
		bgColor: "#FEFAF0",
	},
];

export const HeroSection = () => {
	const [current, setCurrent] = useState(0);
	const [isAutoPlaying, setIsAutoPlaying] = useState(true);

	// Auto-avance del carrusel
	useEffect(() => {
		if (!isAutoPlaying) return;

		const interval = setInterval(() => {
			setCurrent((prev) => (prev + 1) % heroSlides.length);
		}, 5000); // Cambia cada 5 segundos

		return () => clearInterval(interval);
	}, [isAutoPlaying]);

	const nextSlide = () => {
		setCurrent((prev) => (prev + 1) % heroSlides.length);
		setIsAutoPlaying(false); // Pausa el auto-avance cuando el usuario interactúa
		setTimeout(() => setIsAutoPlaying(true), 10000); // Reanuda después de 10 segundos
	};

	const prevSlide = () => {
		setCurrent((prev) => (prev - 1 + heroSlides.length) % heroSlides.length);
		setIsAutoPlaying(false);
		setTimeout(() => setIsAutoPlaying(true), 10000);
	};

	const goToSlide = (index) => {
		setCurrent(index);
		setIsAutoPlaying(false);
		setTimeout(() => setIsAutoPlaying(true), 10000);
	};

	const currentSlide = heroSlides[current];

	return (
		<section
			id="inicio"
			className="relative text-white min-h-screen flex items-center overflow-hidden pt-20"
		>
			{/* Fondo dinámico con gradiente */}
			<div
				className="absolute inset-0 transition-all duration-1000 ease-in-out"
				style={{ backgroundColor: currentSlide.bgColor }}
			>
				{/* Quitar los patrones de fondo animados */}
			</div>

			{/* Contenido principal */}
			<div className="relative container mx-auto px-6 grid lg:grid-cols-2 gap-12 items-center min-h-[80vh]">
				{/* Columna de texto */}
				<div className="space-y-8 z-10">
					{/* Título principal con animación */}
					<div className="space-y-4">
						<h1
							key={`title-${current}`}
							className="text-4xl lg:text-6xl font-black leading-tight animate-slide-in-left"
							style={{
								color: "#334155", // Gris azulado oscuro elegante
								animationDelay: "0.2s",
							}}
						>
							{currentSlide.title}
						</h1>

						{/* Modificar los estilos del subtítulo */}
						<h2
							key={`subtitle-${current}`}
							className="text-xl lg:text-2xl font-semibold animate-slide-in-left"
							style={{
								animationDelay: "0.4s",
								color: "#64748B", // Gris medio elegante
							}}
						>
							{currentSlide.subtitle}
						</h2>
					</div>

					{/* Descripción */}
					<p
						key={`desc-${current}`}
						className="text-lg lg:text-xl leading-relaxed animate-fade-in-up"
						style={{
							animationDelay: "0.6s",
							color: "#475569", // Gris azulado medio
						}}
					>
						{currentSlide.description}
					</p>

					{/* Botón CTA con nuevo diseño */}
					<Link
						to={ROUTES.AUTH}
						className="inline-flex items-center px-8 py-3 text-base font-semibold tracking-wide rounded-lg transition-all duration-300"
						style={{
							backgroundColor: "#4F46E5",
							color: "#ffffff",
							border: "2px solid #4F46E5",
						}}
					>
						Ingresar al Portal
					</Link>

					{/* Indicadores de progreso */}
					<div className="flex gap-3 pt-4">
						{heroSlides.map((slide, index) => (
							<button
								key={slide.id}
								type="button"
								onClick={() => goToSlide(index)}
								className={`relative h-2 rounded-full transition-all duration-300 ${
									current === index ? "w-12 bg-[#4F46E5]" : "w-8 bg-[#E2E8F0]"
								}`}
								aria-label={`Ir al slide ${index + 1}`}
							>
								{current === index && isAutoPlaying && (
									<div
										className="absolute inset-0 bg-[#4F46E5] rounded-full"
										style={{ animation: "progressBar 5s linear infinite" }}
									></div>
								)}
							</button>
						))}
					</div>
				</div>

				{/* Columna de imagen */}
				<div className="relative z-10">
					<div className="relative group">
						{/* Container de imagen con efectos simplificados */}
						<div className="relative overflow-hidden rounded-3xl shadow-2xl transform transition-all duration-700 hover:scale-105">
							<img
								key={`img-${current}`}
								src={currentSlide.image}
								alt={currentSlide.title}
								className="w-full h-[500px] lg:h-[600px] object-cover transition-all duration-1000 ease-in-out animate-zoom-in"
								style={{ animationDelay: "0.3s" }}
							/>

							{/* Overlay simplificado */}
							<div className="absolute inset-0 bg-black/20"></div>
						</div>

						{/* Controles de navegación simplificados */}
						<button
							type="button"
							onClick={prevSlide}
							className="absolute top-1/2 -left-6 -translate-y-1/2 bg-white hover:bg-gray-100 text-gray-800 rounded-full p-4 transition-all duration-300 transform hover:scale-110"
							aria-label="Anterior slide"
						>
							<svg
								aria-hidden="true"
								focusable="false"
								className="w-6 h-6"
								fill="none"
								stroke="currentColor"
								viewBox="0 0 24 24"
							>
								<path
									strokeLinecap="round"
									strokeLinejoin="round"
									strokeWidth={2.5}
									d="M15 19l-7-7 7-7"
								/>
							</svg>
						</button>

						<button
							type="button"
							onClick={nextSlide}
							className="absolute top-1/2 -right-6 -translate-y-1/2 bg-white hover:bg-gray-100 text-gray-800 rounded-full p-4 transition-all duration-300 transform hover:scale-110"
							aria-label="Siguiente slide"
						>
							<svg
								aria-hidden="true"
								focusable="false"
								className="w-6 h-6"
								fill="none"
								stroke="currentColor"
								viewBox="0 0 24 24"
							>
								<path
									strokeLinecap="round"
									strokeLinejoin="round"
									strokeWidth={2.5}
									d="M9 5l7 7-7 7"
								/>
							</svg>
						</button>
					</div>

					{/* Elementos decorativos simplificados */}
					<div className="absolute -top-8 -right-8 w-16 h-16 bg-[#4F46E5] rounded-full opacity-10"></div>
					<div className="absolute -bottom-4 -left-4 w-12 h-12 bg-[#4F46E5] rounded-full opacity-10"></div>
				</div>
			</div>

			{/* Estilos CSS personalizados */}
			<style>{`
                @keyframes float {
                    0%, 100% { transform: translateY(0px) rotate(0deg); }
                    33% { transform: translateY(-20px) rotate(2deg); }
                    66% { transform: translateY(-10px) rotate(-1deg); }
                }
                
                @keyframes bounce-slow {
                    0%, 100% { transform: translateY(0); }
                    50% { transform: translateY(-10px); }
                }
                
                @keyframes slide-in-left {
                    from { opacity: 0; transform: translateX(-50px); }
                    to { opacity: 1; transform: translateX(0); }
                }
                
                @keyframes fade-in-up {
                    from { opacity: 0; transform: translateY(30px); }
                    to { opacity: 1; transform: translateY(0); }
                }
                
                @keyframes zoom-in {
                    from { opacity: 0; transform: scale(1.1); }
                    to { opacity: 1; transform: scale(1); }
                }
                
                @keyframes progressBar {
                    from { transform: scaleX(0); }
                    to { transform: scaleX(1); }
                }
                
                .animate-float { animation: float 8s ease-in-out infinite; }
                .animate-bounce-slow { animation: bounce-slow 3s ease-in-out infinite; }
                .animate-slide-in-left { animation: slide-in-left 0.8s ease-out forwards; opacity: 0; }
                .animate-fade-in-up { animation: fade-in-up 0.8s ease-out forwards; opacity: 0; }
                .animate-zoom-in { animation: zoom-in 1s ease-out forwards; opacity: 0; }
                .animate-progress-bar { animation: progressBar 5s linear; }
            `}</style>
		</section>
	);
};
