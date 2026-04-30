'use client';
import { useState } from 'react';
import api from '@/lib/api';

export default function ImageUploader({ onUploadSuccess, storySlug }) {
  const [uploading, setUploading] = useState(false);
  const [preview, setPreview] = useState(null);

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setPreview(URL.createObjectURL(file));
    setUploading(true);

    const formData = new FormData();
    formData.append('image', file);
    if (storySlug) {
      formData.append('storySlug', storySlug);
    }

    try {
      const token = localStorage.getItem('token');
      const res = await api.post('/images/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
          Authorization: `Bearer ${token}`
        }
      });
      onUploadSuccess?.(res.data.image);
      alert('Upload ảnh thành công!');
    } catch (err) {
      console.error(err);
      alert('Upload thất bại');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="border-2 border-dashed rounded-lg p-4 text-center">
      <input
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        className="hidden"
        id="imageUpload"
      />
      <label htmlFor="imageUpload" className="cursor-pointer">
        {preview ? (
          <img src={preview} className="max-h-32 mx-auto" />
        ) : (
          <div className="text-gray-500">
            📸 Click để chọn ảnh
          </div>
        )}
      </label>
      {uploading && <p className="text-sm mt-2">Đang upload...</p>}
    </div>
  );
}