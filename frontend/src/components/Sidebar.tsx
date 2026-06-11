import { FileText, Home, Settings, LogOut, Hexagon, MessageSquare, ShieldCheck, ArrowRightLeft, X, Target, Calculator } from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { useClerk } from '@clerk/clerk-react';

interface SidebarProps {
  onClose?: () => void;
}

const navItems = [
  { path: '/', icon: Home, label: 'Dashboard' },
  { path: '/documents', icon: FileText, label: 'Documents' },
  { path: '/chat', icon: MessageSquare, label: 'AI Assistant' },
  { path: '/compliance', icon: ShieldCheck, label: 'Compliance' },
  { path: '/calculators', icon: Calculator, label: 'Financial Tools' },
  { path: '/compare', icon: ArrowRightLeft, label: 'Compare' },
  { path: '/recommend', icon: Target, label: 'Recommendations' },
  { path: '/settings', icon: Settings, label: 'Settings', iconClass: 'group-hover:rotate-90' },
];

const Sidebar = ({ onClose }: SidebarProps) => {
  const { signOut } = useClerk();

  return (
    <div className="w-full h-full bg-transparent flex flex-col relative overflow-hidden">
      <div className="p-6 md:p-8 pb-6 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-gradient-to-br from-indigo-600 to-blue-600 rounded-xl flex items-center justify-center shadow-md">
            <Hexagon className="w-6 h-6 text-white" />
          </div>
          <span className="text-2xl font-bold text-foreground tracking-tight">
            LoanSarthi
          </span>
        </div>
        {onClose && (
          <button onClick={onClose} className="md:hidden text-muted-foreground hover:text-foreground">
            <X className="w-6 h-6" />
          </button>
        )}
      </div>

      <nav className="flex-1 px-4 py-4 space-y-2 overflow-y-auto">
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            onClick={onClose}
            className={({ isActive }) =>
              `group flex items-center space-x-4 px-4 py-3 rounded-xl transition-all duration-300 ${
                isActive
                  ? 'bg-primary/10 text-primary font-semibold'
                  : 'text-muted-foreground hover:bg-secondary hover:text-foreground font-medium'
              }`
            }
          >
            {({ isActive }) => {
              const Icon = item.icon;
              return (
                <>
                  <Icon
                    className={`w-5 h-5 transition-transform duration-300 group-hover:scale-110 ${item.iconClass || ''} ${
                      isActive ? 'text-primary' : 'text-muted-foreground group-hover:text-foreground'
                    }`}
                  />
                  <span className="tracking-wide">{item.label}</span>
                </>
              );
            }}
          </NavLink>
        ))}
      </nav>

      <div className="p-6 relative z-10 mt-auto border-t border-border/50">
        <button 
          onClick={() => signOut()}
          className="group flex items-center space-x-4 px-4 py-3 w-full text-muted-foreground hover:bg-destructive/10 hover:text-destructive rounded-xl transition-all duration-300"
        >
          <LogOut className="w-5 h-5 text-muted-foreground group-hover:text-destructive transition-transform duration-300 group-hover:-translate-x-1" />
          <span className="font-medium tracking-wide">Logout</span>
        </button>
      </div>
    </div>
  );
};

export default Sidebar;
