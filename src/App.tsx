import { Provider as ReduxProvider } from 'react-redux';
import { RouterProvider } from 'react-router-dom';
import { SWRConfig } from 'swr';
import AuthProvider from '@/contexts/AuthProvider';
import SocketProvider from '@/contexts/SocketProvider';
import { Toaster } from '@/components/toast/Toaster';
import ThemeProvider from './contexts/ThemeProvider';
import store from '@/store';
import { router } from './routes';

export default function App() {
  return (
    <ReduxProvider store={store}>
      <SWRConfig value={{ revalidateOnFocus: false, provider: () => new Map() }}>
        <AuthProvider>
          <SocketProvider>
            <ThemeProvider>
              <RouterProvider router={router} />
              <Toaster />
            </ThemeProvider>
          </SocketProvider>
        </AuthProvider>
      </SWRConfig>
    </ReduxProvider>
  );
}
