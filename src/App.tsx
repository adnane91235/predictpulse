import { RouterProvider, createBrowserRouter } from "react-router-dom";
import { Outlet } from "react-router-dom";
import Navbar from "./components/Navbar";
import BottomNav from "./components/BottomNav";
import BackToTop from "./components/BackToTop";
import PageTransition from "./components/PageTransition";
import Home from "./pages/Home";
import Trending from "./pages/Trending";
import MarketDetail from "./pages/MarketDetail";
import Portfolio from "./pages/Portfolio";
import Profile from "./pages/Profile";
import Search from "./pages/Search";
import Leaderboard from "./pages/Leaderboard";
import About from "./pages/About";
import Faq from "./pages/Faq";
import Legal from "./pages/Legal";
import NotFound from "./pages/NotFound";
import Admin from "./pages/Admin";
import AdminLogin from "./pages/AdminLogin";
import { AdminAuthProvider } from "./contexts/AdminAuthContext";

function Layout() {
  return (
    <div style={{ paddingBottom: "80px" }} className="layout-wrapper">
      <Navbar />
      <PageTransition>
        <Outlet />
      </PageTransition>
      <BottomNav />
      <BackToTop />
    </div>
  );
}

const router = createBrowserRouter([
  {
    path: "/",
    element: <Layout />,
    children: [
      {
        index: true,
        element: <Home />,
      },
      {
        path: "trending",
        element: <Trending />,
      },
      {
        path: "market/:id",
        element: <MarketDetail />,
      },
      {
        path: "portfolio",
        element: <Portfolio />,
      },
      {
        path: "profile/:handle",
        element: <Profile />,
      },
      {
        path: "search",
        element: <Search />,
      },
      {
        path: "leaderboard",
        element: <Leaderboard />,
      },
      {
        path: "about",
        element: <About />,
      },
      {
        path: "faq",
        element: <Faq />,
      },
      {
        path: "legal/:doc",
        element: <Legal />,
      },
    ],
  },
  {
    path: "/admin",
    element: (
      <AdminAuthProvider>
        <Admin />
      </AdminAuthProvider>
    ),
  },
  {
    path: "/admin-login",
    element: (
      <AdminAuthProvider>
        <AdminLogin />
      </AdminAuthProvider>
    ),
  },
  {
    path: "*",
    element: <NotFound />,
  },
]);

function App() {
  return <RouterProvider router={router} />;
}

export default App;
