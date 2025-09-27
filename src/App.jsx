// App.jsx

import React from 'react';
import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import NavBar from './components/sideBar/SideBar';
import Register from './components/register/register';
import Login from './components/login/login';
import StudentDashboard from './components/student dashboard/studentDashboard';
import AdminDashboard from './components/admin dashboard/adminDashboard';
import InstructorDashboard from './components/instructor dashboard/instructorDashboard';
import AccountantDashboard from './components/accountant dashboard/accountantDashboard';
import ProtectedRoute from './components/ProtectedRoute';
import StudentCourse from './components/course/course';
import RegisterCourse from './components/register course/register-course';
import PendingPayments from './components/confirm payments/confirm';
import Home from './components/home/home';
import StudentSessionsList from './components/student dashboard/SessionsList';
import EducationalVideo from './components/student dashboard/sessiondetails';
import Unauthorized from './components/Unauthorized';
import CreateTeacherForm from './components/admin dashboard/CreateTeacherForm';
import CreateSupervisorForm from './components/admin dashboard/CreateSupervisorForm';
import CreateAssistantForm from './components/admin dashboard/CreateAssistantForm';
import CreateAccountantForm from './components/admin dashboard/CreateAccountantForm';
import CreateSessionForm from './components/admin dashboard/create session/CreateSessionForm';
import AssistantDashboard from './components/assistant dashboard/AssistantDashboard';
// import HomeworkForm from './components/admin dashboard/create objects/createhm';
import HomeworkManager from './components/admin dashboard/create objects/createhm';
import StudentHomeworksList from './components/student dashboard/listhomeworks';
import SubmitHomeworkPage from './components/student dashboard/submithomework';
import SupervisorDashboard from './components/supervisordashboard/supervisordashboard';
import GroupManager from './components/supervisordashboard/creategroupe';
import AssistantSubmissions from './components/assistant dashboard/assistant submition';
import CorrectHSComponent from './components/assistant dashboard/correcths';
import ListReviwes from './components/supervisordashboard/listreviweshs';
import SupervisorReviewComponent from './components/supervisordashboard/reviwehs';
import SubmitSectionPage from './components/student dashboard/submitsection';
import ExamManager from './components/admin dashboard/create objects/createexam';
import StudentExamsList from './components/student dashboard/listExams';
import SubmitExamPage from './components/student dashboard/submitExams';
import ParentStudentDashboard from './components/parent dashboard/parentDashboard';
const router = createBrowserRouter([
    {
        path: '/',
        element: <NavBar />,
        children: [
            { path: 'register', element: <Register /> },
            { path: 'login', element: <Login /> },
            { path: '', element: <Home /> },
            { path: 'unauthorized', element: <Unauthorized /> },

            // student======================
            {
                path: 'student-dashboard',
                element: (
                    <ProtectedRoute allowedRoles={['student']}>
                        <StudentDashboard />
                    </ProtectedRoute>
                ),
            },
            {
                path: 'sessions',
                element: (
                    <ProtectedRoute allowedRoles={['student']}>
                        <StudentSessionsList />
                    </ProtectedRoute>
                ),
            },
            {
                path: 'session/:sessionId',
                element: (
                    <ProtectedRoute allowedRoles={['student']}>
                        <EducationalVideo />
                    </ProtectedRoute>
                ),
            },
            {
                path: 'student/exams',
                element: (
                    <ProtectedRoute allowedRoles={['student']}>
                        <StudentExamsList />
                    </ProtectedRoute>
                ),
            },
            {
                path: 'student/homeworks',
                element: (
                    <ProtectedRoute allowedRoles={['student']}>
                        <StudentHomeworksList />
                    </ProtectedRoute>
                ),
            },
            {
                path: 'student/submit-exam/:examId',
                element: (
                    <ProtectedRoute allowedRoles={['student']}>
                        <SubmitExamPage />
                    </ProtectedRoute>
                ),
            },
            {
                path: 'student/submit-homework/:sessionId',
                element: (
                    <ProtectedRoute allowedRoles={['student']}>
                        <SubmitHomeworkPage />
                    </ProtectedRoute>
                ),
            },
            {
                path: 'student/submit-section/:sessionId',
                element: (
                    <ProtectedRoute allowedRoles={['student']}>
                        <SubmitSectionPage />
                    </ProtectedRoute>
                ),
            },
                //parent data=========================================
                {
                    path: 'parent-dashboard',
                    element: (
                        <ProtectedRoute allowedRoles={['parent']}>
                            < ParentStudentDashboard />
                        </ProtectedRoute>
                    ),
                },
            //  managers===========================================
            {
                path: 'admin-dashboard',
                element: (
                    < ProtectedRoute allowedRoles={['admin']}>
                        <AdminDashboard />
                    </ProtectedRoute>
                ),
            },
            {
                path: 'assistant-dashboard',
                element: (
                    <ProtectedRoute allowedRoles={['assistant']}>
                        <AssistantDashboard />
                    </ProtectedRoute>
                ),
            },
            {
                path: 'create-teacher',
                element: (
                    <ProtectedRoute allowedRoles={['admin']}>
                        <CreateTeacherForm />
                    </ProtectedRoute>
                ),
            },
            {
                path: 'create-supervisor',
                element: (
                    <ProtectedRoute allowedRoles={['admin']}>
                        <CreateSupervisorForm />
                    </ProtectedRoute>
                ),
            },
            {
                path: 'create-assistant',
                element: (
                    < ProtectedRoute allowedRoles={['admin']}>
                        <CreateAssistantForm />
                    </ProtectedRoute>
                ),
            },
            {
                path: 'create-accountant',
                element: (
                    <ProtectedRoute allowedRoles={['admin']}>
                        <CreateAccountantForm />
                    </ProtectedRoute>
                ),
            },
            {
                path: 'assistant/submissions',
                element: (
                    <ProtectedRoute allowedRoles={['assistant']}>
                        <AssistantSubmissions />
                    </ProtectedRoute>
                ),
            },
            //  section and homework ======================
            {
                path: 'correct-hs-submission/:submissionId',
                element: (
                    <ProtectedRoute allowedRoles={['assistant']}>
                        <CorrectHSComponent />
                    </ProtectedRoute>
                ),
            },

            // teacher =================================== 
            {
                path: 'instructor-dashboard',
                element: (
                    <ProtectedRoute allowedRoles={['instructor']}>
                        <InstructorDashboard />
                    </ProtectedRoute>
                ),
            },
            {
                path: 'create-session',
                element: (
                    <ProtectedRoute allowedRoles={['instructor', 'admin']}>
                        <CreateSessionForm />
                    </ProtectedRoute>
                ),
            },
            {
                path: 'exam-manager',
                element: (
                    <ProtectedRoute allowedRoles={['instructor', 'admin']}>
                        <ExamManager />
                    </ProtectedRoute>
                ),
            },
            {
                path: 'create-homework',
                element: (
                    <ProtectedRoute allowedRoles={['instructor', 'admin']}>
                        <HomeworkManager />
                    </ProtectedRoute>
                ),
            },

            //  accountant =============================== 
            {
                path: 'accountant-dashboard',
                element: (
                    <ProtectedRoute allowedRoles={['accountant']}>
                        <AccountantDashboard />
                    </ProtectedRoute>
                ),
            },
            {
                path: 'confirm-payments',
                element: (
                    <ProtectedRoute allowedRoles={['accountant']}>
                        <PendingPayments />
                    </ProtectedRoute>
                ),
            },

            //  super ======================
            {
                path: 'supervisor-dashboard',
                element: (
                    <ProtectedRoute allowedRoles={['supervisor']}>
                        <SupervisorDashboard />
                    </ProtectedRoute>
                ),
            },
            {
                path: 'list-reviwes-hs',
                element: (
                    <ProtectedRoute allowedRoles={['supervisor']}>
                        <ListReviwes />
                    </ProtectedRoute>
                ),
            },
            {
                path: 'supervisors/review/:submissionId',
                element: (
                    <ProtectedRoute allowedRoles={['supervisor']}>
                        <SupervisorReviewComponent />
                    </ProtectedRoute>
                ),
            },
            {
                path: 'supervisor/group-manager',
                element: (
                    <ProtectedRoute allowedRoles={['supervisor']}>
                        <GroupManager />
                    </ProtectedRoute>
                ),
            },
        ],
    },
]);

export default function App() {
    return <RouterProvider router={router} />;
}