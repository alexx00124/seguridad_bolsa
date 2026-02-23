import axios from "axios";
import { buildError } from "../../domain/gatewayErrors.js";

export const createClient = (baseURL) =>
	axios.create({
		baseURL,
		timeout: 15000,
	});

export const forwardRequest = async ({ client, req, path, extraHeaders = {} }) => {
	const { method, headers, query, body } = req;
	try {
		const response = await client.request({
			url: path,
			method,
			headers: {
				Authorization: headers.authorization || "",
				"user-agent": headers["user-agent"] || "",
				"x-forwarded-for": headers["x-forwarded-for"] || "",
				...extraHeaders,
			},
			params: query,
			data: body,
			validateStatus: () => true,
		});

		return {
			status: response.status,
			data: response.data,
		};
	} catch (error) {
		const status = error.response?.status || 502;
		const data =
			error.response?.data ||
			({ error: buildError("UPSTREAM_UNAVAILABLE", { service: client.defaults.baseURL }) });
		return { status, data };
	}
};
