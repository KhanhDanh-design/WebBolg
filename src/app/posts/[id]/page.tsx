import { createClient } from '@/utils/supabase/server'
import { notFound } from 'next/navigation'
import Comments from '@/components/Comments'

export default async function PostDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const supabase = await createClient()

  // Lấy chi tiết bài viết kèm thông tin tác giả
  const { data: post, error } = await supabase
    .from('posts')
    .select(`
      *,
      profiles (
        full_name,
        username
      )
    `)
    .eq('id', id)
    .single()

  if (error || !post) {
    notFound()
  }

  return (
    <div className="max-w-4xl mx-auto py-10 px-4">
      <article className="bg-white p-8 rounded-lg shadow-sm border border-gray-100">
        <h1 className="text-3xl font-bold text-gray-900 mb-4">{post.title}</h1>
        <div className="flex items-center gap-2 text-sm text-gray-500 mb-8 border-b pb-4">
          <span>Tác giả: {post.profiles?.full_name || post.profiles?.username || 'Ẩn danh'}</span>
          <span>•</span>
          <span>{new Date(post.inserted_at).toLocaleDateString('vi-VN')}</span>
        </div>
        <div className="text-gray-700 leading-relaxed whitespace-pre-wrap text-lg">
          {post.content}
        </div>

        {/* Nhúng Component Bình luận ở đây */}
        <Comments postId={post.id} />
      </article>
    </div>
  )
}
