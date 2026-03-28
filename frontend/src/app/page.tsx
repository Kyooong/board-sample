'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { PlusCircle, MessageSquare } from 'lucide-react';

interface Post {
  id: string;
  title: string;
  content: string;
  created_at: string;
}

export default function Home() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPosts = async () => {
      try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'}/api/v1/posts`);
        const data = await res.json();
        setPosts(data);
      } catch (error) {
        console.error('Failed to fetch posts:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchPosts();
  }, []);

  if (loading) {
    return <div className="text-center py-10 text-slate-500">불러오는 중...</div>;
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex justify-between items-center pb-4 border-b">
        <h2 className="text-3xl font-bold text-slate-800">최신 게시글</h2>
        <Link 
          href="/posts/new" 
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition shadow-sm"
        >
          <PlusCircle size={20} />
          <span>새 글 작성</span>
        </Link>
      </div>

      {posts.length === 0 ? (
        <div className="bg-slate-50 border border-dashed border-slate-300 rounded-xl p-20 text-center text-slate-500">
          작성된 게시글이 없습니다. 첫 글을 작성해 보세요!
        </div>
      ) : (
        <div className="grid gap-4">
          {posts.map((post) => (
            <Link 
              key={post.id} 
              href={`/posts/${post.id}`}
              className="bg-white border rounded-xl p-5 hover:border-blue-400 hover:shadow-md transition group"
            >
              <div className="flex justify-between items-start">
                <div className="space-y-2">
                  <h3 className="text-xl font-semibold text-slate-800 group-hover:text-blue-600 transition">
                    {post.title}
                  </h3>
                  <p className="text-slate-600 line-clamp-2">{post.content}</p>
                  <div className="text-sm text-slate-400 pt-2">
                    {new Date(post.created_at).toLocaleDateString()}
                  </div>
                </div>
                <div className="text-slate-300 group-hover:text-blue-200">
                  <MessageSquare size={32} />
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
