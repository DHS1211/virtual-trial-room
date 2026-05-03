import React from 'react';

const CategoryTabs = ({ categories, activeCategory, onCategoryChange }) => {
  return (
    <div className="flex flex-wrap items-center gap-2 mb-8 bg-gray-50 dark:bg-slate-800/50 p-2 rounded-2xl w-fit mx-auto md:mx-0 shadow-sm border border-gray-100 dark:border-slate-700">
      {categories.map((category) => (
        <button
          key={category}
          onClick={() => onCategoryChange(category)}
          className={`px-6 py-2.5 rounded-xl text-sm font-bold transition-all ${
            activeCategory === category
              ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/20 transform scale-105'
              : 'text-gray-500 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-white dark:hover:bg-slate-800'
          }`}
        >
          {category}
        </button>
      ))}
    </div>
  );
};

export default CategoryTabs;