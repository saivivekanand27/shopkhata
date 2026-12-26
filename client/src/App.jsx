import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import AppLayout from './components/AppLayout';
import AddExpensePage from './pages/AddExpensePage';
import AddSalePage from './pages/AddSalePage';
import ClosingPage from './pages/ClosingPage';
import CustomerDetailPage from './pages/CustomerDetailPage';
import DashboardPage from './pages/DashboardPage';
import EditTransactionPage from './pages/EditTransactionPage';
import HistoryPage from './pages/HistoryPage';
import KhataPage from './pages/KhataPage';
import ReceivePaymentPage from './pages/ReceivePaymentPage';
import WelcomePage from './pages/WelcomePage';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<WelcomePage />} />
        <Route path="/app" element={<AppLayout />}>
          <Route index element={<DashboardPage />} />
          <Route path="sales/new" element={<AddSalePage />} />
          <Route path="payments/new" element={<ReceivePaymentPage />} />
          <Route path="expenses/new" element={<AddExpensePage />} />
          <Route path="khata" element={<KhataPage />} />
          <Route path="khata/:id" element={<CustomerDetailPage />} />
          <Route path="closing" element={<ClosingPage />} />
          <Route path="history" element={<HistoryPage />} />
          <Route path="history/:id" element={<EditTransactionPage />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
