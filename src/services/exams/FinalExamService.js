import api from "../api";

class FinalExamService {

    //GET
    async getAll() {
        return api.get(`/final-exams`);
    }

    async getFinalExamById(id) {
        return api.get(`/final-exams/${id}`);
    }

    async getRegisteredStudents(id) {
        return api.get(`/final-exams/${id}/students`);
    }

    async saveStudentGrade(finalExamId, fileDivisionId, grade) {
        return api.put(`/final-exams/${finalExamId}/students/${fileDivisionId}/grade`, { grade });
    }

    //POST
    async create(data) {
        return api.post(`/final-exams`, data);
    }

    //PUT
    async updateExam(data) {
        return api.put(`/final-exams`, data);
    }

    //DELETE
    async deleteExam(id) {
        return api.delete(`/final-exams/${id}`);
    }

    async getStudentOptions(fileDivisionId) {
        return api.get(`/final-exams/student/file-division/${fileDivisionId}`);
    }

    async registerStudent(finalExamId, fileDivisionId) {
        return api.post(`/final-exams/${finalExamId}/registrations/file-division/${fileDivisionId}`);
    }

    async cancelStudentRegistration(finalExamId, fileDivisionId) {
        return api.delete(`/final-exams/${finalExamId}/registrations/file-division/${fileDivisionId}`);
    }
}

export default new FinalExamService();
