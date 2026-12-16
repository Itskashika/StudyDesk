
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Subjects from "./pages/Subjects";
import Notes from "./pages/Notes";
import Tasks from "./pages/Tasks";
import QuestionPapers from "./pages/QuestionPapers";
import PDFReader from "./pages/PDFReader";
import QuestionPaperDetails from "./pages/QuestionPaperDetails";

import ProtectedRoute from "./components/ProtectedRoute";
import Layout from "./components/Layout";
import PreparationTracker from "./pages/PreparationTracker";
import ExamDashboard from "./pages/ExamDashboard";

function App() {
    return (
        <BrowserRouter>
            <Routes>

                {/* Public Routes */}
                <Route path="/" element={<Home />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />

                {/* Protected Routes */}
                <Route element={<ProtectedRoute />}>
                    <Route element={<Layout />}>
                        <Route path="/dashboard" element={<Dashboard />} />
                        <Route path="/subjects" element={<Subjects />} />
                        <Route path="/notes" element={<Notes />} />
                        <Route path="/tasks" element={<Tasks />} />
                        <Route path="/question-papers" element={<QuestionPapers />} />
                        <Route
    path="/question-papers/:id"
    element={<QuestionPaperDetails />}
/>
<Route path="/exam-dashboard" element={<ExamDashboard />} />
                    </Route>
                    <Route path="/preparation" element={<PreparationTracker />} />

                    {/* Full-screen PDF Reader */}
                    <Route path="/notes/pdf/:noteId" element={<PDFReader />} />
                </Route>

                {/* Unknown URL */}
                <Route path="*" element={<Navigate to="/" replace />} />

            </Routes>
        </BrowserRouter>
    );
}

export default App;
