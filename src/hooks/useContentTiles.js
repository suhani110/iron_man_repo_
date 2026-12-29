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

const CATEGORY_NAMES = new Map([
  ['ai & ml', 'AI & ML'],
  ['robotics', 'Robotics'],
  ['courses', 'Courses'],
  ['course', 'Courses'],
  ['electronics', 'Electronics'],
  ['videos', 'Videos'],
  ['video', 'Videos'],
]);

function normalizeTile(item, index) {
  const data = item.data();
  const rawOrder = Number(data.order);
  const rawLikes = Number(data.likes);
  const rawCategory = String(data.category ?? '').trim();
  const rawType = String(data.type ?? '').trim().toLowerCase();

  return {
    id: item.id,
    ...data,
    order: Number.isFinite(rawOrder) ? rawOrder : index + 1,
    likes: Number.isFinite(rawLikes) && rawLikes >= 0 ? rawLikes : 0,
    category: CATEGORY_NAMES.get(rawCategory.toLowerCase()) ?? rawCategory,
    type: rawType === 'video' ? 'video' : rawType || 'project',
    imageUrl: String(data.imageUrl ?? '').trim(),
    youtubeUrl: String(data.youtubeUrl ?? '').trim(),
    title: String(data.title ?? '').trim(),
    subtitle: String(data.subtitle ?? '').trim(),
  };
}

export function useContentTiles() {
  const [tiles, setTiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const q = query(collection(db, 'content_tiles'), orderBy('order', 'asc'));

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const docs = snapshot.docs.map(normalizeTile);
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
