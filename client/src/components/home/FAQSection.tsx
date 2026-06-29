import React, { useState } from 'react';

const faqs = [
  { q: 'How does delivery work?', a: 'We partner with local couriers to deliver within estimated times.' },
  { q: 'Can I order takeaway?', a: 'Yes—choose pickup at checkout.' },
  { q: 'Can I reserve a table?', a: 'Use our booking feature under Book Table.' },
];

const FAQItem: React.FC<{ q: string; a: string; open: boolean; onClick: () => void }> = ({ q, a, open, onClick }) => {
  return (
    <div className="bg-white rounded-2xl p-4 shadow-sm">
      <button
        aria-expanded={open}
        onClick={onClick}
        className="w-full text-left flex items-center justify-between font-semibold">
        <span>{q}</span>
        <span className="ml-4">{open ? '−' : '+'}</span>
      </button>
      {open && <div className="mt-2 text-gray-600">{a}</div>}
    </div>
  );
};

const FAQSection: React.FC = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div>
      <h3 className="text-xl font-bold text-gray-900 mb-6">FAQs</h3>
      <div className="space-y-3">
        {faqs.map((f, i) => (
          <FAQItem
            key={f.q}
            q={f.q}
            a={f.a}
            open={openIndex === i}
            onClick={() => setOpenIndex(openIndex === i ? null : i)}
          />
        ))}
      </div>
    </div>
  );
};

export default FAQSection;
