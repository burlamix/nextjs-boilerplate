'use client';

import { useState } from 'react';
import { connect } from 'mqtt/dist/mqtt.min';

export default function SnowflakeOpenflowDemo() {
  const [rating, setRating] = useState(3);
  const [comment, setComment] = useState('');
  const [comments, setComments] = useState<string[]>([]);
  const [isConnecting, setIsConnecting] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState<string>('');

  const handleStarClick = (starNumber: number) => {
    setRating(starNumber);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (comment.trim()) {
      // Add comment to local display
      setComments([...comments, comment.trim()]);
      
      // Send MQTT message
      sendMQTTMessage(rating, comment.trim());
      
      setComment('');
    }
  };

  const sendMQTTMessage = (rating: number, comment: string) => {
    setIsConnecting(true);
    setConnectionStatus('Connecting to MQTT broker...');

    // MQTT broker configuration - using a public WebSocket-enabled broker
    const brokerUrl = 'wss://test.mosquitto.org:8081';
    
    try {
      // Connect to MQTT broker
      const client = connect(brokerUrl, {
        clientId: `snowflake_demo_${Math.random().toString(16).substr(2, 8)}`,
        clean: true,
        connectTimeout: 4000,
        reconnectPeriod: 0, // Disable automatic reconnection for demo
      });

      client.on('connect', () => {
        setConnectionStatus('Connected! Sending message...');
        
        // Prepare the message payload
        const messagePayload = {
          timestamp: new Date().toISOString(),
          rating: rating,
          comment: comment,
          source: 'Snowflake Openflow Demo',
          clientId: client.options.clientId
        };

        // Publish to MQTT topic
        const topic = 'snowflake/openflow/demo/feedback';
        client.publish(topic, JSON.stringify(messagePayload), { qos: 0 }, (err) => {
          if (err) {
            console.error('MQTT Publish Error:', err);
            setConnectionStatus('Error sending message');
          } else {
            console.log('MQTT Message sent successfully:', messagePayload);
            setConnectionStatus('Message sent successfully!');
          }
          
          // Close connection after publishing
          client.end();
          setIsConnecting(false);
          
          // Clear status after 3 seconds
          setTimeout(() => setConnectionStatus(''), 3000);
        });
      });

      client.on('error', (err) => {
        console.error('MQTT Connection Error:', err);
        setConnectionStatus('Failed to connect to MQTT broker');
        setIsConnecting(false);
        client.end();
        
        // Clear status after 3 seconds
        setTimeout(() => setConnectionStatus(''), 3000);
      });

      client.on('close', () => {
        setIsConnecting(false);
      });

    } catch (error) {
      console.error('MQTT Setup Error:', error);
      setConnectionStatus('Error setting up MQTT connection');
      setIsConnecting(false);
      setTimeout(() => setConnectionStatus(''), 3000);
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
              disabled={isConnecting}
              className={`px-4 py-2 text-white rounded-md transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 ${
                isConnecting 
                  ? 'bg-gray-400 cursor-not-allowed' 
                  : 'bg-blue-600 hover:bg-blue-700'
              }`}
            >
              {isConnecting ? 'Sending...' : 'Submit'}
            </button>
          </form>
        </div>

        {/* MQTT Connection Status */}
        {connectionStatus && (
          <div className={`text-center text-sm p-2 rounded-md ${
            connectionStatus.includes('Error') || connectionStatus.includes('Failed')
              ? 'bg-red-100 text-red-700'
              : connectionStatus.includes('success')
              ? 'bg-green-100 text-green-700'
              : 'bg-blue-100 text-blue-700'
          }`}>
            {connectionStatus}
          </div>
        )}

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
        <p className="mt-2">
          ✨ Enhanced with MQTT messaging - Comments are sent to topic: <code className="bg-gray-100 px-1 rounded">snowflake/openflow/demo/feedback</code>
        </p>
      </div>
    </div>
  );
}
