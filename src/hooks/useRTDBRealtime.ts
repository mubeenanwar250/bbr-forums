import { useEffect, useState } from 'react';
<<<<<<< HEAD
import { onAuthStateChanged } from 'firebase/auth';
import { ref, onValue, DataSnapshot } from 'firebase/database';
import { auth, rtdb } from '@/config/firebase';
=======
import { ref, onValue, off, DataSnapshot } from 'firebase/database';
import { rtdb } from '@/config/firebase';
>>>>>>> 0ad78cc98dd25556cccafcd8b8ea23439f1b9a51

export function useRTDBRealtime<T = any>(
  path: string,
  options: { 
    transform?: (snapshot: DataSnapshot) => T[], 
    isList?: boolean 
  } = { isList: true }
) {
  const [data, setData] = useState<T | T[] | null>(options.isList ? [] : null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (!path) {
      setLoading(false);
      return;
    }

<<<<<<< HEAD
    let unsubscribeDb: (() => void) | null = null;
    let active = true;
    let subscribedUid: string | null | undefined = undefined;

    const unsubscribeAuth = onAuthStateChanged(auth, (user) => {
      const uid = user?.uid ?? null;
      if (subscribedUid === uid && unsubscribeDb) return;
      subscribedUid = uid;

      if (unsubscribeDb) {
        unsubscribeDb();
        unsubscribeDb = null;
      }
      if (!active) return;

      setLoading(true);
      setError(null);
      const dbRef = ref(rtdb, path);

      unsubscribeDb = onValue(
        dbRef,
        (snapshot) => {
=======
    setLoading(true);
    const dbRef = ref(rtdb, path);

    const unsubscribe = onValue(
      dbRef,
      (snapshot) => {
>>>>>>> 0ad78cc98dd25556cccafcd8b8ea23439f1b9a51
        if (!options.isList) {
          setData(snapshot.val() as T);
          setLoading(false);
          return;
        }

        let items: T[] = [];
        if (options.transform) {
          items = options.transform(snapshot);
        } else {
          snapshot.forEach((child) => {
            items.push({
              id: child.key,
              ...(child.val() as any),
            } as T);
          });
        }
        
        const getTime = (val: any) => {
          if (!val) return 0;
          if (typeof val === 'number') return val;
          if (typeof val === 'string') return new Date(val).getTime();
          if (typeof val === 'object') {
            // Check for serverTimestamp placeholder { ".sv": "timestamp" }
            if (val['.sv'] === 'timestamp') return Date.now();
            return Date.now(); // Fallback for any other object
          }
          return 0;
        };
        
        // Sort by createdAt ASC by default if not transformed
        if (!options.transform) {
          items.sort((a: any, b: any) => getTime(a.createdAt) - getTime(b.createdAt));
        }

        setData(items);
        setLoading(false);
      },
      (err) => {
        console.error(`RTDB error in ${path}:`, err);
        setError(err);
        setLoading(false);
      }
<<<<<<< HEAD
      );
    });

    return () => {
      active = false;
      unsubscribeAuth();
      if (unsubscribeDb) unsubscribeDb();
    };
=======
    );

    return () => unsubscribe();
>>>>>>> 0ad78cc98dd25556cccafcd8b8ea23439f1b9a51
  }, [path]);

  return { data, loading, error };
}
