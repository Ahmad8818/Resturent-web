// import { MapPin, Phone, Mail, Facebook, Twitter, Linkedin, Instagram } from 'lucide-react';

// export function Footer() {
//     return (
//         <footer className="bg-secondary text-white pt-20 pb-10">
//             <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-3 gap-12 text-center">
//                 {/* Contact Info */}
//                 <div className="space-y-6">
//                     <h3 className="text-2xl font-heading mb-6">Contact Us</h3>
//                     <div className="flex flex-col items-center space-y-4">
//                         <a href="#" className="group flex items-center space-x-3 hover:text-primary transition-colors">
//                             <MapPin className="text-primary group-hover:scale-110 transition-transform" />
//                             <span>Location</span>
//                         </a>
//                         <a href="tel:+011234567890" className="group flex items-center space-x-3 hover:text-primary transition-colors">
//                             <Phone className="text-primary group-hover:scale-110 transition-transform" />
//                             <span>Call +01 1234567890</span>
//                         </a>
//                         <a href="mailto:demo@gmail.com" className="group flex items-center space-x-3 hover:text-primary transition-colors">
//                             <Mail className="text-primary group-hover:scale-110 transition-transform" />
//                             <span>demo@gmail.com</span>
//                         </a>
//                     </div>
//                 </div>

//                 {/* Brand & Social */}
//                 <div className="space-y-6">
//                     <a href="#" className="text-4xl font-heading text-white hover:text-primary transition-colors">
//                         DinOra
//                     </a>
//                     <p className="text-gray-400 max-w-sm mx-auto">
//                         Necessary, making this the first true generator on the Internet. It uses a dictionary of over 200 Latin words, combined with
//                     </p>
//                     <div className="flex items-center justify-center space-x-4 pt-4">
//                         <SocialIcon icon={<Facebook size={20} />} href="#" />
//                         <SocialIcon icon={<Twitter size={20} />} href="#" />
//                         <SocialIcon icon={<Linkedin size={20} />} href="#" />
//                         <SocialIcon icon={<Instagram size={20} />} href="#" />
//                     </div>
//                 </div>

//                 {/* Opening Hours */}
//                 <div className="space-y-6">
//                     <h3 className="text-2xl font-heading mb-6">Opening Hours</h3>
//                     <div className="space-y-2 text-gray-400">
//                         <p>Everyday</p>
//                         <p>10.00 Am -10.00 Pm</p>
//                     </div>
//                 </div>
//             </div>

//             <div className="max-w-7xl mx-auto px-6 mt-20 pt-8 border-t border-white/10 text-center text-gray-400">
//                 <p>© {new Date().getFullYear()} All Rights Reserved By Free Html Templates</p>
//             </div>
//         </footer>
//     );
// }

// function SocialIcon({ icon, href }: { icon: React.ReactNode; href: string }) {
//     return (
//         <a
//             href={href}
//             className="h-10 w-10 rounded-full bg-white text-secondary flex items-center justify-center hover:bg-primary hover:text-secondary transition-all hover:-translate-y-1"
//         >
//             {icon}
//         </a>
//     );
// }


import React from 'react';
import { Facebook, Twitter, Linkedin, Instagram, ArrowRight, MapPin, Phone, Mail } from 'lucide-react';
// import { Button } from '../../components/ui/button';

export function Footer() {
    return (
        <footer className="bg-zinc-950 text-zinc-400 border-t border-zinc-900 pt-20 pb-10 font-sans relative overflow-hidden">
            {/* Subtle Top Accent Ambient Light */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-1px bg-gradient-to-r from-transparent via-zinc-800 to-transparent" />

            <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 xl:grid-cols-12 gap-12 xl:gap-8 pb-16">
                
                {/* Brand & Newsletter Section */}
                <div className="space-y-6 xl:col-span-4 flex flex-col justify-between">
                    <div className="space-y-4">
                        <a href="#" className="text-2xl font-heading text-zinc-50 tracking-tight font-bold hover:text-primary transition-colors inline-block">
                            DinOra<span className="text-primary">.</span>
                        </a>
                        <p className="text-sm leading-relaxed text-zinc-400 max-w-sm">
                            Experience next-generation dining management. From instant dynamic reservations to seamless multi-channel fulfillment.
                        </p>
                    </div>

                    {/* Minimalist Newsletter Subscription */}
                    <div className="space-y-3 max-w-sm pt-4 xl:pt-0">
                        <p className="text-xs font-semibold tracking-wider uppercase text-zinc-200">Stay Updated</p>
                        <form onSubmit={(e) => e.preventDefault()} className="relative flex items-center">
                            <input 
                                type="email" 
                                placeholder="Enter your email" 
                                className="w-full h-10 bg-zinc-900 border border-zinc-800 rounded-lg pl-3 pr-12 text-sm text-zinc-200 placeholder-zinc-500 focus:outline-none focus:border-zinc-700 focus:ring-1 focus:ring-zinc-700 transition-all"
                            />
                            <button 
                                type="submit" 
                                className="absolute right-1 p-1.5 bg-zinc-800 text-zinc-300 hover:text-primary hover:bg-zinc-700/50 rounded-md transition-all group"
                            >
                                <ArrowRight size={14} className="group-hover:translate-x-0.5 transition-transform" />
                            </button>
                        </form>
                    </div>
                </div>

                {/* Multi-Column Link Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-8 xl:col-span-8 xl:pl-12">
                    
                    {/* Navigation Links */}
                    <div className="space-y-4">
                        <h4 className="text-xs font-semibold tracking-widest uppercase text-zinc-200">Discover</h4>
                        <ul className="space-y-2.5 text-sm">
                            {['Our Menu', 'Special Offers', 'Book Table', 'Locations', 'About Us'].map((item) => (
                                <li key={item}>
                                    <a href="#" className="hover:text-zinc-100 transition-colors duration-150 inline-block py-0.5">
                                        {item}
                                    </a>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Operating & Info Details */}
                    <div className="space-y-4">
                        <h4 className="text-xs font-semibold tracking-widest uppercase text-zinc-200">Hours</h4>
                        <ul className="space-y-3 text-sm text-zinc-400">
                            <li>
                                <span className="block text-zinc-300 font-medium">Weekdays</span>
                                <span className="text-xs text-zinc-500">10:00 AM — 11:00 PM</span>
                            </li>
                            <li>
                                <span className="block text-zinc-300 font-medium">Weekends</span>
                                <span className="text-xs text-zinc-500">09:00 AM — 12:00 PM</span>
                            </li>
                        </ul>
                    </div>

                    {/* Direct Contact Info */}
                    <div className="space-y-4 col-span-2 sm:col-span-1">
                        <h4 className="text-xs font-semibold tracking-widest uppercase text-zinc-200">Contact</h4>
                        <address className="space-y-3 not-italic text-sm">
                            <a href="#" className="group flex items-start space-x-2.5 hover:text-zinc-100 transition-colors">
                                <MapPin size={16} className="text-zinc-600 group-hover:text-primary transition-colors shrink-0 mt-0.5" />
                                <span className="text-zinc-400 leading-tight">123 Culinary St, Suite 100</span>
                            </a>
                            <a href="tel:+1234567890" className="group flex items-center space-x-2.5 hover:text-zinc-100 transition-colors">
                                <Phone size={16} className="text-zinc-600 group-hover:text-primary transition-colors shrink-0" />
                                <span className="text-zinc-400">+1 (234) 567-890</span>
                            </a>
                            <a href="mailto:hello@dinora.com" className="group flex items-center space-x-2.5 hover:text-zinc-100 transition-colors">
                                <Mail size={16} className="text-zinc-600 group-hover:text-primary transition-colors shrink-0" />
                                <span className="text-zinc-400">hello@dinora.com</span>
                            </a>
                        </address>
                    </div>

                </div>
            </div>

            {/* Bottom Utility & Legals Bar */}
            <div className="max-w-7xl mx-auto px-6 mt-4 pt-8 border-t border-zinc-900 flex flex-col-reverse sm:flex-row items-center justify-between gap-6 text-xs text-zinc-500 tracking-wide">
                
                <div className="flex flex-col sm:flex-row items-center gap-2 sm:gap-6">
                    <p>© {new Date().getFullYear()} DinOra Inc.</p>
                    <div className="flex space-x-4">
                        <a href="#" className="hover:text-zinc-400 transition-colors">Privacy</a>
                        <a href="#" className="hover:text-zinc-400 transition-colors">Terms</a>
                        <a href="#" className="hover:text-zinc-400 transition-colors">Sitemap</a>
                    </div>
                </div>

                {/* Sleek Minimalist Social Media Ribbon */}
                <div className="flex items-center space-x-2">
                    <SocialIcon icon={<Facebook size={16} />} href="#" />
                    <SocialIcon icon={<Twitter size={16} />} href="#" />
                    <SocialIcon icon={<Linkedin size={16} />} href="#" />
                    <SocialIcon icon={<Instagram size={16} />} href="#" />
                </div>

            </div>
        </footer>
    );
}

function SocialIcon({ icon, href }: { icon: React.ReactNode; href: string }) {
    return (
        <a
            href={href}
            className="h-8 w-8 rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-500 flex items-center justify-center hover:bg-zinc-800 hover:text-primary hover:border-zinc-700 transition-all duration-200"
        >
            {icon}
        </a>
    );
}