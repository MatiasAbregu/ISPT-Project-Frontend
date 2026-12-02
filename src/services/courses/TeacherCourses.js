import api from "../api";

class TeacherCoursesService {

    //GET
    getCourses(teacherId) {
        return api.get(`/teacher-courses/${teacherId}`);
    }

    getAttendanceCourses() {
        return api.get('/teacher-courses/attendance/courses');
    }

    getStudents(divisionId) {
        return api.get(`/teacher-courses/${divisionId}/students`);
    }

    getFileDivisionObservation(fileDivisionId) {
        return api.get(`/teacher-courses/students/${fileDivisionId}/observation`);
    }

    updateFileDivisionObservation(data) {
        return api.put('/teacher-courses/students/observation', data);
    }

    getSchedules(divisionId) {
        return api.get(`/teacher-courses/schedules/${divisionId}`);
    }

    closeDivision(divisionId) {
        return api.post(`/teacher-courses/${divisionId}/close`);
    }

    getAttendanceDays(divisionId) {
        return api.get(`/teacher-courses/attendance/${divisionId}`);
    }

    getAttendanceCourseStatus(divisionId) {
        return api.get(`/teacher-courses/attendance/${divisionId}/status`);
    }

    createAttendanceDay(divisionId, date) {
        return api.post(`/teacher-courses/attendance/${divisionId}/today`, null, { params: { date } });
    }

    deleteAttendanceDay(dayId) {
        return api.delete(`/teacher-courses/attendance/day/${dayId}`);
    }

    getDailyAttendance(dayId) {
        return api.get(`/teacher-courses/attendance/day/${dayId}`);
    }

    updateDailyAttendance(dayId, attendances) {
        return api.put(`/teacher-courses/attendance/day/${dayId}`, attendances);
    }

    //POST


    //PUT

}

export default new TeacherCoursesService();
