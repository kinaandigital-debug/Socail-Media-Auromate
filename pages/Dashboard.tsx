import React, { useEffect, useState } from 'react';
import { Post, PostLog } from '../types';
import { getPosts, deletePost } from '../services/storageService';
import { StatusBadge } from '../components/StatusBadge';
import { Facebook, Instagram, Trash2, RefreshCw, Eye } from 'lucide-react';

const Dashboard: React.FC = () => {
  const [posts, setPosts] = useState<Post[]>([]);
  const [selectedPost, setSelectedPost] = useState<Post | null>(null); // For Log Modal

  const loadPosts = () => {
    const data = getPosts();
    // Sort by scheduled time descending
    data.sort((a, b) => new Date(b.scheduledTime).getTime() - new Date(a.scheduledTime).getTime());
    setPosts(data);
  };

  useEffect(() => {
    loadPosts();
    // Poll for updates every 2 seconds to reflect status changes from the scheduler
    // Increased frequency to show "Processing" state and updates faster
    const interval = setInterval(loadPosts, 2000);
    return () => clearInterval(interval);
  }, []);

  const handleDelete = (id: string) => {
    if (confirm('Are you sure you want to delete this post?')) {
      deletePost(id);
      loadPosts();
    }
  };

  return (
    <div>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
          <p className="text-slate-500">Overview of your scheduled and published content.</p>
        </div>
        <button 
            onClick={loadPosts} 
            className="flex items-center px-3 py-2 text-sm text-slate-600 bg-white border border-slate-300 rounded-lg hover:bg-slate-50"
        >
            <RefreshCw className="w-4 h-4 mr-2" />
            Refresh
        </button>
      </div>

      {posts.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-xl border border-dashed border-slate-300">
          <div className="mx-auto w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center mb-4">
             <RefreshCw className="w-6 h-6 text-slate-400" />
          </div>
          <h3 className="text-lg font-medium text-slate-900">No posts yet</h3>
          <p className="text-slate-500 max-w-sm mx-auto mt-1 mb-6">Start by creating your first post to schedule it for Facebook or Instagram.</p>
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Content</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Platforms</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Scheduled</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-slate-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-slate-200">
                {posts.map((post) => (
                  <tr key={post.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center">
                        <div className="h-12 w-12 flex-shrink-0">
                          <img className="h-12 w-12 rounded-lg object-cover border border-slate-200" src={post.imageUrl} alt="" />
                        </div>
                        <div className="ml-4">
                          <p className="text-sm font-medium text-slate-900 line-clamp-1 max-w-[200px]">{post.caption}</p>
                          <p className="text-xs text-slate-500">ID: {post.id.slice(0, 8)}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex space-x-2">
                        {post.platforms.includes('facebook') && <Facebook className="w-4 h-4 text-blue-600" />}
                        {post.platforms.includes('instagram') && <Instagram className="w-4 h-4 text-pink-600" />}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-slate-900">
                        {new Date(post.scheduledTime).toLocaleDateString()}
                      </div>
                      <div className="text-xs text-slate-500">
                        {new Date(post.scheduledTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <StatusBadge status={post.status} />
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <button onClick={() => setSelectedPost(post)} className="text-brand-600 hover:text-brand-900 mr-4" title="View Logs">
                         <Eye className="w-4 h-4" />
                      </button>
                      <button onClick={() => handleDelete(post.id)} className="text-red-600 hover:text-red-900" title="Delete">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Log Details Modal */}
      {selectedPost && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-xl max-w-2xl w-full max-h-[80vh] flex flex-col shadow-2xl">
                <div className="p-6 border-b flex justify-between items-center">
                    <h3 className="text-lg font-bold text-slate-900">Execution Logs</h3>
                    <button onClick={() => setSelectedPost(null)} className="text-slate-400 hover:text-slate-600">
                        <span className="text-2xl">&times;</span>
                    </button>
                </div>
                <div className="p-6 overflow-y-auto bg-slate-50 font-mono text-xs">
                    {selectedPost.logs && selectedPost.logs.length > 0 ? (
                        selectedPost.logs.map((log) => (
                            <div key={log.id} className={`mb-3 p-3 rounded border ${log.status === 'success' ? 'bg-green-50 border-green-200 text-green-800' : 'bg-red-50 border-red-200 text-red-800'}`}>
                                <div className="flex justify-between mb-1 opacity-75">
                                    <span>{new Date(log.timestamp).toLocaleString()}</span>
                                    <span className="uppercase font-bold">{log.status}</span>
                                </div>
                                <div className="font-semibold mb-1">{log.message}</div>
                                {log.response && (
                                    <pre className="mt-2 p-2 bg-white bg-opacity-50 rounded overflow-x-auto">
                                        {JSON.stringify(log.response, null, 2)}
                                    </pre>
                                )}
                            </div>
                        ))
                    ) : (
                        <p className="text-slate-500 italic">No logs available. Post hasn't run yet or logs were cleared.</p>
                    )}
                </div>
                <div className="p-4 border-t bg-white rounded-b-xl flex justify-end">
                    <button onClick={() => setSelectedPost(null)} className="px-4 py-2 bg-slate-100 text-slate-700 rounded-lg hover:bg-slate-200">Close</button>
                </div>
            </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;