import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';

const Layout = () => {
  return (
    <div className="flex min-h-screen bg-[#0B0F19] relative overflow-hidden text-slate-200">
      {/* Abstract background ambient glow */}
      <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] rounded-full bg-indigo-900/20 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-5%] w-[40%] h-[40%] rounded-full bg-blue-900/10 blur-[100px] pointer-events-none" />

      <div className="z-10 px-6 py-6 h-screen sticky top-0">
        <Sidebar />
      </div>
      
      <main className="flex-1 overflow-x-hidden overflow-y-auto relative z-10 scroll-smooth">
        <div className="container mx-auto px-8 py-10 max-w-7xl animate-in fade-in slide-in-from-bottom-4 duration-700 ease-out">
          <Outlet />
        </div>
      </main>
    </div>
  );
};

export default Layout;
