import React, { useState, useEffect, useRef } from 'react';
import { Search, GraduationCap, Users, Briefcase, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { db } from '@/services/database.service';
import { Student, Teacher, Employee } from '@/types';

interface SearchResult {
  type: 'student' | 'teacher' | 'employee';
  id: string;
  name: string;
  subtitle: string;
  icon: React.ElementType;
  color: string;
  path: string;
}

export const GlobalSearch: React.FC = () => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  // Fermer le dropdown en cliquant à l'extérieur
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Rechercher dans la base de données
  useEffect(() => {
    const searchData = async () => {
      if (query.trim().length < 2) {
        setResults([]);
        setIsOpen(false);
        return;
      }

      setLoading(true);
      setIsOpen(true);

      try {
        const searchTerm = query.toLowerCase();
        const allResults: SearchResult[] = [];

        // Rechercher les élèves
        const students = await db.getAllStudents();
        const matchingStudents = students.filter((student: Student) => {
          const fullName = `${student.first_name} ${student.last_name}`.toLowerCase();
          const nisuCode = student.nisu_code?.toLowerCase() || '';
          const studentClass = student.class?.toLowerCase() || '';
          return fullName.includes(searchTerm) || nisuCode.includes(searchTerm) || studentClass.includes(searchTerm);
        });

        matchingStudents.slice(0, 5).forEach((student: Student) => {
          allResults.push({
            type: 'student',
            id: String(student.id || ''),
            name: `${student.first_name} ${student.last_name}`,
            subtitle: `${student.class} • ${student.nisu_code}`,
            icon: GraduationCap,
            color: 'text-blue-600',
            path: `/students/${student.id}`,
          });
        });

        // Rechercher les professeurs
        const teachers = await db.getAllTeachers();
        const matchingTeachers = teachers.filter((teacher: Teacher) => {
          const fullName = `${teacher.first_name} ${teacher.last_name}`.toLowerCase();
          const role = teacher.role?.toLowerCase() || '';
          return fullName.includes(searchTerm) || role.includes(searchTerm);
        });

        matchingTeachers.slice(0, 5).forEach((teacher: Teacher) => {
          allResults.push({
            type: 'teacher',
            id: String(teacher.id || ''),
            name: `${teacher.first_name} ${teacher.last_name}`,
            subtitle: teacher.role || 'Pas de rôle',
            icon: Users,
            color: 'text-orange-600',
            path: `/teachers/${teacher.id}`,
          });
        });

        // Rechercher les employés
        const employees = await db.getAllEmployees();
        const matchingEmployees = employees.filter((employee: Employee) => {
          const fullName = `${employee.first_name} ${employee.last_name}`.toLowerCase();
          const role = employee.role?.toLowerCase() || '';
          return fullName.includes(searchTerm) || role.includes(searchTerm);
        });

        matchingEmployees.slice(0, 5).forEach((employee: Employee) => {
          allResults.push({
            type: 'employee',
            id: String(employee.id || ''),
            name: `${employee.first_name} ${employee.last_name}`,
            subtitle: employee.role || 'Pas de rôle',
            icon: Briefcase,
            color: 'text-green-600',
            path: `/employees/${employee.id}`,
          });
        });

        setResults(allResults);
      } catch (error) {
        console.error('Erreur lors de la recherche:', error);
        setResults([]);
      } finally {
        setLoading(false);
      }
    };

    const debounceTimer = setTimeout(searchData, 300);
    return () => clearTimeout(debounceTimer);
  }, [query]);

  const handleResultClick = (result: SearchResult) => {
    navigate(result.path);
    setQuery('');
    setResults([]);
    setIsOpen(false);
  };

  const handleClear = () => {
    setQuery('');
    setResults([]);
    setIsOpen(false);
    inputRef.current?.focus();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      setIsOpen(false);
      inputRef.current?.blur();
    }
  };

  return (
    <div ref={searchRef} className="relative">
      {/* Input de recherche */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-text-light" size={18} />
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => query.length >= 2 && setIsOpen(true)}
          onKeyDown={handleKeyDown}
          placeholder="Rechercher élève, prof, employé..."
          className="pl-10 pr-10 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent w-64"
        />
        {query && (
          <button
            onClick={handleClear}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
          >
            <X size={16} />
          </button>
        )}
      </div>

      {/* Dropdown des résultats */}
      {isOpen && (
        <div className="absolute top-full mt-2 w-96 bg-white rounded-lg shadow-xl border border-gray-200 max-h-96 overflow-y-auto z-50">
          {loading ? (
            <div className="p-4 text-center text-gray-500">
              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary mx-auto"></div>
              <p className="mt-2 text-sm">Recherche en cours...</p>
            </div>
          ) : results.length > 0 ? (
            <div className="py-2">
              <div className="px-4 py-2 text-xs font-semibold text-gray-500 uppercase">
                {results.length} résultat{results.length > 1 ? 's' : ''} trouvé{results.length > 1 ? 's' : ''}
              </div>
              {results.map((result, index) => {
                const Icon = result.icon;
                return (
                  <button
                    key={`${result.type}-${result.id}-${index}`}
                    onClick={() => handleResultClick(result)}
                    className="w-full px-4 py-3 hover:bg-gray-50 flex items-center gap-3 transition-colors text-left"
                  >
                    <div className={`p-2 rounded-lg bg-gray-100 ${result.color}`}>
                      <Icon size={20} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-gray-900 truncate">{result.name}</p>
                      <p className="text-sm text-gray-500 truncate">{result.subtitle}</p>
                    </div>
                    <div className="text-xs text-gray-400 capitalize">
                      {result.type === 'student' ? 'Élève' : result.type === 'teacher' ? 'Prof' : 'Employé'}
                    </div>
                  </button>
                );
              })}
            </div>
          ) : query.length >= 2 ? (
            <div className="p-8 text-center text-gray-500">
              <Search size={32} className="mx-auto mb-2 text-gray-400" />
              <p className="font-medium">Aucun résultat</p>
              <p className="text-sm mt-1">Essayez avec un autre terme de recherche</p>
            </div>
          ) : (
            <div className="p-8 text-center text-gray-500">
              <Search size={32} className="mx-auto mb-2 text-gray-400" />
              <p className="text-sm">Tapez au moins 2 caractères pour rechercher</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
