import { BrowserRouter, Route, Routes } from "react-router-dom";
import Home from "./pages/Home";
import Register from "./pages/Register";
import Login from "./pages/Login";
import Profile from "./pages/Profile";
import NewsDetail from "./pages/NewsDetail";
import CreateNews from "./pages/CreateNews";
import EditNews from "./pages/EditNews";
import MainLayout from "./layouts/MainLayout";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<MainLayout />}>
          <Route index element={<Home />} />
          <Route path="register" element={<Register />} />
          <Route path="login" element={<Login />} />
          <Route path="profile" element={<Profile />} />
          <Route path="news/:id" element={<NewsDetail />} />
          <Route path="create-news" element={<CreateNews />} />
          <Route path="edit-news/:id" element={<EditNews />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;