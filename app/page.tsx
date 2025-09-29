'use client';

import { useState } from 'react';

export default function SnowflakeOpenflowDemo() {
  const [rating, setRating] = useState(3);
  const [comment, setComment] = useState('');
  const [comments, setComments] = useState<string[]>([]);

  const handleStarClick = (starNumber: number) => {
    setRating(starNumber);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (comment.trim()) {
      setComments([...comments, comment.trim()]);
      setComment('');
    }
  };

  const renderStars = () => {
    const stars = [];
    for (let i = 1; i <= 6; i++) {
      stars.push(
        <button
          key={i}
          onClick={() => handleStarClick(i)}
          className={`text-3xl transition-colors duration-200 hover:scale-110 ${
            i <= rating ? 'text-yellow-400' : 'text-gray-300'
          }`}
          type="button"
        >
          ★
        </button>
      );
    }
    return stars;
  };

  return (
    <div className="min-h-screen bg-white flex flex-col items-center justify-center p-8">
      <div className="max-w-md w-full bg-white rounded-lg shadow-lg p-8 border border-gray-200">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold text-gray-800 mb-2">
            Snowflake Openflow Demo
          </h1>
          <h5 className="text-sm text-gray-600">
            Created by Alexander Frank
          </h5>
        </div>

        {/* Star Rating */}
        <div className="flex justify-center mb-6 space-x-1">
          {renderStars()}
        </div>

        {/* Comments Section */}
        <div className="mb-6">
          <label htmlFor="comments" className="block text-sm font-medium text-gray-700 mb-2">
            Comments:
          </label>
          
          {/* Display existing comments */}
          {comments.length > 0 && (
            <div className="mb-4 space-y-2">
              {comments.map((commentText, index) => (
                <div key={index} className="bg-gray-50 p-3 rounded border text-sm text-gray-700">
                  {commentText}
                </div>
              ))}
            </div>
          )}

          {/* Comment form */}
          <form onSubmit={handleSubmit} className="space-y-3">
            <textarea
              id="comments"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
              rows={3}
              placeholder="Enter your comment here..."
            />
            <button
              type="submit"
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
            >
              Submit
            </button>
          </form>
        </div>

        {/* Rating Display */}
        <div className="text-center text-sm text-gray-600">
          Current Rating: {rating}/6 stars
        </div>
      </div>

      {/* Footer */}
      <div className="mt-8 text-center text-xs text-gray-500">
        <p>Inspired by the original demo at{' '}
          <a 
            href="https://demo.alexander-frank.de/" 
            target="_blank" 
            rel="noopener noreferrer"
            className="text-blue-600 hover:underline"
          >
            demo.alexander-frank.de
          </a>
        </p>
      </div>
    </div>
  );
}
