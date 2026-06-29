import React, { useState } from 'react';

const NewsletterSection: React.FC = () => {
  const [email, setEmail] = useState('');
  return (
    <div className="bg-white rounded-2xl p-6 shadow-sm max-w-2xl mx-auto">
      <h3 className="text-xl font-bold">Subscribe to our Newsletter</h3>
      <p className="text-gray-600 mt-2">Get updates on new menus and promotions.</p>
      <div className="mt-4 flex gap-3">
        <input value={email} onChange={e => setEmail(e.target.value)} placeholder="Your email" className="flex-1 p-3 border rounded-lg" />
        <button className="px-4 py-3 bg-amber-500 text-white rounded-lg">Subscribe</button>
      </div>
      <div className="text-xs text-gray-400 mt-2">We respect your privacy. Unsubscribe anytime.</div>
    </div>
  );
};

export default NewsletterSection;
