import { Routes, Route } from 'react-router-dom';

import LandingPage from '../pages/Landing/LandingPage';
import LoginPage from '../pages/Auth/LoginPage';
import SignupPage from '../pages/Auth/SignupPage';
import DashboardPage from '../pages/Dashboard/DashboardPage';
import TransactionsPage from '../pages/Transactions/TransactionsPage';
import BudgetPage from '../pages/Budget/BudgetPage';
import AnalyticsPage from '../pages/Analytics/AnalyticsPage';
import AIPage from '../pages/AI/AIPage';
import ProfilePage from '../pages/Profile/ProfilePage';

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/signup" element={<SignupPage />} />
      <Route path="/dashboard" element={<DashboardPage />} />
      <Route path="/transactions" element={<TransactionsPage />} />
      <Route path="/budget" element={<BudgetPage />} />
      <Route path="/analytics" element={<AnalyticsPage />} />
      <Route path="/ai" element={<AIPage />} />
      <Route path="/profile" element={<ProfilePage />} />
    </Routes>
  );
}

export default AppRoutes;
