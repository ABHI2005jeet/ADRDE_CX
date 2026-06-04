import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const dataDir = path.join(__dirname, '..', 'data');
const dataFile = path.join(dataDir, 'dev-db.json');

const initialData = {
  users: [],
  portalStates: [],
  meetings: [],
  notifications: [],
  documents: [],
  messages: [],
  inventory: [],
  letters: [],
  reports: [],
};

function ensureDataFile() {
  if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });
  if (!fs.existsSync(dataFile)) fs.writeFileSync(dataFile, JSON.stringify(initialData, null, 2));
}

function readData() {
  ensureDataFile();
  return JSON.parse(fs.readFileSync(dataFile, 'utf-8'));
}

function writeData(data) {
  ensureDataFile();
  fs.writeFileSync(dataFile, JSON.stringify(data, null, 2));
}

function makeId(prefix = 'id') {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

export const store = {
  all(collection) {
    return readData()[collection] || [];
  },
  findById(collection, id) {
    return this.all(collection).find((item) => String(item._id) === String(id) || String(item.id) === String(id));
  },
  findOne(collection, predicate) {
    return this.all(collection).find(predicate);
  },
  create(collection, input) {
    const data = readData();
    const item = {
      _id: input._id || makeId(collection),
      ...input,
      createdAt: input.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    data[collection] = [item, ...(data[collection] || [])];
    writeData(data);
    return item;
  },
  update(collection, id, input) {
    const data = readData();
    data[collection] = (data[collection] || []).map((item) =>
      String(item._id) === String(id) || String(item.id) === String(id)
        ? { ...item, ...input, updatedAt: new Date().toISOString() }
        : item,
    );
    writeData(data);
    return this.findById(collection, id);
  },
  remove(collection, id) {
    const data = readData();
    data[collection] = (data[collection] || []).filter(
      (item) => String(item._id) !== String(id) && String(item.id) !== String(id),
    );
    writeData(data);
  },
  upsertPortalState(userId, state) {
    const data = readData();
    const existingIndex = data.portalStates.findIndex((item) => String(item.userId) === String(userId));
    const next = {
      _id: existingIndex >= 0 ? data.portalStates[existingIndex]._id : makeId('state'),
      userId,
      state,
      updatedAt: new Date().toISOString(),
    };
    if (existingIndex >= 0) data.portalStates[existingIndex] = next;
    else data.portalStates.push(next);
    writeData(data);
    return next;
  },
};
