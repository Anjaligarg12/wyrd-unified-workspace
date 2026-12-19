import { RouterProvider } from 'react-router-dom';
import { RoleProvider } from '@/context/RoleContext';
import { ThemeProvider } from '@/context/ThemeContext';
import { router } from '@/routes';

export function App() {
  return (
    <ThemeProvider>
      <RoleProvider>
        <RouterProvider router={router} />
      </RoleProvider>
    </ThemeProvider>
  );
}

export default App;
