import { useEffect, useState } from 'react';
import type { Session } from '@supabase/supabase-js';
import { supabase } from './lib/supabase';
import { Auth } from './components/Auth';

type Audience = 'private' | 'friends' | 'public';

interface Post {
  id: string;
  user_id: string;
  title: string;
  content: string;
  audience: Audience;
  created_at: string;
}

export function App() {
  const [session, setSession] = useState<Session | null>(null);
  const [posts, setPosts] = useState<Post[]>([]);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [audience, setAudience] = useState<Audience>('private');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
    });

    return () => listener.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (session) {
      fetchPosts();
    } else {
      setPosts([]);
    }
  }, [session]);

  async function fetchPosts() {
    setError(null);
    const { data, error: fetchError } = await supabase
      .from('posts')
      .select('*')
      .order('created_at', { ascending: false });

    if (fetchError) {
      setError(fetchError.message);
      return;
    }
    setPosts((data as Post[]) ?? []);
  }

  async function handleCreatePost(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const { error: insertError } = await supabase.from('posts').insert({
      title,
      content,
      audience,
    });

    if (insertError) {
      setError(insertError.message);
      return;
    }

    setTitle('');
    setContent('');
    setAudience('private');
    fetchPosts();
  }

  async function handleDelete(id: string) {
    const { error: deleteError } = await supabase.from('posts').delete().eq('id', id);
    if (deleteError) {
      setError(deleteError.message);
      return;
    }
    setPosts((prev) => prev.filter((p) => p.id !== id));
  }

  if (!session) {
    return <Auth />;
  }

  return (
    <main style={{ maxWidth: 680, margin: '2rem auto', padding: '0 1rem', fontFamily: 'system-ui, sans-serif' }}>
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h1>Unlisted Personal</h1>
        <div>
          <span style={{ marginRight: '1rem', fontSize: '0.9rem' }}>{session.user.email}</span>
          <button onClick={() => supabase.auth.signOut()}>Sign Out</button>
        </div>
      </header>

      <form onSubmit={handleCreatePost} style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '2rem' }}>
        <input
          type="text"
          placeholder="Title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
          style={{ padding: '0.6rem' }}
        />
        <textarea
          placeholder="Write something..."
          value={content}
          onChange={(e) => setContent(e.target.value)}
          rows={4}
          required
          style={{ padding: '0.6rem' }}
        />
        <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
          <label>
            Audience:{' '}
            <select value={audience} onChange={(e) => setAudience(e.target.value as Audience)}>
              <option value="private">Private (Only me)</option>
              <option value="friends">Friends</option>
              <option value="public">Public</option>
            </select>
          </label>
          <button type="submit" style={{ marginLeft: 'auto', padding: '0.5rem 1rem', cursor: 'pointer' }}>
            Save Entry
          </button>
        </div>
      </form>

      {error && <p style={{ color: 'crimson' }}>{error}</p>}

      <section style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        {posts.map((post) => (
          <article key={post.id} style={{ border: '1px solid #ddd', borderRadius: 8, padding: '1rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ margin: 0 }}>{post.title}</h3>
              <span style={{ fontSize: '0.8rem', padding: '0.2rem 0.5rem', background: '#eee', borderRadius: 4 }}>
                {post.audience}
              </span>
            </div>
            <p style={{ whiteSpace: 'pre-wrap' }}>{post.content}</p>
            {post.user_id === session.user.id && (
              <button onClick={() => handleDelete(post.id)} style={{ fontSize: '0.85rem', cursor: 'pointer' }}>
                Delete
              </button>
            )}
          </article>
        ))}
        {posts.length === 0 && <p>No entries yet.</p>}
      </section>
    </main>
  );
}

export default App;