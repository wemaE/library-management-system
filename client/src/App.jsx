import { Routes, Route } from 'react-router-dom';
import { ReadingListProvider } from './context/ReadingListContext.jsx';
import Navbar from './components/Navbar.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import HomePage from './pages/HomePage.jsx';
import BookDetail from './pages/BookDetail.jsx';
import LoginPage from './pages/LoginPage.jsx';
import RegisterPage from './pages/RegisterPage.jsx';
import SpaceBookingPage from './pages/SpaceBookingPage.jsx';
import BorrowRequestsPage from './pages/admin/BorrowRequestsPage.jsx';
import BookingsPage from './pages/admin/BookingsPage.jsx';

export default function App() {
  return (
    <ReadingListProvider>
      <Navbar />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/books/:id" element={<BookDetail />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route
          path="/booking"
          element={
            <ProtectedRoute>
              <SpaceBookingPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/borrow-requests"
          element={
            <ProtectedRoute requiredRole="LIBRARIAN">
              <BorrowRequestsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/bookings"
          element={
            <ProtectedRoute requiredRole="LIBRARIAN">
              <BookingsPage />
            </ProtectedRoute>
          }
        />
      </Routes>
    </ReadingListProvider>
  );
}
