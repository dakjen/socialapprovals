"use client";

import React from 'react';

interface PostPreviewFacebookProps {
  images: string[];
  caption: string;
  username: string;
  date: string;
  profilePicUrl: string;
}

const PostPreviewFacebook = ({ images, caption, username, date, profilePicUrl }: PostPreviewFacebookProps) => {
  return (
    <div className="bg-white rounded-lg shadow-md max-w-md mx-auto">
      {/* Header */}
      <div className="flex items-center p-3">
        <img src={profilePicUrl} alt="Profile" className="w-10 h-10 rounded-full mr-3 object-cover" />
        <div>
          <p className="font-semibold text-gray-900">{username}</p>
          <p className="text-xs text-gray-500">{new Date(date).toLocaleString()}</p>
        </div>
      </div>

      {/* Caption */}
      {caption && <p className="px-3 pb-2 text-gray-800">{caption}</p>}

      {/* Images */}
      {images.length > 0 && (
        <div className="w-full">
          {images.length === 1 && (
            <img src={images[0]} alt="Post" className="w-full object-cover" />
          )}
          {images.length > 1 && (
            <div className="grid grid-cols-2 gap-0.5">
              {images.map((src, index) => (
                <img key={index} src={src} alt={`Post ${index + 1}`} className="w-full h-auto object-cover" />
              ))}
            </div>
          )}
        </div>
      )}

      {/* Footer (Likes, Comments, Shares - simplified) */}
      <div className="flex justify-around p-2 border-t text-gray-600 text-sm">
        <div className="flex items-center space-x-1">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 10h4.764a2 2 0 011.789 2.894l-3.5 7A2 2 0 0115.263 21H6.5a2 2 0 01-2-2V6.737a2 2 0 011.789-1.995l1.49-.064M14 10V5.737a2 2 0 00-1.789-1.995L9.5 3.003M14 10h-2M4 7h.01"></path></svg>
          <span>Like</span>
        </div>
        <div className="flex items-center space-x-1">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.54 15.243 3 13.672 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"></path></svg>
          <span>Comment</span>
        </div>
        <div className="flex items-center space-x-1">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z"></path></svg>
          <span>Share</span>
        </div>
      </div>
    </div>
  );
};

export default PostPreviewFacebook;
