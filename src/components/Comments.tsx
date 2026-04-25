'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/utils/supabase/client'

interface Comment {
  id: string
  content: string
  user_id: string
  inserted_at: string
  profiles?: {
    full_name: string | null
    username: string | null
  }
}

export default function Comments({ postId }: { postId: string }) {
  const [comments, setComments] = useState<Comment[]>([])
  const [newComment, setNewComment] = useState('')
  const [user, setUser] = useState<any>(null)
  const supabase = createClient()

  useEffect(() => {
    // 1. Kiểm tra session người dùng
    const getUser = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      setUser(user)
    }
    getUser()

    // 2. Fetch danh sách bình luận cũ kèm profile
    const fetchComments = async () => {
      const { data } = await supabase
        .from('comments')
        .select('*, profiles(full_name, username)')
        .eq('post_id', postId)
        .order('inserted_at', { ascending: true })
      
      if (data) setComments(data as any)
    }
    fetchComments()

    // 3. THIẾT LẬP REALTIME
    // Lắng nghe sự kiện INSERT trên bảng comments của bài viết này
    const channel = supabase
      .channel(`comments-realtime-${postId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'comments',
          filter: `post_id=eq.${postId}`,
        },
        async (payload) => {
          // Khi có comment mới, fetch thêm thông tin profile của người đó
          const { data: newCommentData } = await supabase
            .from('comments')
            .select('*, profiles(full_name, username)')
            .eq('id', payload.new.id)
            .single()

          if (newCommentData) {
            setComments((prev) => [...prev, newCommentData as any])
          }
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [postId, supabase])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newComment.trim()) return

    const { error } = await supabase.from('comments').insert([
      {
        content: newComment,
        post_id: postId,
        user_id: user.id,
      },
    ])

    if (error) {
      alert(error.message)
    } else {
      setNewComment('')
    }
  }

  return (
    <div className="mt-10 border-t pt-8">
      <h3 className="text-xl font-bold mb-4 text-gray-900">Bình luận ({comments.length})</h3>

      {/* Form thêm bình luận */}
      {user ? (
        <form onSubmit={handleSubmit} className="mb-8">
          <textarea
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-gray-900 bg-white"
            placeholder="Viết bình luận của bạn..."
            rows={3}
          />
          <button
            type="submit"
            className="mt-2 bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700 transition"
          >
            Gửi bình luận
          </button>
        </form>
      ) : (
        <p className="mb-8 text-gray-500 italic">Vui lòng đăng nhập để bình luận.</p>
      )}

      {/* Danh sách bình luận */}
      <div className="space-y-4">
        {comments.map((comment) => (
          <div key={comment.id} className="bg-gray-50 p-4 rounded-lg">
            <div className="flex justify-between items-center mb-2">
              <span className="font-semibold text-gray-800 text-sm">
                {comment.profiles?.full_name || comment.profiles?.username || 'Ẩn danh'}
              </span>
              <span className="text-gray-400 text-xs">
                {new Date(comment.inserted_at).toLocaleString('vi-VN')}
              </span>
            </div>
            <p className="text-gray-700 text-sm">{comment.content}</p>
          </div>
        ))}
      </div>
    </div>
  )
}
