import { useState } from 'react';
import Badge from '../components/ui/Badge.jsx';
import Button from '../components/ui/Button.jsx';
import Modal from '../components/ui/Modal.jsx';
import PageHeader from '../components/ui/PageHeader.jsx';
import PermissionNotice from '../components/ui/PermissionNotice.jsx';
import { useApp } from '../context/AppContext.jsx';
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
  const { addActivity, currentUser, documents, setDocuments } = useApp();
  const [file, setFile] = useState(null);
  const [previewDocument, setPreviewDocument] = useState(null);
  const canUpload = can(currentUser, 'upload_document');
  const canPreview = can(currentUser, 'preview_document');
  const canDownload = can(currentUser, 'download_document');

  const handleUpload = (event) => {
    event.preventDefault();
    if (!file || !canUpload) return;

    const document = {
      id: `DOC-${Date.now().toString().slice(-4)}`,
      name: file.name,
      type: inferType(file.name),
      uploadDate: new Date().toISOString().slice(0, 10),
      status: 'Under Review',
    };

    setDocuments((items) => [document, ...items]);
    addActivity(`Document uploaded: ${file.name}`);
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

      {!canUpload ? <PermissionNotice>Document upload is available to Admin users in this prototype.</PermissionNotice> : null}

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
                {documents.map((document) => (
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
