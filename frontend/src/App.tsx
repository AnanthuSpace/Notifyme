import { Toaster } from "sonner";
import "./index.css";
import { NotificationTester } from "./components/NotificationTester";

function App() {
  return (
    <div className="app-wrapper">
      <Toaster position="top-right" />
      <NotificationTester />
    </div>
  );
}

export default App;