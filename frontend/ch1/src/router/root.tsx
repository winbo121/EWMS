import { createBrowserRouter, Navigate } from "react-router";

import { lazy, Suspense } from "react";
import BasicLayout from "../layouts/basicLayout";
import memberRouter from "./memberRouter";
import { requireLogin } from "../util/loginGuard";

const Loading = () => (
  <div className="card p-5 text-center text-secondary">
    <div className="spinner-border text-primary mb-3" role="status"></div>
    불러오는 중...
  </div>
)
const Main = lazy(() => import("../pages/mainPage"))
const About = lazy(() => import("../pages/aboutPage"))
const Dashboard = lazy(() => import("../pages/dashboardPage"))
const Projects = lazy(() => import("../pages/projectsPage"))
const ProjectDetail = lazy(() => import("../pages/projectDetailPage"))
const Tasks = lazy(() => import("../pages/tasksPage"))
const TaskDetail = lazy(() => import("../pages/taskDetailPage"))
const Approvals = lazy(() => import("../pages/approvalsPage"))
const Schedules = lazy(() => import("../pages/schedulesPage"))
const Meetings = lazy(() => import("../pages/meetingsPage"))
const Notifications = lazy(() => import("../pages/notificationsPage"))

const router = createBrowserRouter([
    {
        path: "/",
        Component: BasicLayout,
        children: [
            {
                index: true,
                element: <Suspense fallback={<Loading />}><Main /></Suspense>,
            },
            {
                path: "about",
                element: <Suspense fallback={<Loading />}><About /></Suspense>,
            },
            {
                path: "dashboard",
                loader: requireLogin,
                element: <Suspense fallback={<Loading />}><Dashboard /></Suspense>,
            },
            {
                path: "projects",
                loader: requireLogin,
                element: <Suspense fallback={<Loading />}><Projects /></Suspense>,
            },
            {
                path: "projects/:projectId",
                loader: requireLogin,
                element: <Suspense fallback={<Loading />}><ProjectDetail /></Suspense>,
            },
            {
                path: "tasks",
                loader: requireLogin,
                element: <Suspense fallback={<Loading />}><Tasks /></Suspense>,
            },
            {
                path: "tasks/:taskId",
                loader: requireLogin,
                element: <Suspense fallback={<Loading />}><TaskDetail /></Suspense>,
            },
            {
                path: "approvals",
                loader: requireLogin,
                element: <Suspense fallback={<Loading />}><Approvals /></Suspense>,
            },
            {
                path: "schedules",
                loader: requireLogin,
                element: <Suspense fallback={<Loading />}><Schedules /></Suspense>,
            },
            {
                path: "meetings",
                loader: requireLogin,
                element: <Suspense fallback={<Loading />}><Meetings /></Suspense>,
            },
            {
                path: "notifications",
                loader: requireLogin,
                element: <Suspense fallback={<Loading />}><Notifications /></Suspense>,
            },
            memberRouter(),
            {
                path: "*",
                element: <Navigate to="/" replace />,
            }
        ],
    }
])

export default router
