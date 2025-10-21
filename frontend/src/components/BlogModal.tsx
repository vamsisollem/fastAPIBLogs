import React from 'react'

type BlogForm = {
  title: string
  content: string
}

type Props = {
  open: boolean
  initialData?: BlogForm
  onClose: () => void
  onSubmit: (data: BlogForm) => void
}

export default function BlogModal({ open, initialData, onClose, onSubmit }: Props) {
  const [form, setForm] = React.useState<BlogForm>(initialData || { title: '', content: '' })

  React.useEffect(() => {
    setForm(initialData || { title: '', content: '' })
  }, [initialData])

  if (!open) return null

  return (
    <div className='fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50'>
      <div className='bg-white p-8 rounded shadow-md relative z-50'>
        <h2 className='text-2xl mb-4'>{initialData ? 'Edit blog' : 'Create your blog'}</h2>
        <button className='absolute top-4 right-4 text-2xl' onClick={onClose}>×</button>
        <form
          onSubmit={(e) => {
            e.preventDefault()
            onSubmit(form)
          }}
        >
          <input
            name='title'
            value={form.title}
            onChange={(e) => setForm(prev => ({ ...prev, title: e.target.value }))}
            className='border-2 border-black w-96 h-12 rounded-md p-2 mb-4'
            placeholder='Blog Title'
          />
          <br />
          <textarea
            name='content'
            value={form.content}
            onChange={(e) => setForm(prev => ({ ...prev, content: e.target.value }))}
            className='border-2 border-black w-96 h-48 rounded-md p-2 mb-4'
            placeholder='Blog Content'
          />
          <br />
          <div className='flex gap-2'>
            <button className='p-2 bg-green-500 text-white rounded' type='submit'>Submit</button>
            <button className='p-2 bg-gray-300 rounded' type='button' onClick={onClose}>Cancel</button>
          </div>
        </form>
      </div>
    </div>
  )
}
