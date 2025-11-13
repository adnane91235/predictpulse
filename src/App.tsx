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
import Admin from "./pages/Admin";

const router = createBrowserRouter([
  {
    path: "/",
    element: <NavbarFooter />,
    children: [
      {
        index: true,
        element: <Home />,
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
      {
        path: "admin",
        element: <Admin />,
      },
    ],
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
