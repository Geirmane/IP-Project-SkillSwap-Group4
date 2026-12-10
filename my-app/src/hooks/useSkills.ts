import { useCallback, useEffect, useRef, useState } from 'react';
import { getAllSkills, subscribeToSkills } from '../firebase/firestore';
import { useAuthContext } from '../context/AuthContext';
import { Skill } from '../types';

export function useSkills() {
  const { firebaseUser, loading: authLoading } = useAuthContext();
  const [skills, setSkills] = useState<Skill[]>([]);
  const [loading, setLoading] = useState(true);
  const isMounted = useRef(true);

  const refreshSkills = useCallback(async () => {
    const latest = await getAllSkills();
    if (!isMounted.current) return;
    setSkills(latest);
    setLoading(false);
  }, []);

  useEffect(() => {
    isMounted.current = true;
    if (authLoading) return;
    if (!firebaseUser) {
      setSkills([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    const unsub = subscribeToSkills((data) => {
      if (!isMounted.current) return;
      setSkills(data);
      setLoading(false);
    });

    return () => {
      isMounted.current = false;
      unsub();
    };
  }, [authLoading, firebaseUser]);

  return { skills, loading, refreshSkills };
}
