import { useState } from 'react';
import { UserProfile, useAuth } from '@clerk/clerk-react';
import { dark } from '@clerk/themes';
import { ShieldCheck, Loader2 } from 'lucide-react';

const Profile = () => {
  const isDarkMode = document.documentElement.classList.contains("dark");
  const { getToken } = useAuth();
  const [kycData, setKycData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);

  const fetchKyc = async () => {
    setIsLoading(true);
    try {
      const token = await getToken();
      const res = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/services/kyc`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.status === 'success') {
        setKycData(data.data);
      }
    } catch (e) {
      console.error(e);
    }
    setIsLoading(false);
  };

  return (
    <div className="max-w-5xl mx-auto py-8 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      
      {/* Digilocker KYC Integration Card */}
      <div className="bg-card border border-border shadow-sm rounded-2xl p-6 md:p-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <h2 className="text-2xl font-bold text-foreground flex items-center gap-2">
              <ShieldCheck className="w-7 h-7 text-emerald-500" /> 
              KYC Verification
            </h2>
            <p className="text-muted-foreground mt-2">Link your Digilocker account to instantly verify your identity and PAN details for loan processing.</p>
          </div>
          
          {!kycData ? (
            <button 
              onClick={fetchKyc}
              disabled={isLoading}
              className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-3 px-6 rounded-xl transition-all whitespace-nowrap flex items-center justify-center gap-2 min-w-[200px]"
            >
              {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Verify with Digilocker'}
            </button>
          ) : (
            <div className="bg-emerald-500/10 text-emerald-600 font-bold px-4 py-2 rounded-lg border border-emerald-500/20 whitespace-nowrap">
              ✓ KYC Verified
            </div>
          )}
        </div>

        {kycData && (
          <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6 pt-6 border-t border-border animate-in fade-in zoom-in-95 duration-500">
            <div>
              <span className="text-sm text-muted-foreground font-medium block">Legal Name</span>
              <span className="text-lg font-semibold text-foreground">{kycData.name}</span>
            </div>
            <div>
              <span className="text-sm text-muted-foreground font-medium block">PAN Number</span>
              <span className="text-lg font-semibold text-foreground">{kycData.pan}</span>
            </div>
            <div>
              <span className="text-sm text-muted-foreground font-medium block">Aadhaar (Last 4)</span>
              <span className="text-lg font-semibold text-foreground">XXXX-XXXX-{kycData.aadhaarLast4}</span>
            </div>
            <div className="md:col-span-3">
              <span className="text-sm text-muted-foreground font-medium block">Registered Address</span>
              <span className="text-base text-foreground">{kycData.address}</span>
            </div>
          </div>
        )}
      </div>

      {/* Clerk User Profile */}
      <div className="flex justify-center">
        <UserProfile 
          appearance={{
            baseTheme: isDarkMode ? dark : undefined,
            elements: {
              card: "bg-card border-border shadow-md rounded-2xl w-full max-w-none",
              headerTitle: "text-foreground font-sans font-bold",
              headerSubtitle: "text-muted-foreground font-sans",
              profileSectionTitleText: "text-foreground font-semibold font-sans",
              profileSectionPrimaryButton: "text-primary hover:text-primary/90 font-medium font-sans",
              badge: "bg-primary/10 text-primary border-primary/20",
              formButtonPrimary: "bg-primary hover:bg-primary/90 text-primary-foreground font-sans",
              formFieldLabel: "text-foreground font-sans",
              formFieldInput: "bg-background border-border text-foreground focus:ring-primary",
              dividerLine: "bg-border",
              navbarButton: "text-muted-foreground hover:text-foreground",
              navbarButtonIcon__active: "text-primary",
              navbarButtonText__active: "text-foreground font-semibold",
            }
          }}
        />
      </div>
    </div>
  );
};

export default Profile;
