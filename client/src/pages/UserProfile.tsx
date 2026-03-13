import { useState, useRef } from 'react';
import { User, Mail, Phone, MapPin, Camera, Save, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import AnimatedContent from '@/components/common/animated-content';

export function UserProfile() {
    const [userInfo, setUserInfo] = useState({
        name: '',
        email: '',
        phone: '',
        address: '',
        location: '',
        image: null as string | null
    });

    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setUserInfo(prev => ({ ...prev, [name]: value }));
    };

    const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setUserInfo(prev => ({ ...prev, image: reader.result as string }));
            };
            reader.readAsDataURL(file);
        }
    };

    const handleSave = (e: React.FormEvent) => {
        e.preventDefault();
        console.log('👤 User Profile Updated:', {
            ...userInfo,
            updatedAt: new Date().toLocaleString()
        });
        toast.success('Profile saved successfully! Check console for details.');
    };

    return (
        <div className="pt-32 pb-20 bg-gray-50 min-h-screen">
            <div className="container mx-auto px-6 max-w-4xl">
                <AnimatedContent direction="vertical" distance={20}>
                    <div className="flex items-center gap-4 mb-12">
                        <Link to="/" className="p-2 hover:bg-gray-200 rounded-full transition-colors text-secondary">
                            <ArrowLeft size={24} />
                        </Link>
                        <h1 className="text-4xl font-heading text-secondary">Your Profile</h1>
                    </div>
                </AnimatedContent>

                <div className="bg-white rounded-3xl shadow-xl overflow-hidden flex flex-col md:flex-row">
                    {/* Sidebar / Image Upload */}
                    <div className="md:w-1/3 bg-secondary p-12 text-center flex flex-col items-center justify-center">
                        <AnimatedContent delay={0.1}>
                            <div className="relative group">
                                <div className="w-40 h-40 rounded-full border-4 border-primary overflow-hidden bg-gray-200">
                                    {userInfo.image ? (
                                        <img src={userInfo.image} alt="Profile" className="w-full h-full object-cover" />
                                    ) : (
                                        <User size={80} className="text-gray-400 mt-6 mx-auto" />
                                    )}
                                </div>
                                <button
                                    onClick={() => fileInputRef.current?.click()}
                                    className="absolute bottom-2 right-2 p-3 bg-primary text-secondary rounded-full border-4 border-secondary group-hover:scale-110 transition-transform shadow-lg"
                                >
                                    <Camera size={20} />
                                </button>
                                <input
                                    type="file"
                                    ref={fileInputRef}
                                    onChange={handleImageUpload}
                                    className="hidden"
                                    accept="image/*"
                                />
                            </div>
                            <h2 className="text-white mt-6 font-bold text-xl">{userInfo.name || 'Your Name'}</h2>
                            <p className="text-gray-400 text-sm mt-1">{userInfo.email || 'your@email.com'}</p>
                        </AnimatedContent>
                    </div>

                    {/* Form */}
                    <div className="flex-1 p-12">
                        <form onSubmit={handleSave} className="space-y-6">
                            <AnimatedContent delay={0.2} distance={30}>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="space-y-2">
                                        <label className="text-sm font-bold text-gray-500 uppercase tracking-wider flex items-center gap-2">
                                            <User size={14} className="text-primary" /> Full Name
                                        </label>
                                        <input
                                            type="text"
                                            name="name"
                                            value={userInfo.name}
                                            onChange={handleChange}
                                            placeholder="John Doe"
                                            className="w-full p-4 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:border-primary transition-colors text-secondary"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-sm font-bold text-gray-500 uppercase tracking-wider flex items-center gap-2">
                                            <Mail size={14} className="text-primary" /> Email Address
                                        </label>
                                        <input
                                            type="email"
                                            name="email"
                                            value={userInfo.email}
                                            onChange={handleChange}
                                            placeholder="john@example.com"
                                            className="w-full p-4 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:border-primary transition-colors text-secondary"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-sm font-bold text-gray-500 uppercase tracking-wider flex items-center gap-2">
                                            <Phone size={14} className="text-primary" /> Phone Number
                                        </label>
                                        <input
                                            type="tel"
                                            name="phone"
                                            value={userInfo.phone}
                                            onChange={handleChange}
                                            placeholder="+1 234 567 890"
                                            className="w-full p-4 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:border-primary transition-colors text-secondary"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-sm font-bold text-gray-500 uppercase tracking-wider flex items-center gap-2">
                                            <MapPin size={14} className="text-primary" /> Location
                                        </label>
                                        <input
                                            type="text"
                                            name="location"
                                            value={userInfo.location}
                                            onChange={handleChange}
                                            placeholder="City, Country"
                                            className="w-full p-4 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:border-primary transition-colors text-secondary"
                                        />
                                    </div>
                                </div>
                                <div className="mt-6 space-y-2">
                                    <label className="text-sm font-bold text-gray-500 uppercase tracking-wider flex items-center gap-2">
                                        <MapPin size={14} className="text-primary" /> Full Address
                                    </label>
                                    <input
                                        type="text"
                                        name="address"
                                        value={userInfo.address}
                                        onChange={handleChange}
                                        placeholder="123 Street Name, Area"
                                        className="w-full p-4 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:border-primary transition-colors text-secondary"
                                    />
                                </div>

                                <div className="mt-12 flex justify-end">
                                    <Button type="submit" size="lg" className="px-12 py-6 text-lg gap-2">
                                        <Save size={20} /> Save Changes
                                    </Button>
                                </div>
                            </AnimatedContent>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    );
}
