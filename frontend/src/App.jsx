import { BrowserRouter } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { Toaster } from 'react-hot-toast';
import Sidebar from './components/Sidebar';
import Footer from './components/Footer';
import AppRouter from './routes/AppRouter';
import './App.css';

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <div className="h-screen w-screen flex overflow-hidden bg-gray-50">
          <Sidebar />
          <div className="flex-1 flex flex-col min-h-0">
            <Toaster position="top-right" />
            <main className="flex-1 overflow-auto">
              <div className="h-full p-6">
                <AppRouter />
              </div>
            </main>
            <Footer />
          </div>
        </div>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
