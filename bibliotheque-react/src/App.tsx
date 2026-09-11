import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { I18nProvider } from './contexts/I18nContext';
import { ThemeProvider } from './contexts/ThemeContext';
import { AuthProvider } from './contexts/AuthContext';
import { BackendStatusProvider } from './contexts/BackendStatusContext';
import Layout from './shared/components/Layout';
import ProtectedRoute from './shared/components/ProtectedRoute';
import Home from './features/home/pages/Home';
import Login from './features/auth/pages/Login';
import Logout from './features/auth/pages/Logout';
import Forbidden from './features/auth/pages/Forbidden';
import BooksList from './features/books/pages/BooksList';
import CreateBook from './features/books/pages/CreateBook';
import UpdateBook from './features/books/pages/UpdateBook';
import BookDetails from './features/books/pages/BookDetails';
import UsersList from './features/users/pages/UsersList';
import RegisterUser from './features/users/pages/RegisterUser';
import UpdateUser from './features/users/pages/UpdateUser';
import UserDetails from './features/users/pages/UserDetails';
import BorrowBook from './features/borrow/pages/BorrowBook';
import ReturnBook from './features/borrow/pages/ReturnBook';
import Reservations from './features/reservations/pages/Reservations';

export default function App() {
  return (
    <BrowserRouter>
      <I18nProvider>
        <ThemeProvider>
          <AuthProvider>
            <BackendStatusProvider>
              <Routes>
                {/* Public routes */}
                <Route path="/" element={<Layout />}>
                  <Route index element={<Home />} />
                  <Route path="login" element={<Login />} />
                  <Route path="logout" element={<Logout />} />
                  <Route path="forbidden" element={<Forbidden />} />

                  {/* Protected routes */}
                  <Route path="books" element={
                    <ProtectedRoute roles={['ADHERENT', 'BIBLIOTHECAIRE', 'Admin']}><BooksList /></ProtectedRoute>
                  } />
                  <Route path="create-book" element={
                    <ProtectedRoute roles={['BIBLIOTHECAIRE', 'Admin']}><CreateBook /></ProtectedRoute>
                  } />
                  <Route path="update-book/:bookId" element={
                    <ProtectedRoute roles={['BIBLIOTHECAIRE', 'Admin']}><UpdateBook /></ProtectedRoute>
                  } />
                  <Route path="book-details/:bookId" element={
                    <ProtectedRoute roles={['ADHERENT', 'BIBLIOTHECAIRE', 'Admin']}><BookDetails /></ProtectedRoute>
                  } />
                  <Route path="users" element={
                    <ProtectedRoute roles={['BIBLIOTHECAIRE', 'Admin']}><UsersList /></ProtectedRoute>
                  } />
                  <Route path="register-user" element={
                    <ProtectedRoute roles={['BIBLIOTHECAIRE', 'Admin']}><RegisterUser /></ProtectedRoute>
                  } />
                  <Route path="update-user/:userId" element={
                    <ProtectedRoute roles={['BIBLIOTHECAIRE', 'Admin']}><UpdateUser /></ProtectedRoute>
                  } />
                  <Route path="user-details/:userId" element={
                    <ProtectedRoute roles={['BIBLIOTHECAIRE', 'Admin']}><UserDetails /></ProtectedRoute>
                  } />
                  <Route path="reservations" element={
                    <ProtectedRoute roles={['ADHERENT', 'BIBLIOTHECAIRE', 'Admin']}><Reservations /></ProtectedRoute>
                  } />
                  <Route path="borrow-book" element={
                    <ProtectedRoute roles={['BIBLIOTHECAIRE', 'Admin']}><BorrowBook /></ProtectedRoute>
                  } />
                  <Route path="return-book" element={
                    <ProtectedRoute roles={['BIBLIOTHECAIRE', 'Admin']}><ReturnBook /></ProtectedRoute>
                  } />
                </Route>
              </Routes>
            </BackendStatusProvider>
          </AuthProvider>
        </ThemeProvider>
      </I18nProvider>
    </BrowserRouter>
  );
}
