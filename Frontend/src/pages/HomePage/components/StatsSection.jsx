export const StatsSection = () => {
	return (
		<section className="py-20 bg-[#07074B] relative overflow-hidden">
			<div className="absolute inset-0 bg-gradient-to-br from-blue-900/50 to-transparent"></div>

			<div className="container mx-auto px-4 relative">
				<div className="grid md:grid-cols-3 gap-12 text-center">
					<div className="group transform hover:scale-110 transition duration-300 ease-out">
						<div className="bg-white/5 rounded-xl p-8 border border-white/10 hover:border-yellow-400/30 transition-all duration-300">
							<div className="text-5xl lg:text-6xl font-bold text-yellow-400 mb-4">
								800+
							</div>
							<div className="text-xl font-semibold text-white mb-2">
								Empresas Aliadas
							</div>
							<div className="text-sm text-blue-200">Confiando en nosotros</div>
						</div>
					</div>

					<div className="group transform hover:scale-110 transition duration-300 ease-out animation-delay-300">
						<div className="bg-white/5 rounded-xl p-8 border border-white/10 hover:border-green-400/30 transition-all duration-300">
							<div className="text-5xl lg:text-6xl font-bold text-green-400 mb-4">
								5K+
							</div>
							<div className="text-xl font-semibold text-white mb-2">
								Empleos Publicados
							</div>
							<div className="text-sm text-blue-200">
								Oportunidades mensuales
							</div>
						</div>
					</div>

					<div className="group transform hover:scale-110 transition duration-300 ease-out animation-delay-600">
						<div className="bg-white/5 rounded-xl p-8 border border-white/10 hover:border-blue-400/30 transition-all duration-300">
							<div className="text-5xl lg:text-6xl font-bold text-blue-400 mb-4">
								98%
							</div>
							<div className="text-xl font-semibold text-white mb-2">
								Satisfacción
							</div>
							<div className="text-sm text-blue-200">De nuestros usuarios</div>
						</div>
					</div>
				</div>
			</div>
		</section>
	);
};
