import { lazy } from 'react'
import { createBrowserRouter, Navigate, RouterProvider } from 'react-router-dom'
import { AppLayout } from './components/layout/AppLayout'
import HomePage from './pages/HomePage'
import RouteErrorPage from './pages/RouteErrorPage'
import { SUBJECTS } from './data/experiments'
import { gradePath, gradesFor } from './data/grades'

const SubjectPage = lazy(() => import('./pages/SubjectPage'))
const ExperimentRoute = lazy(() => import('./pages/ExperimentRoute'))
const Grade7LessonPage = lazy(() => import('./pages/Grade7LessonPage'))
const EquipmentPage = lazy(() => import('./pages/EquipmentPage'))
const AboutPage = lazy(() => import('./pages/AboutPage'))
const ImpactPage = lazy(() => import('./pages/ImpactPage'))
const AccountPage = lazy(() => import('./pages/AccountPage'))
const LoginPage = lazy(() => import('./pages/LoginPage'))
const SignupPage = lazy(() => import('./pages/SignupPage'))
const TeacherRemotePage = lazy(() => import('./pages/TeacherRemotePage'))
const StudentRemotePage = lazy(() => import('./pages/StudentRemotePage'))
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'))

const router = createBrowserRouter([
  {
    element: <AppLayout />,
    // Render errors and failed lazy-chunk loads land here instead of React Router's developer screen.
    errorElement: <RouteErrorPage />,
    children: [
      { path: '/', element: <HomePage /> },
      { path: '/physics', element: <SubjectPage subject="physics" /> },
      ...SUBJECTS.flatMap((subject) => gradesFor(subject).map((grade) => ({ path: gradePath(subject, grade), element: <SubjectPage subject={subject} tab="grade" grade={grade} /> }))),
      { path: '/chemistry/grade-7/:lesson', element: <Grade7LessonPage /> },
      { path: '/physics/lab', element: <SubjectPage subject="physics" tab="lab" /> },
      { path: '/physics/:id', element: <ExperimentRoute subject="physics" /> },
      { path: '/chemistry', element: <SubjectPage subject="chemistry" /> },
      { path: '/chemistry/lab', element: <SubjectPage subject="chemistry" tab="lab" /> },
      // The old "Lab equipment" tab grew into the Virtual Laboratory.
      { path: '/chemistry/items', element: <Navigate to="/chemistry/lab" replace /> },
      { path: '/chemistry/:id', element: <ExperimentRoute subject="chemistry" /> },
      { path: '/biology', element: <SubjectPage subject="biology" /> },
      { path: '/biology/:id', element: <ExperimentRoute subject="biology" /> },
      { path: '/equipment', element: <EquipmentPage /> },
      { path: '/about', element: <AboutPage /> },
      { path: '/impact', element: <ImpactPage /> },
      { path: '/account', element: <AccountPage /> },
      { path: '/login', element: <LoginPage /> },
      { path: '/signup', element: <SignupPage /> },
      { path: '/teacher/remote', element: <TeacherRemotePage /> },
      { path: '/student/remote', element: <StudentRemotePage /> },
      { path: '/student/remote/:code', element: <StudentRemotePage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
])

export default function App() {
  return <RouterProvider router={router} />
}
