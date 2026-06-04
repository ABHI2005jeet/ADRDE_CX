import { useMemo, useState } from 'react';
import Badge from '../components/ui/Badge.jsx';
import Button from '../components/ui/Button.jsx';
import Icon from '../components/ui/Icon.jsx';
import Modal from '../components/ui/Modal.jsx';
import PageHeader from '../components/ui/PageHeader.jsx';
import PermissionNotice from '../components/ui/PermissionNotice.jsx';
import { useApp } from '../context/AppContext.jsx';
import { apiPost } from '../services/apiClient.js';
import { formatDate } from '../utils/formatters.js';
import { can } from '../utils/permissions.js';

const statusTone = {
  Approved: 'success',
  'Under Review': 'info',
  Pending: 'warning',
};

function inferType(fileName) {
  const extension = fileName.split('.').pop()?.toLowerCase();
  if (extension === 'pdf') return 'PDF';
  if (['doc', 'docx'].includes(extension)) return 'DOC';
  return 'Image';
}

export default function DocumentsPage() {
  const { addActivity, addNotification, currentUser, documents, setDocuments, token } = useApp();
  const [file, setFile] = useState(null);
  const [previewDocument, setPreviewDocument] = useState(null);
  const [query, setQuery] = useState('');
  const [type, setType] = useState('All');
  const [status, setStatus] = useState('All');
  const canUpload = can(currentUser, 'upload_document');
  const canPreview = can(currentUser, 'preview_document');
  const canDownload = can(currentUser, 'download_document');

  const filteredDocuments = useMemo(() => {
    return documents.filter((document) => {
      const searchable = `${document.id} ${document.name} ${document.type} ${document.status}`.toLowerCase();
      return (
        searchable.includes(query.toLowerCase()) &&
        (type === 'All' || document.type === type) &&
        (status === 'All' || document.status === status)
      );
    });
  }, [documents, query, status, type]);

  const handleUpload = async (event) => {
    event.preventDefault();
    if (!file || !canUpload) return;

    let document = {
      id: `DOC-${Date.now().toString().slice(-4)}`,
      name: file.name,
      type: inferType(file.name),
      uploadDate: new Date().toISOString().slice(0, 10),
      status: 'Under Review',
    };

    if (token) {
      try {
        const body = new FormData();
        body.append('file', file);
        body.append('department', currentUser.department || '');
        body.append('documentType', inferType(file.name));
        const response = await apiPost('/documents/upload', body, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        document = {
          id: response.data._id || response.data.id || document.id,
          name: response.data.originalName || file.name,
          type: inferType(file.name),
          uploadDate: new Date(response.data.createdAt || Date.now()).toISOString().slice(0, 10),
          status: response.data.approvalStatus || 'Pending',
        };
      } catch {
        addNotification('Upload fallback', 'Backend upload unavailable. Document saved in local portal state.', 'Document');
      }
    }

    setDocuments((items) => [document, ...items]);
    addActivity(`Document uploaded: ${file.name}`);
    addNotification('Document uploaded', `${file.name} added to the document center.`, 'Document');
    setFile(null);
    event.currentTarget.reset();
  };

  const downloadMockFile = (document) => {
    const blob = new Blob([`Mock document download for ${document.name}`], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = window.document.createElement('a');
    link.href = url;
    link.download = document.name;
    window.document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="animate-fade-in">
      <PageHeader
        description="Mock upload and review center for PDF, DOC, and image files."
        eyebrow="Documents"
        title="Document Center"
      />

      {!canUpload ? <PermissionNotice>Document upload is available to Para Head, Scientist, and Technical Engineer roles.</PermissionNotice> : null}

      <section className="mt-6 grid gap-6 xl:grid-cols-[380px_1fr]">
        <form className="surface p-5" onSubmit={handleUpload}>
          <h2 className="text-base font-semibold text-slate-950 dark:text-white">Upload Document</h2>
          <div className="mt-5 space-y-4">
            <label className="block">
              <span className="label mb-2 block">Accepted file</span>
              <input
                accept=".pdf,.doc,.docx,image/*"
                className="field"
                disabled={!canUpload}
                onChange={(event) => setFile(event.target.files?.[0] || null)}
                type="file"
              />
            </label>
            <Button className="w-full" disabled={!file || !canUpload} icon="upload" type="submit">
              Upload
            </Button>
          </div>
        </form>

        <section className="surface overflow-hidden">
          <div className="border-b border-slate-200 p-5 dark:border-slate-800">
            <h2 className="text-base font-semibold text-slate-950 dark:text-white">Uploaded Documents</h2>
          </div>
          <div className="grid gap-3 border-b border-slate-200 p-5 dark:border-slate-800 md:grid-cols-[1fr_160px_180px]">
            <label className="relative block">
              <Icon name="search" className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input className="field pl-9" onChange={(event) => setQuery(event.target.value)} placeholder="Search documents" value={query} />
            </label>
            <select className="field" onChange={(event) => setType(event.target.value)} value={type}>
              {['All', 'PDF', 'DOC', 'Image'].map((item) => (
                <option key={item} value={item}>
                  {item} Type
                </option>
              ))}
            </select>
            <select className="field" onChange={(event) => setStatus(event.target.value)} value={status}>
              {['All', 'Approved', 'Under Review', 'Pending'].map((item) => (
                <option key={item} value={item}>
                  {item} Status
                </option>
              ))}
            </select>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-left dark:divide-slate-800">
              <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500 dark:bg-slate-900 dark:text-slate-400">
                <tr>
                  <th className="px-5 py-3">File Name</th>
                  <th className="px-5 py-3">Type</th>
                  <th className="px-5 py-3">Upload Date</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {filteredDocuments.map((document) => (
                  <tr key={document.id}>
                    <td className="px-5 py-4 text-sm font-semibold text-slate-900 dark:text-white">{document.name}</td>
                    <td className="px-5 py-4 text-sm text-slate-600 dark:text-slate-300">{document.type}</td>
                    <td className="px-5 py-4 text-sm text-slate-600 dark:text-slate-300">{formatDate(document.uploadDate)}</td>
                    <td className="px-5 py-4">
                      <Badge tone={statusTone[document.status]}>{document.status}</Badge>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex flex-wrap gap-2">
                        <Button disabled={!canPreview} onClick={() => setPreviewDocument(document)} size="sm" variant="secondary">
                          Preview
                        </Button>
                        <Button
                          disabled={!canDownload}
                          icon="download"
                          onClick={() => downloadMockFile(document)}
                          size="sm"
                          variant="secondary"
                        >
                          Download
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </section>

      <Modal onClose={() => setPreviewDocument(null)} open={Boolean(previewDocument)} title="Document Preview">
        {previewDocument ? (
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-6 dark:border-slate-800 dark:bg-slate-950">
            <p className="label mb-2">Mock preview</p>
            <h3 className="text-lg font-semibold text-slate-950 dark:text-white">{previewDocument.name}</h3>
            <p className="mt-3 text-sm text-slate-600 dark:text-slate-300">
              File type: {previewDocument.type} | Status: {previewDocument.status}
            </p>
          </div>
        ) : null}
      </Modal>
    </div>
  );
}
