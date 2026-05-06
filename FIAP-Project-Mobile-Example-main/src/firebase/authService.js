import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  sendPasswordResetEmail,
} from 'firebase/auth';
import { auth, hasFirebaseConfig } from './config';

function mockDelay() {
  return new Promise((resolve) => setTimeout(resolve, 250));
}

export async function registerUser(email, password) {
  if (hasFirebaseConfig && auth) {
    return createUserWithEmailAndPassword(auth, email, password);
  }

  await mockDelay();
  return { user: { email } };
}

export async function loginUser(email, password) {
  if (hasFirebaseConfig && auth) {
    return signInWithEmailAndPassword(auth, email, password);
  }

  await mockDelay();
  return { user: { email } };
}

export async function resetUserPassword(email) {
  if (hasFirebaseConfig && auth) {
    return sendPasswordResetEmail(auth, email);
  }

  await mockDelay();
  return true;
}
