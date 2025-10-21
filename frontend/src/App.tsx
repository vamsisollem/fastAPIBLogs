import React, { useEffect, useState } from 'react'
import { MdDelete } from 'react-icons/md'
import { PiNotePencilLight } from 'react-icons/pi'
import BlogModal from './components/BlogModal'

type Blog = { id: string; title: string; content: string }

function App() {
  const [searchTerm, setSearchTerm] = useState('')
  const [blogs, setBlogs] = useState<Blog[]>([])
  const [allBlogs, setAllBlogs] = useState<Blog[]>([]);
  // modal/edit state
  const [editing, setEditing] = useState<Blog | null>(null)
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
  const value = e.target.value;
  setSearchTerm(value);
};
  useEffect(() => {
    void getBlogs()
  }, [])
  useEffect(() => {
    if (searchTerm.trim() === '') {
      setBlogs(allBlogs);
    } else {
      setBlogs(
        allBlogs.filter(
          blog =>
            blog.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
            blog.content.toLowerCase().includes(searchTerm.toLowerCase())
        )
      );
    }
  }, [searchTerm, allBlogs]);
  const getBlogs = async () => {
    try {
      const res = await fetch('http://localhost:8000/blogs')
      if (!res.ok) throw new Error(`Failed to fetch blogs: ${res.status}`)
      const blogsData = await res.json()
      const normalized: Blog[] = (blogsData || []).map((b: any) => ({
        id: b.id || b._id || String(b._id),
        title: b.title,
        content: b.content,
      }))
      setBlogs(normalized)
      setAllBlogs(normalized);
    } catch (error) {
      console.error('Error fetching blogs:', error)
    }
  }
  const handleModalSubmit = async (data: { title: string; content: string }) => {
    try {
      if (editing) {
        // Update existing
        const res = await fetch(`http://localhost:8000/blogs/${editing.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(data),
        })
        if (!res.ok) throw new Error(`Failed to update blog: ${res.status}`)
      } else {
        // Create new
        const res = await fetch('http://localhost:8000/blogs', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(data),
        })
        if (!res.ok) throw new Error(`Failed to post blog: ${res.status}`)
      }
      setModalOpen(false)
      setEditing(null)
      void getBlogs()
    } catch (error) {
      console.error('Error submitting blog:', error)
    }
  }
  const handleDeleteBlog = async (id: string) => {
    try {
      const res = await fetch(`http://localhost:8000/blogs/${id}`, {
        method: 'DELETE',
      })
      if (!res.ok) throw new Error(`Failed to delete blog: ${res.status}`)
      void getBlogs()
    } catch (error) {
      console.error('Error deleting blog:', error)
    }
  }

  const [modalOpen, setModalOpen] = useState(false)
  return (
    <div>
      <h1 className='text-8xl font-bold text-center'>Blog List</h1>
      <div className='flex justify-center mt-10 w-full'>
        <input className='border-2 border-black w-116 h-12 rounded-md p-2' placeholder='Search blogs...' onChange={handleInputChange} value={searchTerm}/>
        <button className='ml-4 p-2 bg-green-500 text-white rounded text-2l cursor-pointer' onClick={() => setModalOpen(true)}>Create Blog</button>
      </div>
      <BlogModal
        open={modalOpen}
        initialData={editing ? { title: editing.title, content: editing.content } : undefined}
        onClose={() => { setModalOpen(false); setEditing(null) }}
        onSubmit={handleModalSubmit}
      />
      {blogs.length === 0 ? (
        <p className='text-center mt-10 text-2l'>No blogs found.</p>
      ) : (
        <div className='grid grid-cols-3 gap-4 mt-10 px-10'>
          {blogs.map((blog) => (
            <div key={blog.id} className='border-2 border-black rounded-md p-4 relative'>
              <h2 className='text-2xl font-bold mb-2'>{blog.title}</h2>
              <button className='absolute top-4 right-20 text-2xl hover:text-3xl' onClick={() => { setEditing(blog); setModalOpen(true) }}><PiNotePencilLight /></button>
              <button className='absolute top-4 right-10 text-2xl hover:text-3xl' onClick={() => void handleDeleteBlog(blog.id)}><MdDelete /></button>
              <p>{blog.content}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default App
