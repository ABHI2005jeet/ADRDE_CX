import { useMemo, useState } from 'react';
import Badge from '../components/ui/Badge.jsx';
import Button from '../components/ui/Button.jsx';
import Icon from '../components/ui/Icon.jsx';
import PageHeader from '../components/ui/PageHeader.jsx';
import PermissionNotice from '../components/ui/PermissionNotice.jsx';
import { useApp } from '../context/AppContext.jsx';
import { formatDate } from '../utils/formatters.js';
import { can } from '../utils/permissions.js';

const emptyItem = {
  name: '',
  category: 'Asset',
  department: 'Instrumentation',
  status: 'Available',
  quantity: 1,
};

const statusTone = {
  Available: 'success',
  'In Use': 'info',
  Requested: 'warning',
  Maintenance: 'danger',
};

export default function InventoryPage() {
  const { addActivity, addNotification, currentUser, inventory, setInventory } = useApp();
  const [form, setForm] = useState(emptyItem);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');
  const [status, setStatus] = useState('All');
  const canManage = can(currentUser, 'manage_inventory');
  const canRequest = can(currentUser, 'inventory_requests');

  const filteredInventory = useMemo(() => {
    return inventory.filter((item) => {
      const searchable = `${item.id} ${item.name} ${item.department} ${item.category}`.toLowerCase();
      return (
        searchable.includes(query.toLowerCase()) &&
        (category === 'All' || item.category === category) &&
        (status === 'All' || item.status === status)
      );
    });
  }, [category, inventory, query, status]);

  const updateField = (field, value) => setForm((current) => ({ ...current, [field]: value }));

  const addInventoryItem = (event) => {
    event.preventDefault();
    if (!canManage && !canRequest) return;

    const item = {
      id: `INV-${Date.now().toString().slice(-3)}`,
      ...form,
      quantity: Number(form.quantity),
      status: canManage ? form.status : 'Requested',
      lastUpdated: new Date().toISOString().slice(0, 10),
    };

    setInventory((items) => [item, ...items]);
    addActivity(`Inventory updated: ${item.name}`, currentUser.role);
    addNotification('Inventory updated', `${item.name} added to inventory tracking.`, 'Inventory');
    setForm(emptyItem);
  };

  return (
    <div className="animate-fade-in">
      <PageHeader
        description="Track assets, equipment, requests, and inventory status using mock local data."
        eyebrow="Assets"
        title="Inventory"
      />

      {!canManage && !canRequest ? <PermissionNotice>Inventory changes are available to technical and authorized support roles.</PermissionNotice> : null}

      <section className="grid gap-6 xl:grid-cols-[380px_1fr]">
        <form className="surface p-5" onSubmit={addInventoryItem}>
          <h2 className="text-base font-semibold text-slate-950 dark:text-white">
            {canManage ? 'Add Inventory Item' : 'Raise Inventory Request'}
          </h2>
          <div className="mt-5 space-y-4">
            <label className="block">
              <span className="label mb-2 block">Item Name</span>
              <input
                className="field"
                disabled={!canManage && !canRequest}
                onChange={(event) => updateField('name', event.target.value)}
                required
                value={form.name}
              />
            </label>
            <label className="block">
              <span className="label mb-2 block">Category</span>
              <select className="field" disabled={!canManage && !canRequest} onChange={(event) => updateField('category', event.target.value)} value={form.category}>
                {['Asset', 'Equipment', 'Request'].map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="label mb-2 block">Department</span>
              <input
                className="field"
                disabled={!canManage && !canRequest}
                onChange={(event) => updateField('department', event.target.value)}
                required
                value={form.department}
              />
            </label>
            <label className="block">
              <span className="label mb-2 block">Quantity</span>
              <input
                className="field"
                disabled={!canManage && !canRequest}
                min="1"
                onChange={(event) => updateField('quantity', event.target.value)}
                required
                type="number"
                value={form.quantity}
              />
            </label>
            {canManage ? (
              <label className="block">
                <span className="label mb-2 block">Status</span>
                <select className="field" onChange={(event) => updateField('status', event.target.value)} value={form.status}>
                  {['Available', 'In Use', 'Requested', 'Maintenance'].map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </label>
            ) : null}
            <Button className="w-full" disabled={!canManage && !canRequest} icon="plus" type="submit">
              {canManage ? 'Add Item' : 'Submit Request'}
            </Button>
          </div>
        </form>

        <section className="surface overflow-hidden">
          <div className="grid gap-3 border-b border-slate-200 p-5 dark:border-slate-800 md:grid-cols-[1fr_160px_160px]">
            <label className="relative block">
              <Icon name="search" className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input className="field pl-9" onChange={(event) => setQuery(event.target.value)} placeholder="Search inventory" value={query} />
            </label>
            <select className="field" onChange={(event) => setCategory(event.target.value)} value={category}>
              {['All', 'Asset', 'Equipment', 'Request'].map((item) => (
                <option key={item} value={item}>
                  {item} Category
                </option>
              ))}
            </select>
            <select className="field" onChange={(event) => setStatus(event.target.value)} value={status}>
              {['All', 'Available', 'In Use', 'Requested', 'Maintenance'].map((item) => (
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
                  <th className="px-5 py-3">Item ID</th>
                  <th className="px-5 py-3">Name</th>
                  <th className="px-5 py-3">Category</th>
                  <th className="px-5 py-3">Department</th>
                  <th className="px-5 py-3">Qty</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3">Updated</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {filteredInventory.map((item) => (
                  <tr key={item.id}>
                    <td className="px-5 py-4 text-sm font-semibold text-slate-900 dark:text-white">{item.id}</td>
                    <td className="px-5 py-4 text-sm text-slate-700 dark:text-slate-200">{item.name}</td>
                    <td className="px-5 py-4 text-sm text-slate-600 dark:text-slate-300">{item.category}</td>
                    <td className="px-5 py-4 text-sm text-slate-600 dark:text-slate-300">{item.department}</td>
                    <td className="px-5 py-4 text-sm text-slate-600 dark:text-slate-300">{item.quantity}</td>
                    <td className="px-5 py-4">
                      <Badge tone={statusTone[item.status] || 'neutral'}>{item.status}</Badge>
                    </td>
                    <td className="px-5 py-4 text-sm text-slate-600 dark:text-slate-300">{formatDate(item.lastUpdated)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </section>
    </div>
  );
}
