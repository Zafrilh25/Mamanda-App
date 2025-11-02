
import React from 'react';

const Footer: React.FC = () => {
    return (
        <footer className="bg-white border-t border-gray-200">
            <div className="container mx-auto py-6 px-4 sm:px-6 lg:px-8">
                <div className="flex flex-col sm:flex-row justify-between items-center text-center sm:text-left">
                    <p className="text-sm text-gray-500">&copy; {new Date().getFullYear()} Mamanda App. All rights reserved.</p>
                    <p className="text-sm text-gray-500 mt-2 sm:mt-0">
                        Stay TechUp with <span className="font-semibold text-cyan-500">UMKM Innovation</span>
                    </p>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
