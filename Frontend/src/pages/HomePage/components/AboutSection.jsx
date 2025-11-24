export const AboutSection = () => {
	return (
		<section id="nosotros" className="py-24 bg-white relative overflow-hidden">
			<div className="absolute inset-0 bg-[#07074B]/5 pattern-grid-lg opacity-30"></div>

			<div className="container mx-auto px-4 relative">
				<div className="grid md:grid-cols-2 gap-12 items-center">
					<div className="space-y-6 animate-on-scroll">
						<h2 className="text-4xl lg:text-5xl font-bold text-[#07074B] leading-tight">
							Conectamos Talento con Oportunidades Excepcionales
						</h2>
						<div className="w-24 h-1 bg-yellow-500"></div>
						<p className="text-xl text-gray-600 leading-relaxed font-light">
							Somos la plataforma líder que une el talento universitario más
							destacado con las mejores oportunidades laborales del mercado.
							Nuestro compromiso es transformar carreras y potenciar el futuro
							profesional de la comunidad UDC.
						</p>
						<ul className="space-y-5">
							{[
								"Más de una década de experiencia comprobada",
								"Red exclusiva de empresas líderes del mercado",
								"Asesoría personalizada y seguimiento continuo",
								"Acceso a oportunidades laborales premium",
							].map((item, index) => (
								<li key={index} className="flex items-center space-x-4">
									<div className="w-6 h-6 bg-yellow-500 rounded-full flex items-center justify-center">
										<svg
											className="w-3 h-3 text-white"
											fill="currentColor"
											viewBox="0 0 20 20"
										>
											<path
												fillRule="evenodd"
												d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
												clipRule="evenodd"
											/>
										</svg>
									</div>
									<span className="text-gray-700 text-lg font-medium">
										{item}
									</span>
								</li>
							))}
						</ul>
					</div>

					<div className="relative group rounded-2xl overflow-hidden shadow-2xl transform hover:scale-102 transition-transform duration-500 ease-in-out border-4 border-yellow-500/20">
						<img
							src="/udc.jpg"
							alt="Campus UDC - Formando el futuro profesional"
							className="object-cover w-full h-full"
						/>
						<div className=" absolute rounded-xl inset-0 bg-linear-to-tr from-[#07074B]/80 to-transparent transition-transform duration-200"></div>
						<div className="absolute bottom-6 left-6 right-6">
							<div className="bg-white/95 backdrop-blur-sm rounded-lg p-4">
								<h3 className="text-[#07074B] font-bold text-lg mb-1">
									Campus UDC
								</h3>
								<p className="text-gray-600 text-sm">
									Formando líderes del mañana
								</p>
							</div>
						</div>
					</div>
				</div>
			</div>
		</section>
	);
};
