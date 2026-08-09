import { BrowserRouter } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import AppRoutes from './routes/AppRoutes';
import { AppPreferencesProvider } from './context/AppPreferencesContext';

function App() {
  return (
    <AppPreferencesProvider>
      <BrowserRouter>
        <AppRoutes />
        <Toaster position="top-right" />
      </BrowserRouter>
    </AppPreferencesProvider>
  );
}

export default App;