import { useState } from 'react';
import { Button } from '@/components/ui/button';
import AnimatedContent from '@/components/common/animated-content';

export function Booking() {
    const [formData, setFormData] = useState({
        name: '',
        phone: '',
        email: '',
        persons: '',
        date: ''
    });

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        console.log('📅 Table Booking Received:', {
            ...formData,
            submittedAt: new Date().toLocaleString()
        });
        alert('Thank you! Your booking request has been logged. Check console for details.');
        // Reset form
        setFormData({
            name: '',
            phone: '',
            email: '',
            persons: '',
            date: ''
        });
    };

    return (
        <section id="book" className="py-24 bg-white">
            <div className="container mx-auto px-6">
                <AnimatedContent>
                    <h2 className="text-5xl font-heading text-secondary mb-16 text-left">Book A Table</h2>
                </AnimatedContent>

                <div className="flex flex-col lg:flex-row gap-12">
                    {/* Form Column */}
                    <AnimatedContent distance={50} className="w-full lg:w-1/2 space-y-4">
                        <form className="space-y-4" onSubmit={handleSubmit}>
                            <input
                                type="text"
                                name="name"
                                value={formData.name}
                                onChange={handleChange}
                                placeholder="Enter Your Full Name (e.g. John Doe)"
                                className="w-full p-4 border border-gray-300 rounded-md focus:outline-none focus:border-primary transition-colors"
                                required
                            />
                            <input
                                type="tel"
                                name="phone"
                                value={formData.phone}
                                onChange={handleChange}
                                placeholder="Phone Number (e.g. +1 234 567 890)"
                                className="w-full p-4 border border-gray-300 rounded-md focus:outline-none focus:border-primary transition-colors"
                                required
                            />
                            <input
                                type="email"
                                name="email"
                                value={formData.email}
                                onChange={handleChange}
                                placeholder="Email Address (e.g. john@example.com)"
                                className="w-full p-4 border border-gray-300 rounded-md focus:outline-none focus:border-primary transition-colors"
                                required
                            />
                            <select
                                name="persons"
                                value={formData.persons}
                                onChange={handleChange}
                                className="w-full p-4 border border-gray-300 rounded-md focus:outline-none focus:border-primary transition-colors bg-white"
                                required
                            >
                                <option value="" disabled>Select number of persons</option>
                                <option value="1">1 Person</option>
                                <option value="2">2 Persons</option>
                                <option value="3">3 Persons</option>
                                <option value="4">4 Persons</option>
                                <option value="5">5+ Persons</option>
                            </select>
                            <input
                                type="date"
                                name="date"
                                value={formData.date}
                                onChange={handleChange}
                                className="w-full p-4 border border-gray-300 rounded-md focus:outline-none focus:border-primary transition-colors"
                                required
                            />
                            <Button type="submit" className="w-48 py-4">Book Now</Button>
                        </form>
                    </AnimatedContent>

                    {/* Map Column */}
                    <AnimatedContent delay={0.2} distance={50} className="w-full lg:w-1/2 h-[400px] rounded-2xl overflow-hidden shadow-lg border-8 border-gray-50">
                        <iframe
                            src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3022.6175402015094!2d-73.985428!3d40.748441!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x89c259a9b3117469%3A0xd134e199a405a163!2sEmpire%20State%20Building!5e0!3m2!1sen!2sus!4v1620000000000!5m2!1sen!2sus"
                            width="100%"
                            height="100%"
                            style={{ border: 0 }}
                            allowFullScreen
                            loading="lazy"
                        ></iframe>
                    </AnimatedContent>
                </div>
            </div>
        </section>
    );
}
