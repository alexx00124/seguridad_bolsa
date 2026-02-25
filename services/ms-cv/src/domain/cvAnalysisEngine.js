const SCORE_MAX = 100;

const isBlank = (value) =>
	value === null || value === undefined || String(value).trim() === "";

const splitTokens = (value) =>
	String(value || "")
		.toLowerCase()
		.split(/[\n,;|]/g)
		.map((token) => token.trim())
		.filter(Boolean);

const unique = (items) => [...new Set(items)];

const inferCareerKeywords = (context) => {
	const text = String(context || "").toLowerCase();
	if (text.includes("sistema") || text.includes("software") || text.includes("desarroll")) {
		return [
			"javascript",
			"node.js",
			"react",
			"api rest",
			"git",
			"testing",
			"sql",
			"scrum",
		];
	}
	if (text.includes("industrial") || text.includes("procesos")) {
		return [
			"mejora continua",
			"lean",
			"indicadores",
			"gestion de calidad",
			"analisis de datos",
			"excel",
		];
	}
	if (text.includes("administr") || text.includes("negocios")) {
		return [
			"gestion de proyectos",
			"analisis financiero",
			"comunicacion",
			"excel",
			"planeacion",
			"liderazgo",
		];
	}
	return [
		"comunicacion",
		"trabajo en equipo",
		"resolucion de problemas",
		"gestion del tiempo",
		"aprendizaje continuo",
	];
};

const buildSectionResult = ({
	section,
	value,
	required = false,
	minLength = 0,
	recommendation,
	suggestedText = null,
}) => {
	const missing = [];
	const issues = [];
	const recommendations = [];
	let score = SCORE_MAX;

	if (required && isBlank(value)) {
		score -= 70;
		missing.push("campo_requerido");
		recommendations.push({
			priority: "high",
			title: `Completar seccion ${section}`,
			action: recommendation,
			suggestedText,
			mode: "replace",
		});
	}

	if (!isBlank(value) && minLength > 0 && String(value).trim().length < minLength) {
		score -= 30;
		issues.push("contenido_insuficiente");
		recommendations.push({
			priority: "medium",
			title: `Ampliar contenido en ${section}`,
			action: "Agrega mas detalle con resultados, logros o contexto relevante.",
			suggestedText,
			mode: "replace",
		});
	}

	return {
		section,
		score: clampScore(score),
		missing,
		issues,
		recommendations: uniqueRecommendations(recommendations),
	};
};

const uniqueRecommendations = (items) => {
	const seen = new Set();
	return items.filter((item) => {
		const key = `${item.title}-${item.action}`;
		if (seen.has(key)) {
			return false;
		}
		seen.add(key);
		return true;
	});
};

const clampScore = (value) => Math.max(0, Math.min(SCORE_MAX, Math.round(value)));

const summarizeQuality = (qualityScore) => {
	if (qualityScore >= 85) {
		return "excelente";
	}
	if (qualityScore >= 70) {
		return "bueno_mejorable";
	}
	if (qualityScore >= 50) {
		return "regular";
	}
	return "insuficiente";
};

export const analyzeCvRuleBased = (cv) => {
	const sections = [
		buildSectionResult({
			section: "professionalProfile",
			value: cv?.resumenProfesional,
			required: true,
			minLength: 120,
			recommendation:
				"Incluye propuesta de valor, stack o enfoque y 1-2 logros medibles.",
			suggestedText:
				"Estudiante/egresado orientado a resultados, con experiencia en proyectos academicos y practicos. Destaco por resolver problemas, trabajar en equipo y aportar valor medible en tiempos cortos.",
		}),
		buildSectionResult({
			section: "education",
			value: cv?.educacion,
			required: true,
			minLength: 80,
			recommendation:
				"Agrega programa, institucion, periodo y enfoque academico relevante.",
			suggestedText:
				"Programa: [nombre del programa]. Institucion: [universidad]. Periodo: [inicio-fin]. Enfoque: [lineas relevantes para vacantes objetivo].",
		}),
		buildSectionResult({
			section: "experience",
			value: cv?.experiencia,
			required: true,
			minLength: 120,
			recommendation:
				"Describe responsabilidades con verbos de accion y resultados cuantificables.",
			suggestedText:
				"- Implemente [actividad] logrando [resultado medible].\n- Optimice [proceso] reduciendo [indicador] en [porcentaje/tiempo].",
		}),
		buildSectionResult({
			section: "technicalSkills",
			value: cv?.habilidades,
			required: true,
			minLength: 20,
			recommendation:
				"Incluye herramientas, lenguajes o tecnologias concretas alineadas al perfil.",
			suggestedText: "JavaScript, Node.js, React, SQL, Git, API REST, Testing",
		}),
		buildSectionResult({
			section: "certifications",
			value: cv?.certificaciones,
			required: false,
			minLength: 20,
			recommendation:
				"Agrega certificaciones recientes y relevantes para mejorar visibilidad ATS.",
			suggestedText:
				"[Nombre certificacion] - [Entidad] - [Ano]. Competencias: [lista breve].",
		}),
	];

	const missingFieldCount = sections.reduce(
		(count, section) => count + section.missing.length,
		0,
	);
	const completenessScore = clampScore(
		((sections.length - missingFieldCount) / sections.length) * SCORE_MAX,
	);

	const sectionAverage =
		sections.reduce((sum, section) => sum + section.score, 0) / sections.length;
	const profileLength = String(cv?.resumenProfesional || "").trim().length;
	const qualityBonus = profileLength >= 180 ? 5 : 0;
	const qualityScore = clampScore(sectionAverage + qualityBonus);

	const context = [
		cv?.tituloProfesional,
		cv?.nivelEducativo,
		cv?.resumenProfesional,
		cv?.habilidades,
	]
		.filter(Boolean)
		.join(" ");
	const suggestedKeywords = inferCareerKeywords(context);
	const presentKeywords = splitTokens(cv?.habilidades);
	const normalizedPresent = unique(presentKeywords);
	const normalizedSuggested = unique(suggestedKeywords);
	const missingKeywords = normalizedSuggested.filter(
		(keyword) => !normalizedPresent.includes(keyword),
	);

	const extraction = {
		profile: cv?.resumenProfesional || null,
		education: cv?.educacion || null,
		experience: cv?.experiencia || null,
		skills: cv?.habilidades || null,
		certifications: cv?.certificaciones || null,
	};

	return {
		summary: {
			completenessScore,
			qualityScore,
			overallLabel: summarizeQuality(qualityScore),
		},
		extraction,
		sections,
		ats: {
			presentKeywords: normalizedPresent,
			missingKeywords,
			suggestedKeywords: normalizedSuggested,
		},
	};
};
