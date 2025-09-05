import React, { createContext, useContext, useEffect, useState } from 'react';
import { getAuth, onAuthStateChanged, signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut, GoogleAuthProvider, signInWithPopup } from 'firebase/auth';
import { getFirestore, doc, setDoc, getDoc, updateDoc } from 'firebase/firestore'; // Importa updateDoc
import { app, auth, db } from '../firebase/firebaseConfig';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [userRole, setUserRole] = useState(null);
  const [loading, setLoading] = useState(true);

  const signup = async (email, password, name, phone) => {
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      await setDoc(doc(db, "users", user.uid), {
        email: user.email,
        name: name,
        phone: phone,
        role: "client"
      });
      return user;
    } catch (err) {
      throw err;
    }
  };

  const login = (email, password) => {
    return signInWithEmailAndPassword(auth, email, password);
  };
  
  // CORREÇÃO: Função de login com Google mais robusta
  const signInWithGoogle = async () => {
    const provider = new GoogleAuthProvider();
    const result = await signInWithPopup(auth, provider);
    const user = result.user;

    const userDocRef = doc(db, 'users', user.uid);
    const userDoc = await getDoc(userDocRef);

    if (userDoc.exists()) {
      // Se o usuário já existe, apenas atualiza o nome (caso tenha mudado no Google)
      await updateDoc(userDocRef, {
        name: user.displayName || userDoc.data().name,
      });
    } else {
      // Se for o primeiro login, cria o documento completo
      await setDoc(userDocRef, {
        email: user.email,
        name: user.displayName || '', 
        role: 'client'
      });
    }
    return result;
  };
  
  const logout = () => {
    return signOut(auth);
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        const userDocRef = doc(db, 'users', user.uid);
        const userDoc = await getDoc(userDocRef);

        if (userDoc.exists()) {
          const userData = userDoc.data();
          // CORREÇÃO: Combina os dados do Firebase Auth com os dados do Firestore
          // O nome do Firestore tem prioridade, mas o do Auth é um fallback
          setCurrentUser({ ...user, ...userData, name: userData.name || user.displayName });
          setUserRole(userData.role);
        } else {
          // Lógica para novos usuários sem documento no Firestore (caso de login por Google sem documento)
          await setDoc(userDocRef, {
            email: user.email,
            role: 'client',
            name: user.displayName || '',
          });
          setCurrentUser({ ...user, role: 'client', name: user.displayName || '' });
          setUserRole('client');
        }
      } else {
        setCurrentUser(null);
        setUserRole(null);
      }
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  const value = {
    currentUser,
    userRole,
    login,
    signup,
    logout,
    signInWithGoogle,
    loading
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
};