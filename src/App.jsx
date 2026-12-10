
import { Route, Routes } from "react-router-dom";
import "./App.css";

import { CartProvider } from "./context/CartContext";
import { AuthProvider } from "./context/AuthContext";

import { PublicLayout } from "./layouts/PublicLayout";
import { AdminLayout } from "./layouts/AdminLayout";

import { ItemListContainer } from "./components/ItemListContainer/ItemListContainer";
import { ItemDetailContainer } from "./components/ItemDetailContainer/ItemDetailContainer";

import { Cart } from "./components/Cart/Cart";
import { Checkout } from "./components/Checkout/Checkout";
import { Login } from "./components/Login/Login";
import { Admin } from "./components/Admin/Admin";
import { ProtectedRoute } from "./components/ProtectedRoute/ProtectedRoute";

function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <Routes>

          <Route element={<PublicLayout />}>
            <Route path="/" element={<ItemListContainer />} />

            <Route
              path="/product/:id"
              element={<ItemDetailContainer />}
            />

            <Route path="/cart" element={<Cart />} />

            <Route
              path="/checkout"
              element={<Checkout />}
            />
          </Route>

          <Route element={<AdminLayout />}>
            <Route path="/login" element={<Login />} />
          </Route>

          <Route
            element={
              <ProtectedRoute>
                <AdminLayout />
              </ProtectedRoute>
            }
          >
            <Route path="/admin" element={<Admin />} />
          </Route>

        </Routes>
      </CartProvider>
    </AuthProvider>
  );
}

export default App;
