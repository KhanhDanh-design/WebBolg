import { createClient } from '@/utils/supabase/server'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'

export default function NewPostPage() {
  async function createPostWithImage(formData: FormData) {
    'use server'
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    const title = formData.get('title') as string
    const content = formData.get('content') as string
    const imageFile = formData.get('image') as File
    let image_url = null

    // Xử lý upload ảnh nếu có
    if (imageFile && imageFile.size > 0) {
      const fileName = `${Date.now()}-${imageFile.name}`
      const { data, error: uploadError } = await supabase.storage
        .from('blog-images')
        .upload(fileName, imageFile)
      
      if (data) {
        const { data: { publicUrl } } = supabase.storage
          .from('blog-images')
          .getPublicUrl(data.path)
        image_url = publicUrl
      }
    }

    // Insert bài viết kèm URL ảnh
    await supabase.from('posts').insert([{ 
      title, 
      content, 
      user_id: user.id, 
      status: 'published', 
      image_url 
    }])

    revalidatePath('/')
    redirect('/')
  }

  return (
    <div className="max-w-2xl mx-auto mt-10 p-6 bg-white rounded-lg shadow-md border border-gray-100">
      <h1 className="text-2xl font-bold mb-6 text-gray-800">Tạo bài viết mới</h1>
      <form action={createPostWithImage} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700">Tiêu đề</label>
          <input name="title" required className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900 bg-white focus:ring-2 focus:ring-indigo-500 outline-none" placeholder="Tiêu đề bài viết..." />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Ảnh bìa bài viết</label>
          <input name="image" type="file" accept="image/*" className="mt-1 block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100 transition" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Nội dung</label>
          <textarea name="content" rows={8} required className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900 bg-white focus:ring-2 focus:ring-indigo-500 outline-none" placeholder="Nội dung bài viết..."></textarea>
        </div>
        <div className="flex justify-end">
          <button type="submit" className="px-6 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 transition font-medium">
            Đăng bài viết
          </button>
        </div>
      </form>
    </div>
  )
}
