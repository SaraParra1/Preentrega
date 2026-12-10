
import { Navigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

export const ProtectedRoute = ({ children }) => {
  const { isAdmin, loading } = useAuth();

  if (loading) {
    return <p>Verificando acceso...</p>;
  }

  if (!isAdmin) {
    return <Navigate to="/login" replace />;
  }

  return children;
};
