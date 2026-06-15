import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from '../context/AuthContext';
import Home from '../pages/Home';
import Login from '../pages/Login';
import Register from '../pages/Register';
import Projects from '../pages/Projects';
import Reports from '../pages/Reports';
import AdminHome from '../pages/AdminHome';
import ResearcherHome from '../pages/ResearcherHome';
import ProjectResearcher from '../pages/ProjectResearcher';
import ReportResearcher from '../pages/ReportResearcher';
import Requests from '../pages/Requests';
import ProjectAdmin from '../pages/ProjectAdmin';
import ReportAdmin from '../pages/ReportAdmin';
import ExpertHome from '../pages/ExpertHome';
import ReportExpert from '../pages/ReportExpert';
import ExpertReports from '../pages/ExpertReports';
import ProgressAdmin from '../pages/ProgressAdmin';
import HistoryProject from '../pages/HistoryProject';
import HistoryReport from '../pages/HistoryReport';
import ChatV2 from '../pages/ChatV2';
import ChatV3 from '../pages/ChatV3';
import ChatList from '../pages/ChatList';
import Notifications from '../pages/Notifications';
import Profile from '../pages/Profile';

export default function AppRoutes() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/notifications" element={<Notifications />} />
          <Route path="/projects" element={<Projects />} />
          <Route path="/admin/projects" element={<ProjectAdmin />} />
          <Route path="/admin/projects/history" element={<HistoryProject />} />
          <Route path="/admin/progress/:id" element={<ProgressAdmin />} />
          <Route path="/admin/reports" element={<ReportAdmin />} />
          <Route path="/admin/reports/history" element={<HistoryReport />} />
          <Route path="/reports" element={<Reports />} />
          <Route path="/dashboard" element={<AdminHome />} />
          <Route path="/researcher" element={<ResearcherHome />} />
          <Route path="/researcher/projects" element={<ProjectResearcher />} />
          <Route path="/researcher/projects/:id/report" element={<ReportResearcher />} />
          <Route path="/requests" element={<Requests />} />
          <Route path="/expert" element={<ExpertHome />} />
          <Route path="/expert/reports" element={<ExpertReports />} />
          <Route path="/expert/report/:id" element={<ReportExpert />} />
          <Route path="/chat" element={<ChatV2 />} />
          <Route path="/chat/:projectId" element={<ChatV2 />} />
          <Route path="/admin/chat" element={<ChatV2 />} />
          <Route path="/chat-list" element={<ChatList />} />
          <Route path="/admin/chat-list" element={<ChatList />} />
          <Route path="/chatv3/:projectId" element={<ChatV3 />} />
          <Route path="/admin/chatv3/:projectId" element={<ChatV3 />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
