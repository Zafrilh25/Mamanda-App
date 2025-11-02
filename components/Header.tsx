
import React from 'react';

const Header: React.FC = () => {
    return (
        <header className="bg-white/80 backdrop-blur-md shadow-sm sticky top-0 z-40">
            <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between h-16">
                    <div className="flex items-center space-x-2">
                         <div className="w-8 h-8 bg-cyan-400 rounded-lg"></div>
                         <span className="text-xl font-bold text-gray-800">Mamanda App</span>
                    </div>
                    <nav className="flex items-center space-x-4">
                        <a href="#" className="text-sm font-medium text-gray-600 hover:text-cyan-500 transition-colors">Docs</a>
                        <a href="#" className="text-sm font-medium text-gray-600 hover:text-cyan-500 transition-colors">Feedback</a>
                    </nav>
                </div>
            </div>
        </header>
    );
};

export default Header;
