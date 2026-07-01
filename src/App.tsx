import { BrowserRouter, Outlet, Route, Routes } from "react-router";
import Footer from "./components/Footer";
import { HeaderLandingPage } from "./components/HeaderLandingPage";
import { WorkspaceLayout } from "./layouts/WorkspaceLayout";
import { About } from "./screens/About";
import Dashboard from "./screens/Dashboard";
import Examples from "./screens/Examples";
import { Home } from "./screens/Home";
import Login from "./screens/Login";
import Methodology from "./screens/Methodology";
import ProjectReport from "./screens/ProjectReport";
import Register from "./screens/Register";
import { Resources } from "./screens/Resources";
import Solver from "./screens/Solver";
import Squad from "./screens/Squad";

const LandingPage = () => {
  return (
    <>
      <Home />
      <Resources />
      <About />
      <Squad />
    </>
  );
};

const DefaultLayout = () => {
  return (
    <div className="flex flex-col min-h-screen">
      <HeaderLandingPage />
      <main className="grow flex flex-col">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
};

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<DefaultLayout />}>
          <Route path="/" element={<LandingPage />} />
        </Route>

        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        <Route element={<WorkspaceLayout />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/solver" element={<Solver />} />
          <Route path="/examples" element={<Examples />} />
          <Route path="/methodology" element={<Methodology />} />
          <Route path="/report" element={<ProjectReport />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
