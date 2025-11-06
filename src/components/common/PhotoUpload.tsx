import React, { useRef } from 'react';
import { Camera, X, User } from 'lucide-react';

interface PhotoUploadProps {
  photo: string | null;
  onPhotoChange: (photo: string) => void;
  onPhotoRemove: () => void;
  label?: string;
}

export const PhotoUpload: React.FC<PhotoUploadProps> = ({
  photo,
  onPhotoChange,
  onPhotoRemove,
  label = 'Photo optionnelle • Max 2 MB',
}) => {
  const photoInputRef = useRef<HTMLInputElement>(null);

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        alert('Veuillez sélectionner une image');
        return;
      }

      if (file.size > 2 * 1024 * 1024) {
        alert("L'image ne doit pas dépasser 2 MB");
        return;
      }

      const reader = new FileReader();
      reader.onloadend = () => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          const ctx = canvas.getContext('2d');

          let width = img.width;
          let height = img.height;
          const maxSize = 500;

          if (width > maxSize || height > maxSize) {
            if (width > height) {
              height = (height / width) * maxSize;
              width = maxSize;
            } else {
              width = (width / height) * maxSize;
              height = maxSize;
            }
          }

          canvas.width = width;
          canvas.height = height;
          ctx?.drawImage(img, 0, 0, width, height);

          const compressedBase64 = canvas.toDataURL('image/jpeg', 0.8);
          onPhotoChange(compressedBase64);
        };
        img.src = reader.result as string;
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemove = () => {
    onPhotoRemove();
    if (photoInputRef.current) {
      photoInputRef.current.value = '';
    }
  };

  return (
    <div className="flex flex-col items-center">
      <div className="relative mb-3">
        {photo ? (
          <div className="relative group">
            <img
              src={photo}
              alt="Photo"
              className="w-32 h-32 object-cover rounded-full border-4 border-gray-200"
            />
            <button
              type="button"
              onClick={handleRemove}
              className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1.5 opacity-0 group-hover:opacity-100 transition-opacity shadow-lg"
            >
              <X size={16} />
            </button>
          </div>
        ) : (
          <div className="w-32 h-32 border-4 border-dashed border-gray-300 rounded-full flex items-center justify-center bg-gray-50">
            <User size={48} className="text-gray-400" />
          </div>
        )}
        <input
          ref={photoInputRef}
          type="file"
          accept="image/*"
          onChange={handlePhotoUpload}
          className="hidden"
          id="photo-upload-input"
        />
        <label
          htmlFor="photo-upload-input"
          className="absolute bottom-0 right-0 bg-blue-500 text-white rounded-full p-2 cursor-pointer hover:bg-blue-600 transition-colors shadow-lg"
        >
          <Camera size={20} />
        </label>
      </div>
      <p className="text-center text-sm text-gray-500">{label}</p>
    </div>
  );
};
