import { useEffect, useState } from 'react';
import {
  collection,
  doc,
  increment,
  onSnapshot,
  orderBy,
  query,
  updateDoc,
} from 'firebase/firestore';
import { db } from '../firebase';

export function useContentTiles() {
  const [tiles, setTiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const q = query(collection(db, 'content_tiles'), orderBy('order', 'asc'));

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const docs = snapshot.docs.map((item) => ({
          id: item.id,
          ...item.data(),
        }));
        setTiles(docs);
        setLoading(false);
      },
      (err) => {
        console.error('Firestore fetch error:', err);
        setError('Could not load content tiles. Check your Firebase config and rules.');
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  const likeTile = async (tileId) => {
    try {
      const tileRef = doc(db, 'content_tiles', tileId);
      await updateDoc(tileRef, { likes: increment(1) });
    } catch (err) {
      console.error('Error updating likes:', err);
    }
  };

  return { tiles, loading, error, likeTile };
}