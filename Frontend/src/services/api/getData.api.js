import apiClient from "../utils/apiClient";

class DataAPI {
	async getDocumentType() {
		try {
			const response = await apiClient.get("/auth/Get/DocumentTypes");

			if (response.status === 200) {
				// Asegurarse de que los datos son un array
				const data = Array.isArray(response.data)
					? response.data
					: (response.data?.data ?? []);

				return data.map((item) => ({
					...item,
					nombre: item.nombre ?? item.name,
				}));
			}

			return [{ nombre: "the document types aren't available" }];
		} catch (error) {
			console.error("Error fetching document types:", error);
			return [{ nombre: "Error with API request in document types" }];
		}
	}

	async getCountries() {
		try {
			const response = await apiClient.get("/auth/Get/Countries");

			if (response.status === 200) {
				// Asegurarse de que los datos son un array
				const data = Array.isArray(response.data)
					? response.data
					: (response.data?.data ?? []);

				return data.map((item) => ({
					...item,
					nombre: item.nombre ?? item.name,
				}));
			}

			return [{ nombre: "the countries aren't available" }];
		} catch (error) {
			console.error("Error fetching countries:", error);
			return [{ nombre: "Error with API request in countries" }];
		}
	}

	async getCities() {
		try {
			const response = await apiClient.get("/auth/Get/Cities");

			if (response.status === 200) {
				// Asegurarse de que los datos son un array
				const data = Array.isArray(response.data)
					? response.data
					: (response.data?.data ?? []);

				return data.map((item) => ({
					...item,
					nombre: item.nombre ?? item.name,
				}));
			}

			return [{ nombre: "the cities aren't available" }];
		} catch (error) {
			console.error("Error fetching cities:", error);
			return [{ nombre: "Error with API request in cities" }];
		}
	}
}

export const dataAPI = new DataAPI();
