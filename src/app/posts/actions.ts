'use server'

import { createClient } from '@/utils/supabase/server'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'

export async function createPost(formData: FormData) {
  const supabase = await createClient()

  // Lấy thông tin user hiện tại
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    throw new Error('Bạn cần đăng nhập để thực hiện hành động này')
  }

  const title = formData.get('title') as string
  const content = formData.get('content') as string
  const status = formData.get('status') as string || 'published'

  const { error } = await supabase
    .from('posts')
    .insert([
      { 
        title, 
        content, 
        user_id: user.id, // Truyền đúng user_id của người đang đăng nhập
        status 
      }
    ])

  if (error) {
    console.error('Error creating post:', error)
    return { error: error.message }
  }

  revalidatePath('/')
  redirect('/')
}

export async function deletePost(postId: string) {
  const supabase = await createClient()

  // Chúng ta chỉ cần gọi lệnh delete. 
  // RLS trên database sẽ tự động kiểm tra xem user_id có khớp không.
  const { error } = await supabase
    .from('posts')
    .delete()
    .match({ id: postId })

  if (error) {
    console.error('Error deleting post:', error)
    return { error: error.message }
  }

  revalidatePath('/')
}
