import { Outlet } from 'react-router-dom';
import Nav from './components/Nav.jsx';

export default function App() {
  return (
    <div className="min-h-full bg-ink text-text-hi">
      <Nav />
      <main className="mx-auto w-full max-w-6xl px-5 pb-20 pt-8">
        <Outlet />
      </main>
    </div>
  );
}
