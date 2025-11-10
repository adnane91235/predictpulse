import { RouterProvider, createBrowserRouter } from "react-router-dom";
import NavbarFooter from "./components/NavbarFooter";
import Home from "./pages/Home";
import MarketDetail from "./pages/MarketDetail";
import Portfolio from "./pages/Portfolio";
import Profile from "./pages/Profile";
import Search from "./pages/Search";
import Leaderboard from "./pages/Leaderboard";
import About from "./pages/About";
import Faq from "./pages/Faq";
import Legal from "./pages/Legal";
import NotFound from "./pages/NotFound";

const router = createBrowserRouter([
  {
    path: "/",
    element: <NavbarFooter><Home /></NavbarFooter>,
  },
  {
    path: "/market/:id",
    element: <NavbarFooter><MarketDetail /></NavbarFooter>,
  },
  {
    path: "/portfolio",
    element: <NavbarFooter><Portfolio /></NavbarFooter>,
  },
  {
    path: "/profile/:handle",
    element: <NavbarFooter><Profile /></NavbarFooter>,
  },
  {
    path: "/search",
    element: <NavbarFooter><Search /></NavbarFooter>,
  },
  {
    path: "/leaderboard",
    element: <NavbarFooter><Leaderboard /></NavbarFooter>,
  },
  {
    path: "/about",
    element: <NavbarFooter><About /></NavbarFooter>,
  },
  {
    path: "/faq",
    element: <NavbarFooter><Faq /></NavbarFooter>,
  },
  {
    path: "/legal/:doc",
    element: <NavbarFooter><Legal /></NavbarFooter>,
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
