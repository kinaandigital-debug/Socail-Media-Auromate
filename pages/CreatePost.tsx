import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Post, Platform } from '../types';
import { savePost } from '../services/storageService';
import { Facebook, Instagram, UploadCloud, Calendar, AlertCircle } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';

const CreatePost: React.FC = () => {
  const navigate = useNavigate();
  const [caption, setCaption] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [platforms, setPlatforms] = useState<Platform[]>(['facebook', 'instagram']);
  const [scheduleDate, setScheduleDate] = useState('');
  const [loading, setLoading] = useState(false);

  // Helper to handle file selection and create a fake "uploaded" URL
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      // In a real app, we would upload to S3/Storage here.
      // For this demo, we create a blob URL.
      const objectUrl = URL.createObjectURL(file);
      setImageUrl(objectUrl);
    }
  };

  const togglePlatform = (p: Platform) => {
    setPlatforms((prev) =>
      prev.includes(p) ? prev.filter((item) => item !== p) : [...prev, p]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const newPost: Post = {
      id: uuidv4(),
      userId: 'user-1',
      imageUrl,
      caption,
      platforms,
      scheduledTime: scheduleDate || new Date().toISOString(),
      status: scheduleDate ? 'scheduled' : 'scheduled', // We set to scheduled with current time if "Post Now", scheduler will pick it up immediately
      createdAt: new Date().toISOString(),
      logs: [],
    };

    // If "Post Now" (no date selected), set scheduledTime to 1 min ago so scheduler runs it immediately
    if (!scheduleDate) {
        const now = new Date();
        now.setMinutes(now.getMinutes() - 1);
        newPost.scheduledTime = now.toISOString();
    }

    savePost(newPost);

    setTimeout(() => {
      setLoading(false);
      navigate('/');
    }, 800);
  };

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-900">Create New Post</h1>
        <p className="text-slate-500">Compose your content and schedule it for publication.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Form Section */}
        <div className="lg:col-span-2 space-y-6">
          <form onSubmit={handleSubmit} className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
            
            {/* Image Input */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-slate-700 mb-2">Media</label>
              <div className="space-y-3">
                 <div className="border-2 border-dashed border-slate-300 rounded-lg p-6 flex flex-col items-center justify-center bg-slate-50 hover:bg-slate-100 transition-colors relative">
                    {imageUrl ? (
                        <div className="relative w-full h-64">
                            <img src={imageUrl} alt="Preview" className="w-full h-full object-contain rounded-md" />
                            <button 
                                type="button"
                                onClick={() => setImageUrl('')}
                                className="absolute top-2 right-2 bg-red-500 text-white text-xs p-1 px-2 rounded hover:bg-red-600"
                            >
                                Remove
                            </button>
                        </div>
                    ) : (
                        <>
                            <UploadCloud className="w-10 h-10 text-slate-400 mb-2" />
                            <p className="text-sm text-slate-500">Click to upload or drag and drop</p>
                            <input 
                                type="file" 
                                accept="image/*"
                                onChange={handleFileChange} 
                                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                            />
                        </>
                    )}
                 </div>
                 
                 {/* URL Input fallback for Graph API */}
                 <div className="relative">
                    <input 
                        type="text" 
                        placeholder="Or paste a public Image URL (Required for real Graph API testing)"
                        value={imageUrl}
                        onChange={(e) => setImageUrl(e.target.value)}
                        className="w-full text-sm border-slate-300 rounded-md shadow-sm focus:border-brand-500 focus:ring-brand-500"
                    />
                    <div className="mt-1 flex items-start gap-1">
                         <AlertCircle className="w-4 h-4 text-amber-500 mt-0.5 flex-shrink-0" />
                         <span className="text-xs text-slate-500">
                             Note: The Facebook/Instagram API requires a public HTTPS URL. Local file uploads (blob:) will fail on the actual API call but work for UI demo.
                         </span>
                    </div>
                 </div>
              </div>
            </div>

            {/* Caption */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-slate-700 mb-2">Caption</label>
              <textarea
                required
                rows={4}
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
                placeholder="Write an engaging caption... #hashtags"
                className="w-full border-slate-300 rounded-lg shadow-sm focus:border-brand-500 focus:ring-brand-500"
              />
              <div className="text-right text-xs text-slate-400 mt-1">
                {caption.length} characters
              </div>
            </div>

            {/* Platforms */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-slate-700 mb-2">Publish to</label>
              <div className="flex gap-4">
                <button
                  type="button"
                  onClick={() => togglePlatform('facebook')}
                  className={`flex items-center px-4 py-2 rounded-lg border transition-all ${
                    platforms.includes('facebook')
                      ? 'bg-blue-50 border-blue-200 text-blue-700 shadow-sm ring-1 ring-blue-200'
                      : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <Facebook className={`w-5 h-5 mr-2 ${platforms.includes('facebook') ? 'fill-blue-600 text-blue-600' : ''}`} />
                  Facebook Page
                </button>
                <button
                  type="button"
                  onClick={() => togglePlatform('instagram')}
                  className={`flex items-center px-4 py-2 rounded-lg border transition-all ${
                    platforms.includes('instagram')
                      ? 'bg-pink-50 border-pink-200 text-pink-700 shadow-sm ring-1 ring-pink-200'
                      : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <Instagram className={`w-5 h-5 mr-2 ${platforms.includes('instagram') ? 'text-pink-600' : ''}`} />
                  Instagram Business
                </button>
              </div>
              {platforms.length === 0 && <p className="text-red-500 text-xs mt-1">Select at least one platform.</p>}
            </div>

            {/* Schedule */}
            <div className="mb-8">
              <label className="block text-sm font-medium text-slate-700 mb-2">Schedule (Optional)</label>
              <div className="relative max-w-sm">
                <Calendar className="absolute left-3 top-2.5 text-slate-400 w-5 h-5" />
                <input
                  type="datetime-local"
                  value={scheduleDate}
                  onChange={(e) => setScheduleDate(e.target.value)}
                  className="pl-10 block w-full border-slate-300 rounded-lg shadow-sm focus:border-brand-500 focus:ring-brand-500"
                />
              </div>
              <p className="text-xs text-slate-500 mt-2">Leave blank to post immediately (within ~1 min cycle).</p>
            </div>

            <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
              <button
                type="button"
                onClick={() => navigate('/')}
                className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading || platforms.length === 0 || !imageUrl}
                className="px-6 py-2 text-sm font-medium text-white bg-brand-600 rounded-lg hover:bg-brand-700 disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
              >
                {loading ? 'Saving...' : scheduleDate ? 'Schedule Post' : 'Post Now'}
              </button>
            </div>
          </form>
        </div>

        {/* Preview Section */}
        <div className="lg:col-span-1">
          <h3 className="text-sm font-medium text-slate-900 mb-4">Preview</h3>
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden max-w-sm mx-auto">
            <div className="p-3 border-b flex items-center space-x-2">
               <div className="w-8 h-8 rounded-full bg-slate-200"></div>
               <div>
                   <div className="h-2.5 w-24 bg-slate-200 rounded mb-1"></div>
                   <div className="h-2 w-16 bg-slate-100 rounded"></div>
               </div>
            </div>
            <div className="aspect-square bg-slate-100 flex items-center justify-center overflow-hidden">
                {imageUrl ? (
                    <img src={imageUrl} alt="Preview" className="w-full h-full object-cover" />
                ) : (
                    <span className="text-slate-400 text-sm">No image selected</span>
                )}
            </div>
            <div className="p-4">
                <p className="text-sm text-slate-800 whitespace-pre-wrap">
                    {caption || <span className="text-slate-400 italic">Your caption will appear here...</span>}
                </p>
                <div className="mt-3 flex gap-2">
                    {platforms.includes('facebook') && <span className="text-xs text-blue-600 font-medium">#Facebook</span>}
                    {platforms.includes('instagram') && <span className="text-xs text-pink-600 font-medium">#Instagram</span>}
                </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CreatePost;
