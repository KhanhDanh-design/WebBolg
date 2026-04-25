'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/utils/supabase/client'
import { useRouter } from 'next/navigation'

export default function LikeButton({ postId, initialLikes, userId }: { postId: string, initialLikes: any[], userId?: string }) {
  const [likes, setLikes] = useState(initialLikes)
  const isLiked = userId ? likes.some(like => like.user_id === userId) : false
  const supabase = createClient()
  const router = useRouter()

  const toggleLike = async () => {
    if (!userId) return router.push('/login')

    if (isLiked) {
      await supabase.from('likes').delete().match({ post_id: postId, user_id: userId })
      setLikes(prev => prev.filter(l => l.user_id !== userId))
    } else {
      const newLike = { post_id: postId, user_id: userId }
      await supabase.from('likes').insert([newLike])
      setLikes(prev => [...prev, newLike])
    }
    router.refresh()
  }

  return (
    <button 
      onClick={toggleLike}
      className={`flex items-center gap-1 text-sm font-medium transition ${isLiked ? 'text-red-500' : 'text-gray-500 hover:text-red-500'}`}
    >
      <svg className="w-5 h-5" fill={isLiked ? "currentColor" : "none"} stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
      </svg>
      {likes.length}
    </button>
  )
}
