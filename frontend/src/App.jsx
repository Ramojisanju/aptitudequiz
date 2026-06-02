import { useContext } from "react";
import {
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import { AuthContext } from "./context/AuthContext";

import Login from "./pages/Login";
import Register from "./pages/Register";
import Home from "./pages/Home";
import Topics from "./pages/Topics";
import QuizSession from "./pages/QuizSession";
import Result from "./pages/Result";
import Profile from "./pages/Profile";
import MockTestSession from "./pages/MockTestSession";
import MockTest from "./pages/MockTest";
import Leaderboard from "./pages/Leaderboard";
import SavedQuestions from "./pages/SavedQuestions";

function App() {
  const { token } = useContext(AuthContext);

  return (
    <Routes>
      <Route
        path="/"
        element={
          token ? (
            <Navigate to="/home" />
          ) : (
            <Navigate to="/login" />
          )
        }
      />

      <Route
        path="/login"
        element={<Login />}
      />

      <Route
        path="/register"
        element={<Register />}
      />

      <Route
        path="/home"
        element={
          token ? (
            <Home />
          ) : (
            <Navigate to="/login" />
          )
        }
      />

      <Route
        path="/topics"
        element={
          token ? (
            <Topics />
          ) : (
            <Navigate to="/login" />
          )
        }
      />

      <Route
        path="/quiz/:topicId"
        element={
          token ? (
            <QuizSession />
          ) : (
            <Navigate to="/login" />
          )
        }
      />
      <Route
        path="/mock-session/:topicId"
        element={
          token ? (
            <MockTestSession />
          ) : (
            <Navigate to="/login" />
          )
        }
      />

      <Route
        path="/result"
        element={
          token ? (
            <Result />
          ) : (
            <Navigate to="/login" />
          )
        }
      />
      
      <Route
        path="/mock-test"
        element={
          token ? (
            <MockTest />
          ) : (
            <Navigate to="/login" />
          )
        }
      />

      <Route
        path="/profile"
        element={
          token ? (
            <Profile />
          ) : (
            <Navigate to="/login" />
          )
        }
      />

      <Route
        path="/leaderboard"
        element={
          token ? (
            <Leaderboard />
          ) : (
            <Navigate to="/login" />
          )
        }
      />

      <Route
        path="/saved-questions"
        element={
          token ? (
            <SavedQuestions />
          ) : (
            <Navigate to="/login" />
          )
        }
      />
    </Routes>
  );
}

export default App;