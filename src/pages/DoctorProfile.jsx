// src/pages/DoctorProfile.jsx
import React, { useEffect, useState, useRef } from 'react'
import { motion } from 'framer-motion'
import { supabase } from '../lib/supabase'
import { getDoctorByUserId, updateDoctor } from '../lib/api'
import { uploadFile, deleteFile, pathFromPublicUrl } from '../lib/storage'
import { formatDoctorName, stripDoctorTitle } from '../lib/formatters'
import { Upload, RefreshCw, Trash2, MoreVertical } from 'lucide-react'
import BackButton from '../components/BackButton'

const STORAGE_BUCKET = 'profile-pictures'

const ImageActionsDropdown = React.forwardRef(
  (
    {
      isOpen,
      onToggle,
      onUpload,
      onReplace,
      onDelete,
      hasImage,
      uploading,
      deleting,
    },
    ref
  ) => (
    <div className="relative inline-flex" ref={ref}>
      <button
        type="button"
        onClick={onToggle}
        className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-gray-200 bg-white text-gray-600 shadow-sm transition hover:bg-gray-50 hover:text-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
        aria-expanded={isOpen}
      >
        <MoreVertical size={20} />
      </button>

      {isOpen && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          className="absolute right-0 top-full z-50 mt-2 w-56 overflow-hidden rounded-3xl border border-gray-200 bg-white shadow-2xl ring-1 ring-black ring-opacity-5"
        >
          <button
            type="button"
            onClick={onUpload}
            className="flex w-full items-center gap-3 px-4 py-3 text-left text-sm text-gray-700 transition hover:bg-blue-50 hover:text-blue-700"
          >
            <Upload size={16} />
            Upload Image
          </button>

          <button
            type="button"
            onClick={onReplace}
            disabled={!hasImage || uploading || deleting}
            className={`flex w-full items-center gap-3 px-4 py-3 text-left text-sm transition ${
              hasImage
                ? "text-gray-700 hover:bg-blue-50 hover:text-blue-700"
                : "cursor-not-allowed text-gray-400"
            }`}
          >
            <RefreshCw size={16} />
            Replace Image
          </button>

          <button
            type="button"
            onClick={onDelete}
            disabled={!hasImage || deleting || uploading}
            className={`flex w-full items-center gap-3 px-4 py-3 text-left text-sm transition ${
              hasImage
                ? "text-red-600 hover:bg-red-50"
                : "cursor-not-allowed text-gray-400"
            }`}
          >
            <Trash2 size={16} />
            Delete Image
          </button>
        </motion.div>
      )}
    </div>
  )
)
ImageActionsDropdown.displayName = 'ImageActionsDropdown'


function DoctorProfile() {
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [deletingImage, setDeletingImage] = useState(false)
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const [imageAction, setImageAction] = useState('upload')
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState(null)

  const [doctor, setDoctor] = useState({
    id: null,
    auth_id: null,
    full_name: '',
    email: '',
    phone: '',
    specialization: '',
    qualification: '',
    experience: '',
    bio: '',
    profile_image: '',
  })

  const fileInputRef = useRef(null)
  const dropdownRef = useRef(null)

  useEffect(() => {
    async function load() {
      try {
        setLoading(true)
        console.debug('DoctorProfile load start')

        const {
          data: { user },
          error: authErr,
        } = await supabase.auth.getUser()

        if (authErr) {
          console.error('DoctorProfile auth error', authErr)
          throw authErr
        }

        if (!user) {
          throw new Error('No authenticated user found')
        }

        const data = await getDoctorByUserId(user.id)
        if (!data) {
          throw new Error('Doctor profile not found')
        }

        console.debug('DoctorProfile loaded doctor', { doctorId: data.id, auth_id: data.auth_id })

        setDoctor({
          id: data.id,
          auth_id: data.auth_id || user.id,
          full_name: data.full_name || '',
          email: data.email || '',
          phone: data.phone || '',
          specialization: data.specialization || '',
          qualification: data.qualification || '',
          experience: data.experience || '',
          bio: data.bio || '',
          profile_image: data.profile_image || '',
        })
      } catch (err) {
        console.error('DoctorProfile load error', err)
        setError('Failed to load doctor profile: ' + (err.message || err))
      } finally {
        setLoading(false)
      }
    }

    load()
  }, [])

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target)
      ) {
        setDropdownOpen(false)
      }
    }

    document.addEventListener('mousedown', handleOutsideClick)
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick)
    }
  }, [])

  const openImagePicker = (action) => {
    setImageAction(action)
    setDropdownOpen(false)
    if (fileInputRef.current) {
      fileInputRef.current.click()
    }
  }

  function validate() {
    if (!doctor.full_name?.trim()) return 'Full name is required'
    if (!doctor.email || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(doctor.email)) return 'Valid email is required'
    if (!doctor.specialization?.trim()) return 'Specialization is required'
    return null
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    setDoctor((prev) => ({ ...prev, [name]: value }))
  }

  const handleSave = async () => {
    try {
      setError(null)
      const validationError = validate()
      if (validationError) {
        console.warn('DoctorProfile validation failed', validationError)
        return setError(validationError)
      }

      if (!doctor.id) {
        throw new Error('Doctor ID is missing')
      }

      setSaving(true)
      console.debug('DoctorProfile save start', { doctorId: doctor.id })

      const updates = {
        full_name: stripDoctorTitle(doctor.full_name),
        email: doctor.email,
        phone: doctor.phone,
        specialization: doctor.specialization,
        qualification: doctor.qualification,
        experience: doctor.experience,
        bio: doctor.bio,
      }

      const updated = await updateDoctor(doctor.id, updates)
      setDoctor((prev) => ({ ...prev, ...updated }))
      setSuccess('Profile updated successfully')
      setTimeout(() => setSuccess(null), 3000)
    } catch (err) {
      console.error('DoctorProfile save error', err)
      setError('Save failed: ' + (err.message || err))
    } finally {
      setSaving(false)
    }
  }

  const handleImageChange = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return

    setError(null)
    setUploading(true)

    try {
      if (!doctor.auth_id) {
        throw new Error('Doctor auth_id is missing')
      }

      const action = imageAction || 'upload'
      const oldPublicUrl = doctor.profile_image
      const filePath = `doctors/${doctor.auth_id}/${Date.now()}-${file.name}`
      console.debug('DoctorProfile uploading image', { filePath, action })

      const publicUrl = await uploadFile(STORAGE_BUCKET, filePath, file, {
        cacheControl: '3600',
        upsert: false,
      })

      const updated = await updateDoctor(doctor.id, { profile_image: publicUrl })
      setDoctor((prev) => ({ ...prev, profile_image: updated.profile_image || publicUrl }))

      const oldPath = pathFromPublicUrl(oldPublicUrl, STORAGE_BUCKET)
      const newPath = pathFromPublicUrl(publicUrl, STORAGE_BUCKET)
      if (oldPath && oldPath !== newPath) {
        try {
          await deleteFile(STORAGE_BUCKET, oldPath)
          console.debug('DoctorProfile deleted old image', { oldPath })
        } catch (deleteErr) {
          console.warn('DoctorProfile failed to delete old image', deleteErr)
        }
      }

      setSuccess(
        action === 'replace'
          ? 'Profile image replaced successfully'
          : 'Profile image uploaded successfully'
      )
      setTimeout(() => setSuccess(null), 3000)
    } catch (err) {
      console.error('DoctorProfile image upload error', err)
      setError('Image upload failed: ' + (err.message || err))
    } finally {
      setUploading(false)
      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }
    }
  }

  const handleDeleteImage = async () => {
    if (!doctor.profile_image) {
      console.warn('DoctorProfile delete image called with no profile image')
      return
    }

    const confirmed = window.confirm(
      'Delete profile image? This action cannot be undone.'
    )
    if (!confirmed) return

    setError(null)
    setDeletingImage(true)

    try {
      const path = pathFromPublicUrl(doctor.profile_image, STORAGE_BUCKET)
      if (path) {
        console.debug('DoctorProfile deleting image', { path })
        await deleteFile(STORAGE_BUCKET, path)
      }

      const updated = await updateDoctor(doctor.id, { profile_image: '' })
      setDoctor((prev) => ({ ...prev, profile_image: updated.profile_image || '' }))
      setSuccess('Profile image deleted successfully')
      setTimeout(() => setSuccess(null), 3000)
    } catch (err) {
      console.error('DoctorProfile delete image error', err)
      setError('Delete failed: ' + (err.message || err))
    } finally {
      setDeletingImage(false)
    }
  }

  if (loading) return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center">
      <div className="text-gray-500 text-lg animate-pulse">Loading doctor profile...</div>
    </div>
  )

  return (
    <div className="px-6 md:px-16 lg:px-24 py-12 bg-gray-100 min-h-screen">
      <div className="max-w-4xl mx-auto mb-6 flex justify-start">
        <BackButton />
      </div>
      {success && (
        <div className="max-w-4xl mx-auto mb-4 bg-green-100 border border-green-300 text-green-800 px-4 py-3 rounded-xl">
          {success}
        </div>
      )}
      {error && (
        <div className="max-w-4xl mx-auto mb-4 bg-red-100 border border-red-300 text-red-800 px-4 py-3 rounded-xl">
          {error}
        </div>
      )}

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }} className="max-w-4xl mx-auto bg-white rounded-2xl shadow p-6">
        <div className="flex flex-col md:flex-row gap-6 items-center bg-blue-500 p-6 rounded-xl">
          <div className="relative" ref={dropdownRef}>
            <img src={doctor.profile_image || '/src/assets/doc10.png'} alt="Profile" className="w-48 h-48 rounded-full object-cover shadow-lg border-4 border-blue-100" />

            <div className="absolute bottom-2 right-2">
              <ImageActionsDropdown
                isOpen={dropdownOpen}
                onToggle={() => setDropdownOpen((prev) => !prev)}
                onUpload={() => openImagePicker('upload')}
                onReplace={() => openImagePicker('replace')}
                onDelete={handleDeleteImage}
                hasImage={Boolean(doctor.profile_image)}
                uploading={uploading}
                deleting={deletingImage}
              />
            </div>

            <input ref={fileInputRef} type="file" accept="image/*" hidden onChange={handleImageChange} />
          </div>

          <div className="flex-1">
            <div className="mt-3">
              <h2 className="text-2xl font-bold">{formatDoctorName(doctor.full_name) || '—'}</h2>
              <p className="text-sm text-gray-500">{doctor.specialization}</p>
            </div>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">Full name</label>
            <input name="full_name" value={doctor.full_name} onChange={handleChange} className="mt-1 block w-full rounded-md border p-2" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Email</label>
            <input name="email" type="email" value={doctor.email} onChange={handleChange} className="mt-1 block w-full rounded-md border p-2" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Phone</label>
            <input name="phone" value={doctor.phone} onChange={handleChange} className="mt-1 block w-full rounded-md border p-2" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Specialization</label>
            <input name="specialization" value={doctor.specialization} onChange={handleChange} className="mt-1 block w-full rounded-md border p-2" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Qualification</label>
            <input name="qualification" value={doctor.qualification} onChange={handleChange} className="mt-1 block w-full rounded-md border p-2" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Experience</label>
            <input name="experience" value={doctor.experience} onChange={handleChange} className="mt-1 block w-full rounded-md border p-2" />
          </div>
        </div>

        <div className="mt-4">
          <label className="block text-sm font-medium text-gray-700">Bio</label>
          <textarea name="bio" value={doctor.bio} onChange={handleChange} rows={4} className="mt-1 block w-full rounded-md border p-2" />
        </div>

        <div className="flex gap-3 mt-6">
          <button onClick={handleSave} disabled={saving} className="bg-blue-600 text-white px-5 py-2 rounded-md disabled:opacity-60">
            {saving ? 'Saving...' : 'Save Profile'}
          </button>
        </div>
      </motion.div>
    </div>
  )
}

export default DoctorProfile
