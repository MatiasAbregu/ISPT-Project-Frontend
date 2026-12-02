import api from "../api";

class IEFIService {
    async getAll() {
        return api.get(`/iefis`);
    }

    async getIEFIById(id) {
        return api.get(`/iefis/${id}`);
    }

    async create(data) {
        return api.post(`/iefis`, data);
    }

    async updateIEFI(data) {
        return api.put(`/iefis`, data);
    }

    async deleteIEFI(id) {
        return api.delete(`/iefis/${id}`);
    }

    async getDivisionStudents(divisionId) {
        return api.get(`/iefis/division/${divisionId}/students`);
    }

    async saveGrades(divisionId, registration) {
        return api.put(`/iefis/division/${divisionId}/grades`, registration);
    }

    async updateRegistrationData(divisionId, registration) {
        return api.put(`/iefis/division/${divisionId}/registration-data`, registration);
    }
}

export default new IEFIService();
