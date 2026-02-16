import { buildError } from "../../domain/jobErrors.js";
import { validateJobPayload, validateJobFilters } from "../../domain/jobValidation.js";

const SESSION_PREFIX = "Session ";

const extractSessionId = (req) => {
	const header = req.headers.authorization || "";
	if (!header.startsWith(SESSION_PREFIX)) {
		return null;
	}
	return header.slice(SESSION_PREFIX.length).trim();
};

export const buildJobController = (jobService, sessionRepository) => {
	const getSession = async (req) => {
		const sessionId = extractSessionId(req);
		if (!sessionId) {
			return { error: buildError("SESSION_REQUIRED") };
		}
		const session = await sessionRepository.findBySessionId(sessionId);
		if (!session || session.revocado || session.expiraEn < new Date()) {
			return { error: buildError("SESSION_INVALID") };
		}
		return { session };
	};

	const list = async (req, res) => {
		const filters = parseFilters(req.query);
		const validation = validateJobFilters(filters);
		if (validation) {
			const error = buildError("INVALID_PAYLOAD", validation);
			return res.status(error.httpStatus).json({ error });
		}
		const pagination = parsePagination(req.query);
		const result = await jobService.list(filters, pagination);
		return res.status(200).json({
			items: result.items,
			pagination: {
				total: result.total,
				page: pagination.page,
				limit: pagination.limit,
			},
		});
	};

	const getById = async (req, res) => {
		const job = await jobService.getById(req.params.id);
		if (!job) {
			const error = buildError("JOB_NOT_FOUND");
			return res.status(error.httpStatus).json({ error });
		}
		return res.status(200).json({ job });
	};

	const create = async (req, res) => {
		const auth = await getSession(req);
		if (auth.error) {
			return res.status(auth.error.httpStatus).json({ error: auth.error });
		}
		const validation = validateJobPayload(req.body);
		if (validation) {
			const error = buildError("INVALID_PAYLOAD", validation);
			return res.status(error.httpStatus).json({ error });
		}
		const payload = mapPayload(req.body, true);
		const job = await jobService.create(payload);
		return res.status(201).json({ job });
	};

	const update = async (req, res) => {
		const auth = await getSession(req);
		if (auth.error) {
			return res.status(auth.error.httpStatus).json({ error: auth.error });
		}
		const validation = validateJobPayload(req.body);
		if (validation) {
			const error = buildError("INVALID_PAYLOAD", validation);
			return res.status(error.httpStatus).json({ error });
		}
		const existing = await jobService.getById(req.params.id);
		if (!existing) {
			const error = buildError("JOB_NOT_FOUND");
			return res.status(error.httpStatus).json({ error });
		}
		const payload = mapPayload(req.body, false);
		const job = await jobService.update(req.params.id, payload);
		return res.status(200).json({ job });
	};

	const remove = async (req, res) => {
		const auth = await getSession(req);
		if (auth.error) {
			return res.status(auth.error.httpStatus).json({ error: auth.error });
		}
		const existing = await jobService.getById(req.params.id);
		if (!existing) {
			const error = buildError("JOB_NOT_FOUND");
			return res.status(error.httpStatus).json({ error });
		}
		await jobService.delete(req.params.id);
		return res.status(200).json({ ok: true });
	};

	return { list, getById, create, update, remove };
};

const parseFilters = (query) => ({
	search: query.search?.trim() || null,
	empresa: query.empresa?.trim() || null,
	ubicacion: query.ubicacion?.trim() || null,
	modalidad: query.modalidad?.trim() || null,
	fuente: query.fuente?.trim() || null,
	activo: query.activo !== undefined ? query.activo === "true" : undefined,
	salarioMin: query.salarioMin ? Number(query.salarioMin) : null,
	salarioMax: query.salarioMax ? Number(query.salarioMax) : null,
});

const parsePagination = (query) => {
	const page = Math.max(Number(query.page) || 1, 1);
	const limit = Math.min(Math.max(Number(query.limit) || 20, 1), 100);
	return {
		page,
		limit,
		skip: (page - 1) * limit,
		take: limit,
		sortOrder: query.sortOrder === "asc" ? "asc" : "desc",
	};
};

const mapPayload = (payload, isCreate) => ({
	titulo: payload.titulo,
	descripcion: payload.descripcion,
	empresa: payload.empresa,
	ubicacion: payload.ubicacion ?? null,
	modalidad: payload.modalidad ?? null,
	salarioMin:
		payload.salarioMin !== undefined ? Number(payload.salarioMin) : null,
	salarioMax:
		payload.salarioMax !== undefined ? Number(payload.salarioMax) : null,
	requisitos: payload.requisitos ?? null,
	habilidadesClave: payload.habilidadesClave ?? null,
	fuente: payload.fuente ?? null,
	urlOriginal: payload.urlOriginal ?? null,
	scrapingId: payload.scrapingId ?? null,
	activo: payload.activo ?? true,
	fechaCreacion: isCreate ? new Date() : undefined,
	actualizadoEn: new Date(),
});
