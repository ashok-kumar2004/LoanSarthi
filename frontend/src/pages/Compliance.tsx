import { useState, useEffect, useRef } from 'react';
import { ShieldAlert, CheckCircle, AlertOctagon, FileSearch, Loader2, Globe, Download, Trash2, FileText } from 'lucide-react';
import { useAuth } from '@clerk/clerk-react';
// @ts-ignore
import html2pdf from 'html2pdf.js';
import ConfirmModal from '../components/ui/ConfirmModal';

const TRANSLATIONS = {
  en: {
    title: "RBI Compliance Checker",
    subtitle: "AI-powered audit against Reserve Bank of India lending guidelines.",
    auditStatus: "Audit Status",
    complianceScore: "Compliance Score",
    requiresAttention: "Requires Attention",
    passedChecks: "Passed Checks",
    severity: "Severity",
    downloadBtn: "Download PDF Report",
    runAuditBtn: "Run AI Audit",
    analyzing: "Analyzing document against RBI rules...",
    noData: "Click 'Run AI Audit' to scan your document.",
    docIdMissing: "Please upload a document first from the dashboard."
  },
  hi: {
    title: "RBI अनुपालन चेकर",
    subtitle: "भारतीय रिजर्व बैंक के ऋण दिशानिर्देशों के खिलाफ एआई-संचालित ऑडिट।",
    auditStatus: "ऑडिट स्थिति",
    complianceScore: "अनुपालन स्कोर",
    requiresAttention: "ध्यान देने की आवश्यकता है",
    passedChecks: "सफल जांच",
    severity: "गंभीरता",
    downloadBtn: "पीडीएफ रिपोर्ट डाउनलोड करें",
    runAuditBtn: "एआई ऑडिट चलाएं",
    analyzing: "आरबीआई नियमों के खिलाफ दस्तावेज़ का विश्लेषण किया जा रहा है...",
    noData: "अपने दस्तावेज़ को स्कैन करने के लिए 'एआई ऑडिट चलाएं' पर क्लिक करें।",
    docIdMissing: "कृपया पहले डैशबोर्ड से कोई दस्तावेज़ अपलोड करें।"
  },
  gu: {
    title: "RBI અનુપાલન ચેકર",
    subtitle: "ભારતીય રિઝર્વ બેંકની ધિરાણ માર્ગદર્શિકાઓ સામે એઆઈ સંચાલિત ઓડિટ.",
    auditStatus: "ઓડિટ સ્થિતિ",
    complianceScore: "અનુપાલન સ્કોર",
    requiresAttention: "ધ્યાન આપવાની જરૂર છે",
    passedChecks: "સફળ તપાસ",
    severity: "ગંભીરતા",
    downloadBtn: "પીડીએફ રિપોર્ટ ડાઉનલોડ કરો",
    runAuditBtn: "એઆઈ ઓડિટ ચલાવો",
    analyzing: "આરબીઆઈના નિયમો સામે દસ્તાવેજનું વિશ્લેષણ કરવામાં આવી રહ્યું છે...",
    noData: "તમારા દસ્તાવેજને સ્કેન કરવા માટે 'એઆઈ ઓડિટ ચલાવો' પર ક્લિક કરો.",
    docIdMissing: "કૃપા કરીને પહેલા ડેશબોર્ડ પરથી દસ્તાવેજ અપલોડ કરો."
  }
};

const Compliance = () => {
  const { getToken } = useAuth();
  const [language, setLanguage] = useState<'en' | 'hi' | 'gu'>('en');
  const [isLoading, setIsLoading] = useState(false);
  const [documents, setDocuments] = useState<{_id: string, name: string}[]>([]);
  const [documentId, setDocumentId] = useState<string | null>(null);
  const [complianceData, setComplianceData] = useState<any>(null);
  
  const [isDeleting, setIsDeleting] = useState(false);
  const [showConfirmDelete, setShowConfirmDelete] = useState(false);
  
  const reportRef = useRef<HTMLDivElement>(null);
  const t = TRANSLATIONS[language];

  const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

  const fetchDocuments = async () => {
    try {
      const token = await getToken();
      const res = await fetch(`${API_URL}/api/documents`, {
        headers: { ...(token ? { Authorization: `Bearer ${token}` } : {}) }
      });
      const data = await res.json();
      if (data.documents && data.documents.length > 0) {
        setDocuments(data.documents);
        // Only set default if not already set, or if current is not in the new list
        if (!documentId || !data.documents.find((d: any) => d._id === documentId)) {
          setDocumentId(data.documents[0]._id);
        }
      } else {
        setDocuments([]);
        setDocumentId(null);
      }
    } catch (err) {
      console.error("Error fetching documents", err);
    }
  };

  useEffect(() => {
    fetchDocuments();
  }, [getToken, API_URL]);

  const handleDelete = async () => {
    if (!documentId) return;
    setIsDeleting(true);
    try {
      const token = await getToken();
      await fetch(`${API_URL}/api/documents/${documentId}`, {
        method: 'DELETE',
        headers: { ...(token ? { Authorization: `Bearer ${token}` } : {}) }
      });
      setComplianceData(null);
      fetchDocuments();
      setShowConfirmDelete(false);
    } catch (err) {
      console.error("Error deleting document", err);
    } finally {
      setIsDeleting(false);
    }
  };

  const runAudit = async () => {
    if (!documentId) return;
    setIsLoading(true);
    setComplianceData(null);
    try {
      const token = await getToken();
      const res = await fetch(`${API_URL}/api/compliance/analyze`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
        body: JSON.stringify({ documentId, language })
      });
      const data = await res.json();
      setComplianceData(data);
    } catch (err) {
      console.error("Error running audit", err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDownloadPDF = () => {
    if (!reportRef.current) return;
    const element = reportRef.current;
    
    // We clone to ensure no buttons are in the PDF, or just hide them
    const opt = {
      margin:       0.5,
      filename:     `RBI_Compliance_Report_${language}.pdf`,
      image:        { type: 'jpeg' as const, quality: 0.98 },
      html2canvas:  { scale: 2, useCORS: true },
      jsPDF:        { unit: 'in' as const, format: 'letter', orientation: 'portrait' as const }
    };
    
    html2pdf().set(opt).from(element).save();
  };

  const getStatusConfig = () => {
    if (!complianceData) return { color: 'text-slate-600', bg: 'bg-slate-50', border: 'border-slate-200', icon: FileSearch };
    switch (complianceData.status) {
      case 'PASS': return { color: 'text-emerald-600', bg: 'bg-emerald-50', border: 'border-emerald-200', icon: CheckCircle };
      case 'WARNING': return { color: 'text-amber-600', bg: 'bg-amber-50', border: 'border-amber-200', icon: ShieldAlert };
      case 'REVIEW REQUIRED': return { color: 'text-rose-600', bg: 'bg-rose-50', border: 'border-rose-200', icon: AlertOctagon };
      default: return { color: 'text-slate-600', bg: 'bg-slate-50', border: 'border-slate-200', icon: FileSearch };
    }
  };

  const StatusConfig = getStatusConfig();
  const Icon = StatusConfig.icon;

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">{t.title}</h1>
          <p className="text-slate-500 mt-2">{t.subtitle}</p>
        </div>
        
        <div className="flex flex-wrap items-center gap-3">
          
          {/* Document Selector */}
          <div className="flex items-center space-x-2 bg-white p-2 rounded-xl border border-slate-200 shadow-sm max-w-[200px] sm:max-w-[300px]">
            <FileText className="w-4 h-4 text-slate-500 ml-1 shrink-0" />
            <select 
              value={documentId || ''}
              onChange={(e) => {
                setDocumentId(e.target.value);
                setComplianceData(null);
              }}
              disabled={documents.length === 0}
              className="bg-transparent border-none text-sm font-medium focus:ring-0 cursor-pointer outline-none text-slate-700 pr-2 w-full truncate"
            >
              {documents.length === 0 && <option value="">No documents</option>}
              {documents.map(doc => (
                <option key={doc._id} value={doc._id}>{doc.name}</option>
              ))}
            </select>
            {documentId && (
              <button 
                onClick={() => setShowConfirmDelete(true)}
                className="text-slate-400 hover:text-rose-500 transition px-1 flex items-center justify-center"
                title="Delete Document"
              >
                {isDeleting ? <Loader2 className="w-4 h-4 animate-spin text-rose-500" /> : <Trash2 className="w-4 h-4" />}
              </button>
            )}
          </div>

          <div className="flex items-center space-x-2 bg-white p-2 rounded-xl border border-slate-200 shadow-sm">
            <Globe className="w-4 h-4 text-slate-500 ml-1" />
            <select 
              value={language}
              onChange={(e) => {
                setLanguage(e.target.value as 'en' | 'hi' | 'gu');
                setComplianceData(null);
              }}
              className="bg-transparent border-none text-sm font-medium focus:ring-0 cursor-pointer outline-none text-slate-700 pr-2"
            >
              <option value="en">English</option>
              <option value="hi">हिंदी</option>
              <option value="gu">ગુજરાતી</option>
            </select>
          </div>

          <button 
            onClick={runAudit}
            disabled={!documentId || isLoading}
            className="flex items-center gap-2 bg-indigo-600 text-white px-5 py-2.5 rounded-xl font-medium shadow-sm shadow-indigo-200 hover:bg-indigo-700 transition disabled:opacity-50"
          >
            {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <ShieldAlert className="w-4 h-4" />}
            {t.runAuditBtn}
          </button>
          
          {complianceData && (
            <button 
              onClick={handleDownloadPDF}
              className="flex items-center gap-2 bg-white border border-slate-200 text-slate-700 px-5 py-2.5 rounded-xl font-medium shadow-sm hover:bg-slate-50 transition"
            >
              <Download className="w-4 h-4" />
              {t.downloadBtn}
            </button>
          )}
        </div>
      </div>

      {!documentId && !isLoading && (
        <div className="p-12 text-center bg-slate-50 rounded-3xl border border-dashed border-slate-300">
          <FileSearch className="w-12 h-12 text-slate-400 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-slate-700">{t.docIdMissing}</h3>
        </div>
      )}

      {isLoading && (
        <div className="p-20 text-center bg-white rounded-3xl border border-slate-200 shadow-sm flex flex-col items-center justify-center space-y-4">
          <Loader2 className="w-10 h-10 text-indigo-600 animate-spin" />
          <h3 className="text-xl font-semibold text-slate-700">{t.analyzing}</h3>
        </div>
      )}

      {!isLoading && !complianceData && documentId && (
        <div className="p-12 text-center bg-slate-50 rounded-3xl border border-dashed border-slate-300">
          <ShieldAlert className="w-12 h-12 text-slate-400 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-slate-700">{t.noData}</h3>
        </div>
      )}

      {/* PDF Container */}
      {!isLoading && complianceData && (
        <div ref={reportRef} className="space-y-8 bg-white p-6 md:p-10 rounded-3xl border border-slate-200 shadow-sm" style={{ minHeight: '800px' }}>
          
          <div className="text-center mb-10">
            <h1 className="text-4xl font-black text-slate-900 mb-2">LoanSarthi</h1>
            <h2 className="text-xl font-semibold text-slate-500 uppercase tracking-widest">{t.title}</h2>
          </div>

          <div className={`p-8 rounded-3xl border ${StatusConfig.border} ${StatusConfig.bg} flex flex-col md:flex-row items-center justify-between gap-6`}>
            <div className="flex items-center gap-6">
              <div className={`w-20 h-20 rounded-2xl bg-white flex items-center justify-center border ${StatusConfig.border} shadow-sm`}>
                <Icon className={`w-10 h-10 ${StatusConfig.color}`} />
              </div>
              <div>
                <h2 className="text-sm font-semibold uppercase tracking-widest text-slate-500 mb-1">{t.auditStatus}</h2>
                <div className={`text-4xl font-black ${StatusConfig.color}`}>{complianceData.status}</div>
              </div>
            </div>
            <div className="text-center md:text-right">
              <div className="text-5xl font-bold text-slate-900">{complianceData.score}<span className="text-2xl text-slate-400">/100</span></div>
              <div className="text-sm text-slate-500 mt-1">{t.complianceScore}</div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-8 mt-8">
            {/* Issues Box */}
            <div className="border border-rose-200 rounded-3xl p-6 bg-white">
              <h3 className="text-xl font-bold text-rose-600 flex items-center gap-2 mb-6">
                <AlertOctagon className="w-5 h-5" /> {t.requiresAttention}
              </h3>
              <div className="space-y-4">
                {complianceData.detectedIssues?.map((issue: any) => (
                  <div key={issue.id} className="p-4 bg-rose-50/50 rounded-2xl border border-rose-100">
                    <div className="flex justify-between items-start mb-2">
                      <span className="text-sm font-semibold text-rose-700 bg-rose-100 px-3 py-1 rounded-md">{issue.type}</span>
                      <span className="text-xs text-slate-600 font-medium px-2 py-1 bg-white border border-slate-200 rounded-md">{t.severity}: {issue.severity}</span>
                    </div>
                    <p className="text-slate-700 text-sm md:text-base font-medium leading-relaxed mt-2">"{issue.clause}"</p>
                  </div>
                ))}
                {(!complianceData.detectedIssues || complianceData.detectedIssues.length === 0) && (
                  <p className="text-slate-500 italic">No critical issues detected.</p>
                )}
              </div>
            </div>

            {/* Passed Checks Box */}
            <div className="border border-emerald-200 rounded-3xl p-6 bg-white">
              <h3 className="text-xl font-bold text-emerald-600 flex items-center gap-2 mb-6">
                <CheckCircle className="w-5 h-5" /> {t.passedChecks}
              </h3>
              <div className="space-y-4">
                {complianceData.passedChecks?.map((check: string, idx: number) => (
                  <div key={idx} className="flex items-start gap-3 p-4 bg-emerald-50 rounded-2xl border border-emerald-100">
                    <CheckCircle className="w-6 h-6 text-emerald-500 shrink-0 mt-0.5" />
                    <p className="text-slate-700 font-medium leading-relaxed">{check}</p>
                  </div>
                ))}
                {(!complianceData.passedChecks || complianceData.passedChecks.length === 0) && (
                  <p className="text-slate-500 italic">No specific passed checks recorded.</p>
                )}
              </div>
            </div>
          </div>
          
          <div className="text-center pt-8 border-t border-slate-200 text-sm text-slate-400">
            {t.subtitle} | LoanSarthi AI
          </div>
        </div>
      )}

      <ConfirmModal
        isOpen={showConfirmDelete}
        onClose={() => setShowConfirmDelete(false)}
        onConfirm={handleDelete}
        title="Delete Document"
        message="Are you sure you want to delete this document? This action cannot be undone and will permanently remove the document and its analysis."
        confirmText="Delete Document"
        type="danger"
        isLoading={isDeleting}
      />
    </div>
  );
};

export default Compliance;
