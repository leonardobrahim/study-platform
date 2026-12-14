import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./contexts/AuthProvider";
import { ToastProvider } from "./contexts/ToastProvider";
import { SemesterProvider } from "./contexts/SemesterProvider";
import { TimerProvider } from "./contexts/TimerProvider";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { Layout } from "./components/Layout";
import { Login } from "./pages/Login";
import { SignUp } from "./pages/SignUp";
import { Dashboard } from "./pages/Dashboard";
import { Semesters } from "./pages/Semesters";
import { Subjects } from "./pages/Subjects";
import { SubjectDetail } from "./pages/SubjectDetail";
import { Tasks } from "./pages/Tasks";
import { Focus } from "./pages/Focus";
import { Assessments } from "./pages/Assessments";
import { CalendarView } from "./pages/CalendarView";
import { Reviews } from "./pages/Reviews";

export default function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<SignUp />} />

            <Route element={<ProtectedRoute />}>
              <Route
                element={
                  <SemesterProvider>
                    <TimerProvider>
                      <Layout />
                    </TimerProvider>
                  </SemesterProvider>
                }
              >
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/focus" element={<Focus />} />
                <Route path="/timer" element={<Navigate to="/focus" replace />} />
                <Route
                  path="/sessions"
                  element={<Navigate to="/focus?tab=history" replace />}
                />
                <Route path="/calendar" element={<CalendarView />} />
                <Route path="/semesters" element={<Semesters />} />
                <Route path="/subjects" element={<Subjects />} />
                <Route path="/subjects/:id" element={<SubjectDetail />} />
                <Route path="/tasks" element={<Tasks />} />
                <Route path="/assessments" element={<Assessments />} />
                <Route path="/reviews" element={<Reviews />} />
              </Route>
            </Route>

            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ToastProvider>
  );
}
