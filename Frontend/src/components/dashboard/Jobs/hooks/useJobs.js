import { useState, useEffect, useCallback, useRef } from "react";
import { jobsAPI } from "../api/jobs.api";

export const useJobs = () => {
	// Estados principales
	const [jobs, setJobs] = useState([]);
	const [professions, setProfessions] = useState([]);
	const [stats, setStats] = useState(null);
	const [connectionStatus, setConnectionStatus] = useState(null);
	const [loading, setLoading] = useState(true); // ✅ Inicializar en true
	const [error, setError] = useState(null);
	const [totalJobs, setTotalJobs] = useState(0);
	const [currentPage, setCurrentPage] = useState(1);

	// ✅ Cache para evitar requests duplicados
	const statsCache = useRef({ data: null, timestamp: null });
	const CACHE_DURATION = 5 * 60 * 1000; // 5 minutos

	// Estado de filtros
	const [filters, setFilters] = useState({
		search: "",
		profession: "",
		location: "",
		company: "",
		modalidad: "", // ✅ modalidad (remoto/presencial/híbrido) - busca en títulos
		salary: "", // ✅ texto
		experience: "", // ✅ texto
		contractType: "", // ✅ texto
		page: 1,
		limit: 15,
	});

	// ✅ Función para obtener profesiones
	const fetchProfessions = useCallback(async () => {
		try {
			const response = await jobsAPI.getProfessions();
			if (response.success && Array.isArray(response.data)) {
				setProfessions(response.data);
			} else {
				setProfessions([]);
			}
		} catch (err) {
			console.error("Error al obtener profesiones:", err);
			setProfessions([]);
		}
	}, []);

	// ✅ Función para obtener trabajos (normalizando page/limit)
	const fetchJobs = useCallback(async (filtersToUse) => {
		setLoading(true);
		setError(null);

		try {
			const normalizedFilters = {
				...filtersToUse,
				page: Number(filtersToUse?.page) || 1,
				limit: Math.min(Number(filtersToUse?.limit) || SAFE_LIMIT, MAX_LIMIT), // clamp
			};

			const response = await jobsAPI.getJobs(normalizedFilters);

			// Estructura esperada del back:
			// { success: true, data: [...], pagination: { page, limit, total, totalPages } }
			if (response?.success) {
				const pageData = Array.isArray(response.data) ? response.data : [];
				const totalFromBackend =
					response.pagination?.total ?? pageData.length ?? 0;
				const pageFromBackend =
					response.pagination?.page ?? normalizedFilters.page;

				setJobs(pageData);
				setTotalJobs(totalFromBackend);
				setCurrentPage(pageFromBackend);
			} else {
				setJobs([]);
				setTotalJobs(0);
			}
		} catch (err) {
			console.error("Error al obtener trabajos:", err);
			setError("Error al cargar los trabajos");
			setJobs([]);
			setTotalJobs(0);
		} finally {
			setLoading(false);
		}
	}, []); // ✅ Sin dependencias problemáticas

	// ✅ Función para obtener estadísticas CON CACHE
	const fetchStats = useCallback(async (forceRefresh = false) => {
		const now = Date.now();
		const cached = statsCache.current;

		// Si tenemos cache válido y no es refresh forzado, usar cache
		if (
			!forceRefresh &&
			cached.data &&
			cached.timestamp &&
			now - cached.timestamp < CACHE_DURATION
		) {
			setStats(cached.data);
			return;
		}

		try {
			const response = await jobsAPI.getJobStats();
			if (response.success) {
				setStats(response.data);
				// Actualizar cache
				statsCache.current = {
					data: response.data,
					timestamp: now,
				};
			}
		} catch (err) {
			console.error("Error al obtener estadísticas:", err);
		}
	}, []); // ✅ Sin dependencias problemáticas

	// ✅ Función para obtener estado de conexión
	const fetchConnectionStatus = useCallback(async () => {
		try {
			const response = await jobsAPI.getConnectionStatus();
			if (response.success) {
				setConnectionStatus(response.data);
			}
		} catch (err) {
			console.error("Error al obtener estado de conexión:", err);
		}
	}, []); // ✅ Sin dependencias problemáticas

	// ✅ Función para cargar más trabajos (scraping)
	const loadMoreJobs = useCallback(
		async (profession) => {
			if (!profession || profession.trim().length === 0) {
				return {
					success: false,
					message: "Debe especificar una profesión para el scraping",
				};
			}

			try {
				const response = await jobsAPI.startScraping(profession.trim(), "", 50);

				if (response.success) {
					// Recargar datos después de 5 segundos CON REFRESH FORZADO
					setTimeout(async () => {
						try {
							await fetchStats(true); // ✅ Forzar refresh después del scraping
							// Usar función callback para obtener filtros actuales
							setFilters((currentFilters) => {
								fetchJobs(currentFilters);
								return currentFilters;
							});
						} catch (error) {
							console.error("Error recargando datos:", error);
						}
					}, 5000);

					return {
						success: true,
						message: `Iniciando scraping para "${profession}". Se cargarán más ofertas en unos momentos.`,
					};
				}
				return {
					success: false,
					message: response.message || "Error al iniciar el scraping",
				};
			} catch (err) {
				console.error("Error al cargar más trabajos:", err);
				return {
					success: false,
					message:
						err.response?.data?.message ||
						"Error al conectar con el servidor de scraping",
				};
			}
		},
		[fetchJobs, fetchStats],
	); // ✅ Solo funciones estables

	// ✅ CORREGIDO - Aplicar filtros SIN BUCLES y normalizando limit
	const applyFilters = useCallback(
		(newFilters) => {
			setFilters((prevFilters) => {
				const merged = { ...prevFilters, ...newFilters };
				const updatedFilters = {
					...merged,
					page: newFilters.page || 1,
					limit: Math.min(Number(merged.limit) || SAFE_LIMIT, MAX_LIMIT), // ✅ clamp
					offset: 0,
				};

				setTimeout(() => {
					fetchJobs(updatedFilters);
				}, 0);

				return updatedFilters;
			});

			setCurrentPage(newFilters.page || 1);
		},
		[fetchJobs],
	);

	// ✅ CORREGIDO - Cambiar página SIN BUCLES
	const changePage = useCallback(
		(page) => {
			// Usar función callback para evitar dependencia de 'filters'
			setFilters((prevFilters) => {
				const newOffset = (page - 1) * prevFilters.limit;
				const updatedFilters = {
					...prevFilters,
					page: page,
					offset: newOffset,
				};

				// Llamar fetchJobs con los nuevos filtros
				setTimeout(() => {
					fetchJobs(updatedFilters);
				}, 0);

				return updatedFilters;
			});

			setCurrentPage(page);
		},
		[fetchJobs],
	); // ✅ Solo fetchJobs como dependencia

	// ✅ Nueva función para cambiar límite de items por página
	const changeLimit = useCallback(
		(newLimit) => {
			setFilters((prevFilters) => {
				const updatedFilters = {
					...prevFilters,
					limit: newLimit,
					page: 1, // Reset a primera página
					offset: 0,
				};

				setTimeout(() => {
					fetchJobs(updatedFilters);
				}, 0);

				return updatedFilters;
			});

			setCurrentPage(1);
		},
		[fetchJobs],
	);

	// ✅ CORREGIDO - Limpiar filtros SIN BUCLES
	const clearFilters = useCallback(() => {
		const clearedFilters = {
			search: "",
			profession: "",
			location: "",
			company: "",
			remote: "", // ✅
			salary: "", // ✅
			experience: "", // ✅
			contractType: "", // ✅
			page: 1,
			limit: 15,
			offset: 0,
		};

		setFilters(clearedFilters);
		setCurrentPage(1);

		// Llamar fetchJobs con filtros limpios
		setTimeout(() => {
			fetchJobs(clearedFilters);
		}, 0);
	}, [fetchJobs]); // ✅ Solo fetchJobs como dependencia

	// ✅ CORREGIDO - Inicialización SIN BUCLES INFINITOS
	useEffect(() => {
		let isMounted = true;

		const initializeData = async () => {
			if (!isMounted) return;

			try {
				// Cargar solo lo esencial para mostrar la página
				await Promise.all([
					fetchProfessions(),
					// fetchStats() - Cargar bajo demanda
				]);

				// Cargar trabajos iniciales
				if (isMounted) {
					const initialFilters = {
						search: "",
						profession: "",
						location: "",
						company: "",
						remote: "",
						salary: "",
						experience: "",
						contractType: "",
						page: 1,
						limit: 15,
						offset: 0,
					};
					await fetchJobs(initialFilters);
				}

				// Cargar stats en segundo plano (no bloqueante)
				if (isMounted) {
					fetchStats();
				}
			} catch (error) {
				console.error("Error inicializando datos:", error);
				if (isMounted) {
					setError("Error al inicializar la aplicación");
				}
			}
		};

		initializeData();

		return () => {
			isMounted = false;
		};
	}, [fetchProfessions, fetchStats, fetchJobs]); // ✅ Quitado fetchConnectionStatus

	return {
		// Datos
		jobs: Array.isArray(jobs) ? jobs : [],
		professions: Array.isArray(professions) ? professions : [],
		stats,
		connectionStatus,

		// Estados
		loading,
		error,
		filters,
		totalJobs,
		currentPage,

		// ✅ Acciones
		applyFilters,
		changePage,
		changeLimit, // ✅ Nueva función
		clearFilters,
		loadMoreJobs,
	};
};

// ✅ Límite por defecto y tope de seguridad
const SAFE_LIMIT = 15;
const MAX_LIMIT = 100;
