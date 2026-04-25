import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'

export default async function ProfilePage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single()

  async function updateProfile(formData: FormData) {
    'use server'
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    
    const full_name = formData.get('full_name') as string
    const avatar_url = formData.get('avatar_url') as string

    await supabase
      .from('profiles')
      .update({ full_name, avatar_url, updated_at: new Date().toISOString() })
      .eq('id', user?.id)

    revalidatePath('/profile')
  }

  return (
    <div className="max-w-md mx-auto mt-10 p-8 bg-white rounded-xl shadow-lg border border-gray-100">
      <h1 className="text-2xl font-bold mb-6 text-gray-900">Hồ sơ cá nhân</h1>
      <form action={updateProfile} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700">Email (Không thể sửa)</label>
          <input type="text" disabled value={user.email} className="mt-1 block w-full px-3 py-2 bg-gray-100 border border-gray-300 rounded-md text-gray-500" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Họ và tên</label>
          <input name="full_name" type="text" defaultValue={profile?.full_name || ''} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900 bg-white" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Avatar URL</label>
          <input name="avatar_url" type="text" defaultValue={profile?.avatar_url || ''} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900 bg-white" />
        </div>
        <button type="submit" className="w-full bg-indigo-600 text-white py-2 rounded-md hover:bg-indigo-700 transition">
          Lưu thay đổi
        </button>
      </form>
    </div>
  )
}
