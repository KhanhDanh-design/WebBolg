import { createClient } from '@/utils/supabase/server'
import Link from 'next/link'
import DeleteButton from '@/components/DeleteButton'

export default async function Home() {
  const supabase = await createClient()
  
  // Fetch danh sách bài viết kèm thông tin người đăng
  const { data: posts, error } = await supabase
    .from('posts')
    .select(`
      *,
      profiles (
        full_name,
        username,
        avatar_url
      )
    `)
    .order('inserted_at', { ascending: false })

  // Lấy user hiện tại để kiểm tra quyền xóa
  const { data: { user } } = await supabase.auth.getUser()

  if (error) {
    console.error('Error fetching posts:', error)
  }

  return (
    <div className="max-w-4xl mx-auto py-10 px-4">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Danh sách bài viết</h1>
        {user && (
          <Link
            href="/posts/new"
            className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-md font-medium transition"
          >
            + Viết bài mới
          </Link>
        )}
      </div>

      <div className="grid gap-6">
        {posts && posts.length > 0 ? (
          posts.map((post: any) => (
            <div key={post.id} className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <Link href={`/posts/${post.id}`} className="hover:text-indigo-600 transition-colors">
                    <h2 className="text-xl font-semibold text-gray-800 mb-1">{post.title}</h2>
                  </Link>
                  <div className="flex items-center gap-2 text-sm text-gray-500">
                    <span>Đăng bởi: {post.profiles?.full_name || post.profiles?.username || 'Ẩn danh'}</span>
                    <span>•</span>
                    <span>{new Date(post.inserted_at).toLocaleDateString('vi-VN')}</span>
                    {post.status === 'draft' && (
                      <span className="ml-2 px-2 py-0.5 bg-yellow-100 text-yellow-800 text-xs rounded">Bản nháp</span>
                    )}
                  </div>
                </div>

                {/* Nút Xóa chỉ hiện nếu là chủ sở hữu */}
                {user && user.id === post.user_id && (
                  <DeleteButton postId={post.id} />
                )}
              </div>
              <p className="text-gray-600 whitespace-pre-wrap">{post.content}</p>
            </div>
          ))
        ) : (
          <p className="text-center text-gray-500 py-10">Chưa có bài viết nào.</p>
        )}
      </div>
    </div>
  )
}
