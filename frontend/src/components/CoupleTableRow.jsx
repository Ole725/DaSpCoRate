// /frontend/src/components/CoupleTableRow.jsx

import React from 'react';
import { Link } from 'react-router-dom';
import { FaEdit, FaTrash, FaChevronDown, FaChevronUp, FaChartBar } from 'react-icons/fa';
import { ClipLoader } from 'react-spinners';

const CoupleTableRow = ({ item, headers, isExpanded, onToggle, onEdit, onDelete, isActionLoading }) => {
  return (
    <React.Fragment>
      <tr className={`transition-colors ${isExpanded ? 'bg-indigo-50/50 dark:bg-indigo-900/20' : 'hover:bg-gray-50/80 dark:hover:bg-gray-700/40'}`}>
        <td className="px-6 py-4 whitespace-nowrap text-left text-sm font-medium">
          <button
            onClick={() => onToggle(item.id)}
            className="p-2 rounded-lg text-gray-500 hover:text-indigo-600 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
            aria-label="Aktionen anzeigen"
          >
            {isExpanded ? <FaChevronUp /> : <FaChevronDown />}
          </button>
        </td>
        
        {headers.map((header) => (
          <td key={header.key} className={`px-6 py-4 whitespace-nowrap text-sm ${header.className || 'text-gray-800 dark:text-gray-200 font-medium'}`}>
            {header.render(item)}
          </td>
        ))}
      </tr>

      {isExpanded && (
        <tr className="bg-gray-50/90 dark:bg-gray-900/50">
          <td colSpan={headers.length + 1} className="px-6 py-3.5">
            <div className="flex flex-wrap justify-start items-center gap-3 min-h-[2.25rem]">
              {isActionLoading ? (
                <ClipLoader color={"#4f46e5"} size={22} />
              ) : (
                <>
                  <Link
                    to={`../wertungen/${item.id}`}
                    className="bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold py-2 px-3.5 rounded-lg flex items-center gap-2 shadow-sm transition-colors"
                  >
                    <FaChartBar size={14} />
                    <span>Wertungen</span>
                  </Link>

                  <button
                    onClick={() => onEdit(item)}
                    className="bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold py-2 px-3.5 rounded-lg flex items-center gap-2 shadow-sm transition-colors"
                  >
                    <FaEdit size={14} />
                    <span>Bearbeiten</span>
                  </button>
                  <button
                    onClick={() => onDelete(item)}
                    className="bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold py-2 px-3.5 rounded-lg flex items-center gap-2 shadow-sm transition-colors"
                  >
                    <FaTrash size={14} />
                    <span>Löschen</span>
                  </button>
                </>
              )}
            </div>
          </td>
        </tr>
      )}
    </React.Fragment>
  );
};

export default React.memo(CoupleTableRow);