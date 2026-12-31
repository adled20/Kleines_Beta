import {
  doc,
  setDoc,
  deleteDoc,
  collection,
  getDocs
} from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js';
import { db } from './firebaseConfig.js';

export async function getStaffList() {
  const snap = await getDocs(collection(db, 'staff'));
  return snap.docs.map((d) => ({ email: d.id, ...d.data() }));
}

export async function addStaffMember(name, email) {
  const cleanEmail = email.trim().toLowerCase();
  const data = {
    name: name.trim(),
    email: cleanEmail,
    role: 'employee',
    createdAt: new Date().toISOString()
  };
  await setDoc(doc(db, 'staff', cleanEmail), data);
  return data;
}

export async function removeStaffMember(email) {
  await deleteDoc(doc(db, 'staff', email.trim().toLowerCase()));
}
