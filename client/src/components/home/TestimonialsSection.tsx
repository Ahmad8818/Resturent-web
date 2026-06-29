import React from 'react';

const testimonials = [
  { name: 'Aisha', role: 'Food Blogger', text: 'Amazing flavours and fast delivery!', rating: 5 },
  { name: 'Omar', role: 'Customer', text: 'Best restaurant experience.', rating: 5 },
  { name: 'Sara', role: 'Chef', text: 'High quality ingredients every time.', rating: 5 },
];

const TestimonialsSection: React.FC = () => {
  return (
    <div>
      <h3 className="text-xl font-bold text-gray-900 mb-6">What Customers Say</h3>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {testimonials.map(t => (
          <div key={t.name} className="bg-white rounded-2xl p-4 shadow-sm">
            <div className="font-semibold">{t.name} <span className="text-gray-400 text-sm">• {t.role}</span></div>
            <div className="text-sm text-gray-600 mt-2">{t.text}</div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default TestimonialsSection;
