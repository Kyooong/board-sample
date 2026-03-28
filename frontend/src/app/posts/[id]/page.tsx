'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { ChevronLeft, Trash2, Calendar } from 'lucide-react';
import Link from 'next/link';

interface Post {
  id: string;
  title: string;
  content: string;
  created_at: string;
}

export default function PostDetail() {
  const [post, setPost] = useState<Post | null>(null);
  const [loading, setLoading] = useState(true);
  const params = useParams();
  const router = useRouter();

  useEffect(() => {
    const fetchPost = async () => {
      try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'}/api/v1/posts/${params.id}`);
        if (res.ok) {
          const data = await res.json();
          setPost(data);
        } else {
          router.push('/');
        }
      } catch (error) {
        console.error('Failed to fetch post:', error);
      } finally {
        setLoading(false);
      }
    };

    if (params.id) fetchPost();
  }, [params.id, router]);

  const handleDelete = async () => {
    if (!confirm('정말로 이 게시글을 삭제하시겠습니까?')) return;

    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'}/api/v1/posts/${params.id}`, {
        method: 'DELETE',
      });

      if (res.ok) {
        router.push('/');
      }
    } catch (error) {
      console.error('Failed to delete post:', error);
    }
  };

  if (loading) return <div className="text-center py-20 text-slate-500">불러오는 중...</div>;
  if (!post) return null;

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex justify-between items-center">
        <Link href="/" className="flex items-center text-slate-500 hover:text-slate-800 transition group">
          <ChevronLeft className="group-hover:-translate-x-1 transition" />
          <span>목록으로 돌아가기</span>
        </Link>
        <button
          onClick={handleDelete}
          className="flex items-center gap-1 text-red-500 hover:text-red-700 transition"
        >
          <Trash2 size={18} />
          <span>삭제</span>
        </button>
      </div>

      <article className="bg-white border rounded-2xl p-8 shadow-sm space-y-6">
        <header className="space-y-4 border-b pb-6">
          <h2 className="text-4xl font-bold text-slate-800">{post.title}</h2>
          <div className="flex items-center text-slate-400 gap-2">
            <Calendar size={16} />
            <time>{new Date(post.created_at).toLocaleString()}</time>
          </div>
        </header>

        <div className="text-slate-700 leading-relaxed whitespace-pre-wrap text-lg">
          {post.content}
        </div>
      </article>
    </div>
  );
}
