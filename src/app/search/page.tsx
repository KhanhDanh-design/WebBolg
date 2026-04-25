import { createClient } from '@/utils/supabase/server'
import Link from 'next/link'

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q: string }>
}) {
  const { q } = await searchParams
  const supabase = await createClient()

  const { data: posts } = await supabase
    .from('posts')
    .select('*, profiles(full_name, username)')
    // Sử dụng textSearch trên các cột title và content
    .textSearch('title_content', q, {
      type: 'websearch',
      config: 'english'
    })

  return (
    <div className="max-w-4xl mx-auto py-10 px-4">
      <h1 className="text-2xl font-bold mb-8 text-gray-900">
        Kết quả tìm kiếm cho: "{q}"
      </h1>

      <div className="grid gap-6">
        {posts && posts.length > 0 ? (
          posts.map((post: any) => (
            <div key={post.id} className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
              <Link href={`/posts/${post.id}`}>
                <h2 className="text-xl font-semibold text-indigo-600 hover:underline mb-2">{post.title}</h2>
              </Link>
              <p className="text-gray-600 line-clamp-3">{post.content}</p>
            </div>
          ))
        ) : (
          <p className="text-gray-500">Không tìm thấy bài viết nào phù hợp.</p>
        )}
      </div>
    </div>
  )
}
