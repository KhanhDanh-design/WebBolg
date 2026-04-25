'use client'

import { deletePost } from '@/app/posts/actions'

export default function DeleteButton({ postId }: { postId: string }) {
  const handleDelete = async () => {
    if (confirm('Bạn có chắc chắn muốn xóa bài viết này không?')) {
      await deletePost(postId)
    }
  }

  return (
    <button
      onClick={handleDelete}
      className="text-red-500 hover:text-red-700 text-sm font-medium p-2"
    >
      Xóa
    </button>
  )
}
