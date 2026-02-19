"use client";

import React from 'react';
import PostPreviewInstagram from '../instagram/PostPreviewInstagram';
import PostPreviewFacebook from '../facebook/PostPreviewFacebook';
import PostPreviewLinkedIn from '../linkedin/PostPreviewLinkedIn';

interface PostPreviewProps {
  platform: string;
  images: string[];
  caption: string;
  username: string;
  date: string;
  profilePicUrl: string;
}

const PostPreview = (props: PostPreviewProps) => {
  const { platform, ...rest } = props;

  switch (platform.toLowerCase()) {
    case 'instagram':
      return <PostPreviewInstagram {...rest} />;
    case 'facebook':
      return <PostPreviewFacebook {...rest} />;
    case 'linkedin':
      return <PostPreviewLinkedIn {...rest} />;
    default:
      return (
        <div className="bg-white rounded-lg shadow-xl p-4 text-center">
          <p className="text-red-500">Preview not available for {platform}.</p>
          <PostPreviewInstagram {...rest} /> {/* Fallback to Instagram preview */}
        </div>
      );
  }
};

export default PostPreview;
