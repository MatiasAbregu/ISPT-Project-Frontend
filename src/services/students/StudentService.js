import api from "../api";

class StudentService {

    // GET
    getAllStudents() {
        return api.get("/students");
    }

    getStudentById(id) {
        return api.get(`/students/${id}`)
    }

    getCoursesByFileId(fileId) {
        return api.get(`/student-courses/student-files/${fileId}/courses`);
    }

    extendRegularity(fileDivisionId, newExpirationDate) {
        return api.put(`/student-courses/file-divisions/${fileDivisionId}/regularity`, { newExpirationDate });
    }

    getMySubjects() {
        return api.get("/student-courses/my-subjects");
    }

    getMySubjectEvaluations(fileDivisionId) {
        return api.get(`/student-courses/my-subjects/${fileDivisionId}/evaluations`);
    }

    getMySubjectAttendance(fileDivisionId) {
        return api.get(`/student-courses/my-subjects/${fileDivisionId}/attendance`);
    }

    getStudentsBySchoolYearId(schoolYearId) {
        return api.get(`/students/school-year/${schoolYearId}`)
    }

    getStudentsInDanger() {
        return api.get('/students/in-danger');
    }

    updateStudentRiskStatus(fileDivisionId, fileCurriculumId, status) {
        return api.put('/students/in-danger/status', { fileDivisionId, fileCurriculumId, status });
    }

    // POST
    createStudent(data) {
        return api.post("/students", data);
    }

    addPersonInStudent(data) {
        return api.post("/students/add-with-cuil", data);
    }

    importExcel(formData) {
        return api.post("/students/import-excel", formData, {
            headers: {
                "Content-Type": "multipart/form-data"
            },
        });
    }
    // PUT
    updateStudent(data) {
        return api.put("/students", data);
    }

}

export default new StudentService();
