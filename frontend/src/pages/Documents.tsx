import { FileText, Download, MoreVertical, Search, Filter, Trash2, Loader2 } from 'lucide-react';
import { useState, useEffect } from 'react';
import { api } from '../services/api';
import { useAuth } from '@clerk/clerk-react';
import ConfirmModal from '../components/ui/ConfirmModal';
import { usePopup } from '../contexts/PopupContext';

const SkeletonRow = () => (
  <div className="flex items-center justify-between p-4 border-b border-border animate-pulse">
    <div className="flex items-center space-x-4">
      <div className="w-10 h-10 bg-secondary rounded-lg" />
      <div className="space-y-2">
        <div className="h-4 w-48 bg-secondary rounded" />
        <div className="h-3 w-24 bg-secondary/50 rounded" />
      </div>
    </div>
    <div className="hidden md:flex space-x-8">
      <div className="h-4 w-20 bg-secondary rounded" />
      <div className="h-4 w-24 bg-secondary rounded" />
    </div>
    <div className="w-8 h-8 bg-secondary rounded-full" />
  </div>
);

const Documents = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [documents, setDocuments] = useState<any[]>([]);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [downloadId, setDownloadId] = useState<string | null>(null);
  const { getToken } = useAuth();
  const { showLoader, hideLoader, toast } = usePopup();

  const fetchDocuments = async () => {
    try {
      const token = await getToken();
      const res = await api.getDocuments(token);
      if (res.documents) {
        setDocuments(res.documents);
      }
    } catch (e) {
      console.error("Failed to fetch documents", e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchDocuments();
  }, [getToken]);

  const confirmDelete = async () => {
    if (!deleteId) return;
    setIsDeleting(true);
    try {
      const token = await getToken();
      await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/documents/${deleteId}`, {
        method: 'DELETE',
        headers: { ...(token ? { Authorization: `Bearer ${token}` } : {}) }
      });
      fetchDocuments();
      setDeleteId(null);
      toast.success('Document Deleted', 'The document has been securely removed.');
    } catch (err) {
      console.error("Error deleting document", err);
      toast.error('Deletion Failed', 'An error occurred while deleting the document.');
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between md:items-end gap-4">
        <div>
          <h1 className="text-3xl font-bold text-foreground mb-2">Documents Vault</h1>
          <p className="text-muted-foreground">Manage and review all your analyzed loan agreements.</p>
        </div>
        <div className="flex space-x-3">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <input 
              type="text" 
              placeholder="Search documents..." 
              className="pl-9 pr-4 py-2 bg-background border border-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all w-full md:w-64 text-foreground"
            />
          </div>
          <button className="p-2 border border-border rounded-xl text-muted-foreground hover:bg-secondary transition-colors">
            <Filter className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="bg-card border border-border rounded-2xl overflow-hidden shadow-sm">
        <div className="grid grid-cols-12 gap-4 p-4 border-b border-border bg-secondary/30 text-sm font-semibold text-muted-foreground">
          <div className="col-span-8 md:col-span-5">Document Name</div>
          <div className="hidden md:block col-span-3">Upload Date</div>
          <div className="hidden md:block col-span-3">Status</div>
          <div className="col-span-4 md:col-span-1 text-right">Actions</div>
        </div>

        <div className="divide-y divide-border">
          {isLoading ? (
            <>
              <SkeletonRow />
              <SkeletonRow />
              <SkeletonRow />
              <SkeletonRow />
            </>
          ) : (
            documents.length > 0 ? documents.map((doc, idx) => (
              <div key={idx} className="grid grid-cols-12 gap-4 p-4 items-center hover:bg-secondary/20 transition-colors">
                <div className="col-span-8 md:col-span-5 flex items-center space-x-3">
                  <div className="w-10 h-10 bg-rose-500/10 rounded-lg flex items-center justify-center shrink-0">
                    <FileText className="w-5 h-5 text-rose-500" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-semibold text-foreground truncate">{doc.name}</p>
                    <p className="text-xs text-muted-foreground">{doc.size ? `${(doc.size / 1024 / 1024).toFixed(2)} MB` : 'Unknown size'}</p>
                  </div>
                </div>
                <div className="hidden md:block col-span-3 text-sm text-muted-foreground">
                  {new Date(doc.createdAt).toLocaleDateString()}
                </div>
                <div className="hidden md:flex col-span-3 items-center">
                  <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-500 border border-emerald-500/20">
                    {doc.status || 'Analyzed'}
                  </span>
                </div>
                <div className="col-span-4 md:col-span-1 flex items-center justify-end space-x-2">
                  <button 
                    onClick={async () => {
                      setDownloadId(doc._id);
                      showLoader("Preparing Download...");
                      try {
                        const token = await getToken();
                        const res = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/reports/download`, {
                          method: 'POST',
                          headers: { 
                            'Content-Type': 'application/json',
                            ...(token ? { Authorization: `Bearer ${token}` } : {})
                          },
                          body: JSON.stringify({
                            documentId: doc.name.replace('.pdf', ''),
                            userName: 'Ashok Kumar',
                            loanDetails: {
                              amount: '₹50,00,000',
                              tenure: '20 Years',
                              interestRate: '8.5%',
                              emi: '₹43,391'
                            },
                            riskScore: 2.5,
                            complianceStatus: 'PASS',
                            hiddenClauses: [],
                            executiveSummary: 'This is a sample generated report for the document.'
                          })
                        });
                        const blob = await res.blob();
                        const url = window.URL.createObjectURL(blob);
                        const a = document.createElement('a');
                        a.href = url;
                        a.download = `LoanSarthi_${doc.name}`;
                        document.body.appendChild(a);
                        a.click();
                        a.remove();
                        toast.success('Download Complete', 'Your document is ready.');
                      } catch (e) {
                        console.error('Download failed', e);
                        toast.error('Download Failed', 'Could not generate report.');
                      } finally {
                        setDownloadId(null);
                        hideLoader();
                      }
                    }}
                    disabled={downloadId === doc._id}
                    className="p-2 text-muted-foreground hover:text-primary hover:bg-primary/10 rounded-lg transition-colors disabled:opacity-50"
                  >
                    {downloadId === doc._id ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
                  </button>
                  <button 
                    onClick={() => setDeleteId(doc._id)}
                    className="p-2 text-muted-foreground hover:text-rose-500 hover:bg-rose-500/10 rounded-lg transition-colors"
                    title="Delete Document"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                  <button className="p-2 text-muted-foreground hover:text-foreground hover:bg-secondary rounded-lg transition-colors hidden sm:block">
                    <MoreVertical className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )) : (
              <div className="p-8 text-center text-muted-foreground">
                <FileText className="w-12 h-12 mx-auto mb-3 opacity-20" />
                <p>No documents found.</p>
              </div>
            )
          )}
          
          {!isLoading && (
            <div className="p-4 text-center">
              <button className="text-sm font-semibold text-primary hover:text-primary/80 transition-colors">
                Load More
              </button>
            </div>
          )}
        </div>
      </div>
      <ConfirmModal
        isOpen={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={confirmDelete}
        title="Delete Document"
        message="Are you sure you want to delete this document from your vault? This action cannot be undone."
        confirmText="Delete Document"
        type="danger"
        isLoading={isDeleting}
      />
    </div>
  );
};

export default Documents;
