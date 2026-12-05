import { Link } from 'react-router-dom';

const policies = {
  terms: {
    title: 'Terms of Service',
    sections: [
      ['Orders', 'Choose the correct restaurant branch and check your items, contact details, delivery or pickup instructions, and total before placing an order. Use the order reference to track your order and contact the branch about changes.'],
      ['Payments', 'Review the payment methods, currency and total displayed at checkout. Card payments are processed through Stripe. An order may remain pending while a payment is being verified.'],
      ['Bookings, cancellations and refunds', 'Contact the branch about changing a booking, cancelling an order or requesting a refund. Include your order or booking reference and the reason for your request. Keep your payment details private when contacting the branch.'],
    ],
  },
  privacy: {
    title: 'Privacy Policy',
    sections: [
      ['Information you provide', 'Dinora uses account details, order and booking information, and the contact or delivery details you provide to operate the storefront and help the restaurant fulfil your requests. When you choose to share your location, the storefront uses it to help with delivery.'],
      ['Sign-in and payment providers', 'If you choose Google sign-in, Firebase Authentication handles the sign-in. If you pay by card, Stripe handles the card payment. Dinora stores order and payment status information needed for fulfilment and support.'],
      ['Your account and privacy requests', 'You can update available profile information from your account. For questions about your information or to request access, correction or deletion, contact the restaurant through its published contact information.'],
    ],
  },
};

export function StorefrontPolicyPage({ policy }: { policy: keyof typeof policies }) {
  const { title, sections } = policies[policy];
  return (
    <main className="min-h-screen bg-zinc-950 px-6 py-16 text-zinc-100">
      <article className="mx-auto max-w-2xl space-y-8">
        <h1 className="text-3xl font-bold">{title}</h1>
        {sections.map(([heading, body]) => (
          <section key={heading} className="space-y-2">
            <h2 className="text-xl font-semibold">{heading}</h2>
            <p className="leading-relaxed text-zinc-300">{body}</p>
          </section>
        ))}
        <Link to="/about" className="underline">Restaurant contact information</Link>
      </article>
    </main>
  );
}
