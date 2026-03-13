import { MapPin, Phone, Mail, Facebook, Twitter, Linkedin, Instagram } from 'lucide-react';

export function Footer() {
    return (
        <footer className="bg-secondary text-white pt-20 pb-10">
            <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-3 gap-12 text-center">
                {/* Contact Info */}
                <div className="space-y-6">
                    <h3 className="text-2xl font-heading mb-6">Contact Us</h3>
                    <div className="flex flex-col items-center space-y-4">
                        <a href="#" className="group flex items-center space-x-3 hover:text-primary transition-colors">
                            <MapPin className="text-primary group-hover:scale-110 transition-transform" />
                            <span>Location</span>
                        </a>
                        <a href="tel:+011234567890" className="group flex items-center space-x-3 hover:text-primary transition-colors">
                            <Phone className="text-primary group-hover:scale-110 transition-transform" />
                            <span>Call +01 1234567890</span>
                        </a>
                        <a href="mailto:demo@gmail.com" className="group flex items-center space-x-3 hover:text-primary transition-colors">
                            <Mail className="text-primary group-hover:scale-110 transition-transform" />
                            <span>demo@gmail.com</span>
                        </a>
                    </div>
                </div>

                {/* Brand & Social */}
                <div className="space-y-6">
                    <a href="#" className="text-4xl font-heading text-white hover:text-primary transition-colors">
                        Feane
                    </a>
                    <p className="text-gray-400 max-w-sm mx-auto">
                        Necessary, making this the first true generator on the Internet. It uses a dictionary of over 200 Latin words, combined with
                    </p>
                    <div className="flex items-center justify-center space-x-4 pt-4">
                        <SocialIcon icon={<Facebook size={20} />} href="#" />
                        <SocialIcon icon={<Twitter size={20} />} href="#" />
                        <SocialIcon icon={<Linkedin size={20} />} href="#" />
                        <SocialIcon icon={<Instagram size={20} />} href="#" />
                    </div>
                </div>

                {/* Opening Hours */}
                <div className="space-y-6">
                    <h3 className="text-2xl font-heading mb-6">Opening Hours</h3>
                    <div className="space-y-2 text-gray-400">
                        <p>Everyday</p>
                        <p>10.00 Am -10.00 Pm</p>
                    </div>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-6 mt-20 pt-8 border-t border-white/10 text-center text-gray-400">
                <p>© {new Date().getFullYear()} All Rights Reserved By Free Html Templates</p>
            </div>
        </footer>
    );
}

function SocialIcon({ icon, href }: { icon: React.ReactNode; href: string }) {
    return (
        <a
            href={href}
            className="h-10 w-10 rounded-full bg-white text-secondary flex items-center justify-center hover:bg-primary hover:text-secondary transition-all hover:-translate-y-1"
        >
            {icon}
        </a>
    );
}
