import apiClient from '../utils/apiClient';

class DataAPI {
  async getDocumentType() {
    try {
      const response = await apiClient.get("/document-types");

      if (response.status === 200) {
        // Asegurarse de que los datos son un array
        return Array.isArray(response.data) ? response.data : (response.data?.data ?? []);
      }

      return [{ nombre: "the document types aren't available" }];
    } catch (error) {
      console.error("Error fetching document types:", error);
      return [{ nombre: "Error with API request in document types" }];
    }
  }

  async getCountries() {
    try {
      const response = await apiClient.get("/countries");

      if (response.status === 200) {
        // Asegurarse de que los datos son un array
        return Array.isArray(response.data) ? response.data : (response.data?.data ?? []);
      }

      return [{ nombre: "the countries aren't available" }];
    } catch (error) {
      console.error("Error fetching countries:", error);
      return [{ nombre: "Error with API request in countries" }];
    }
  }

  async getCities() {
    try {
      const response = await apiClient.get("/cities");

      if (response.status === 200) {
        // Asegurarse de que los datos son un array
        return Array.isArray(response.data) ? response.data : (response.data?.data ?? []);
      }

      return [{ nombre: "the cities aren't available" }];
    } catch (error) {
      console.error("Error fetching cities:", error);
      return [{ nombre: "Error with API request in cities" }];
    }
  }
}

export const dataAPI = new DataAPI();