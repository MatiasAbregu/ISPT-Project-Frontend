import { useContext, useEffect } from 'react'
import './Global.css'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { Login } from './pages/Login'
import { Students } from './pages/students/Students'
import { Careers } from './pages/careers/Careers'
import { Teachers } from './pages/teachers/Teachers'
import { Curriculum } from './pages/careers/Curriculum'
import { Subjects } from './pages/careers/Subjects'
import { Correlatives } from './pages/careers/Correlatives'
import { Courses } from './pages/courses/Courses'
import { CourseDetail } from './pages/courses/CourseDetail'
import { CourseGrades } from './pages/courses/CourseGrades'
import { CourseEvaluations } from './pages/courses/CourseEvaluations'
import { CourseAttendance } from './pages/courses/CourseAttendance'
import { DailyAttendance } from './pages/courses/DailyAttendance'
import { Positions } from './pages/positions/Positions'
import { ExamDates } from './pages/exams/ExamDates'
import { ExamGrades } from './pages/exams/ExamGrades'
import { IEFIDivision } from './pages/exams/IEFIDivision'
import { Enrollments } from './pages/enrollments/Enrollments'
import { StudentSubjects } from './pages/studentSubjects/StudentSubjects'
import { StudentEvaluations } from './pages/studentSubjects/StudentEvaluations'
import { Assignations } from './pages/teachers/Assignations'
import { EnrollmentSubjects } from './pages/enrollments/EnrollmentSubjects'
import { ExamRegistrations } from './pages/studentExams/ExamRegistrations'
import { StudentExamDate } from './pages/studentExams/StudentExamDate'
import { StudentsInDanger } from './pages/students-in-danger/StudentsInDanger'
import { StudentRiskDetail } from './pages/students-in-danger/StudentRiskDetail'
import { Attendance } from './pages/attendance/Attendance'
import { SchoolYear } from './pages/schoolYear/SchoolYear'
import { SchoolYearSubjects } from './pages/schoolYear/SchoolYearSubjects'
import { SchoolYearSections } from './pages/schoolYear/SchoolYearSections'
import { InscriptionRequests } from './pages/schoolYear/InscriptionRequests'
import { InscriptionRequestDetail } from './pages/schoolYear/InscriptionRequestDetail'
import { SectionStudents } from './pages/schoolYear/SectionStudents'
import { Commissions } from './pages/careers/Commissions'
import { ScheduleTemplates } from './pages/careers/ScheduleTemplates'
import { StudentSections } from './pages/students/StudentSections'
import { SectionSchedules } from './pages/schoolYear/SectionSchedules'
import { ProtectedRoute } from './components/ProtectedRoute'
import { UserContext } from './context/UserProvider'
import { injectAuthFunctions } from './services/api'
import { Toaster } from 'react-hot-toast'
import { News } from './pages/news/News'
import { FilterProvider } from './context/FilterProvider'
import { NotFound } from './pages/NotFound'

function App() {
  const { getToken, refreshToken } = useContext(UserContext);

  useEffect(() => {
    injectAuthFunctions(getToken, refreshToken);
  }, [getToken, refreshToken]);

  return (
    <BrowserRouter>
      <FilterProvider>
        <Toaster position='bottom-right' reverseOrder={false} toastOptions={{ duration: 5000, style: { fontFamily: "Teachers" } }} />

        <Routes>

        <Route path="/" element={<Login />} />
        <Route element={<ProtectedRoute />}>
          <Route path='/inicio' element={<Navigate to="/novedades" replace />} />
          <Route path='/estudiantes' element={<Students />} />
          <Route path='/novedades' element={<News />} />

        <Route path='/estudiantes/:id/espacios-curriculares' element={<StudentSections />} />

        <Route path='/inscripciones-carreras' element={<Enrollments />} />
        <Route path='/inscripciones-carreras/:curriculumId/espacios-curriculares/:schoolYearNumber' element={<EnrollmentSubjects />} />
        <Route path='/mis-espacios-curriculares' element={<StudentSubjects />} />
        <Route path='/mis-espacios-curriculares/:id/evaluaciones' element={<StudentEvaluations />} />
        <Route path='/mis-espacios-curriculares/:id/iefi' element={<IEFIDivision />} />

        <Route path='/inscripciones-examenes' element={<ExamRegistrations />} />
        <Route path='/inscripciones-examenes/:id/fechas' element={<StudentExamDate />} />

        <Route path='/cargos' element={<Positions />} />

        <Route path='/ciclos-lectivos' element={<SchoolYear />} />
        <Route path='/:ciclosLectivosSlug/:id/solicitudes-inscripcion' element={<InscriptionRequests />} />
        <Route path='/:ciclosLectivosSlug/:id/solicitudes-inscripcion/estudiante/:fileCurriculumId' element={<InscriptionRequestDetail />} />
        <Route path='/:ciclosLectivosSlug/:id/espacios-curriculares' element={<SchoolYearSubjects />} />
        <Route path='/:ciclosLectivosSlug/:id/:espaciosCurricularesSlug/:idSubject/divisiones' element={<SchoolYearSections />} />
        <Route path='/:ciclosLectivosSlug/:id/:espaciosCurricularesSlug/:idSubject/:divisionesSlug/:idSection/estudiantes' element={<SectionStudents />} />
        <Route path='/:ciclosLectivosSlug/:id/:espaciosCurricularesSlug/:idSubject/:divisionesSlug/:idSection/horarios' element={<SectionSchedules />} />
        <Route path='/:ciclosLectivosSlug/:id/:espaciosCurricularesSlug/:idSubject/:divisionesSlug/:idSection/iefi' element={<IEFIDivision />} />

        <Route path='/estudiantes-en-riesgo' element={<StudentsInDanger />} />
        <Route path='/estudiantes-en-riesgo/:personId' element={<StudentRiskDetail />} />

        <Route path='/carreras' element={<Careers />} />
        <Route path='/:carreraSlug/:id/plan-de-estudio' element={<Curriculum />} />
        <Route path='/:carreraSlug/:id/:planDeEstudioSlug/:idCurriculum/espacios-curriculares' element={<Subjects />} />
        <Route path='/:carreraSlug/:id/:planDeEstudioSlug/:idCurriculum/:espacioCurricularSlug/:idSubject/divisiones'
          element={<Commissions />} />
        <Route path='/:carreraSlug/:id/:planDeEstudioSlug/:idCurriculum/:espacioCurricularSlug/:idSubject/:divisionSlug/:idCommission/horarios'
          element={<ScheduleTemplates />} />
        <Route path='/:carreraSlug/:id/:planDeEstudioSlug/:idCurriculum/:espacioCurricularSlug/:idSubject/:divisionSlug/:idCommission/asignaciones' element={<Assignations />} />
        <Route path='/:carreraSlug/:id/:planDeEstudioSlug/:idCurriculum/:espacioCurricularSlug/:idSubject/correlativas' element={<Correlatives />} />

        <Route path='/docentes' element={<Teachers />} />
        <Route path='/cursos' element={<Courses />} />
        <Route path='/cursos/:id/estudiantes' element={<CourseDetail />} />
        <Route path='/cursos/:id/alumnos' element={<CourseDetail />} />
        <Route path='/cursos/:id/evaluaciones' element={<CourseEvaluations />} />
        <Route path='/cursos/:id/evaluaciones/:evaluationId/notas' element={<CourseGrades />} />
        <Route path='/cursos/:id/asistencia' element={<CourseAttendance />} />
        <Route path='/cursos/:cursoId/asistencia/:fecha' element={<DailyAttendance />} />

        <Route path='/mesas-examen' element={<ExamDates />} />
        <Route path='/mesas-examen/:id/notas' element={<ExamGrades />} />
        <Route path='/cursos/:id/iefi' element={<IEFIDivision />} />

        <Route path='/asistencias-cursos' element={<Attendance />} />
        <Route path='/asistencias-cursos/:id/asistencia' element={<CourseAttendance />} />
        <Route path='/asistencias-cursos/:id/asistencia/:fecha' element={<DailyAttendance />} />
        <Route path='*' element={<NotFound />} />
        </Route>
        </Routes>
      </FilterProvider>
    </BrowserRouter>
  )
}

export default App
