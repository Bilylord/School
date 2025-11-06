import React from 'react';
import { Modal } from '@/components/common/Modal';
import { LevelConfiguration } from '@/types';

interface SecondaireConfigModalProps {
  isOpen: boolean;
  onClose: () => void;
  config: LevelConfiguration[];
  nomenclature: 'standard' | 'french';
  onSave: () => void;
  onConfigChange: (config: LevelConfiguration[]) => void;
  onNomenclatureChange: (nomenclature: 'standard' | 'french') => void;
}

export const SecondaireConfigModal: React.FC<SecondaireConfigModalProps> = ({
  isOpen,
  onClose,
  config,
  nomenclature,
  onSave,
  onConfigChange,
  onNomenclatureChange,
}) => {
  const updateLevel = (levelNum: number, field: 'sections' | 'capacity', value: any) => {
    const newConfig = config.map(level => {
      if (level.level_number === levelNum) {
        if (field === 'sections') {
          return { ...level, sections: value.split(',').map((s: string) => s.trim()).filter(Boolean) };
        }
        return { ...level, [field]: value };
      }
      return level;
    });
    onConfigChange(newConfig);
  };

  const getDisplayName = (levelNum: number) => {
    if (nomenclature === 'french') {
      return ['Rhéto', 'Seconde', 'Philo'][levelNum - 7];
    }
    return `${levelNum}AF`;
  };

  const getAlternativeName = (levelNum: number) => {
    return ['Rhéto', 'Seconde', 'Philo'][levelNum - 7];
  };

  const generatePreview = () => {
    const classes: string[] = [];
    config.forEach(level => {
      level.sections.forEach(section => {
        classes.push(`${getDisplayName(level.level_number)}-${section}`);
      });
    });
    return classes;
  };

  const totalCapacity = config.reduce((sum, level) => sum + (level.sections.length * level.capacity), 0);

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Modifier la configuration Secondaire" size="xl">
      <div className="space-y-6">
        {/* Nomenclature Selection */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-3">
            Nomenclature à utiliser
          </label>
          <div className="space-y-2">
            <label className="flex items-center p-3 border rounded-lg cursor-pointer hover:bg-gray-50">
              <input 
                type="radio" 
                name="sec_nomenclature" 
                value="standard" 
                checked={nomenclature === 'standard'}
                onChange={(e) => onNomenclatureChange(e.target.value as any)}
                className="w-4 h-4 text-blue-600" 
              />
              <div className="ml-3">
                <div className="font-medium">Standard (Système haïtien)</div>
                <div className="text-sm text-gray-500">7ème AF, 8ème AF, 9ème AF</div>
              </div>
            </label>
            
            <label className="flex items-center p-3 border rounded-lg cursor-pointer hover:bg-gray-50">
              <input 
                type="radio" 
                name="sec_nomenclature" 
                value="french" 
                checked={nomenclature === 'french'}
                onChange={(e) => onNomenclatureChange(e.target.value as any)}
                className="w-4 h-4 text-blue-600" 
              />
              <div className="ml-3">
                <div className="font-medium">Système Français</div>
                <div className="text-sm text-gray-500">Rhéto, Seconde, Philo</div>
              </div>
            </label>
          </div>
        </div>

        {/* Level Configuration */}
        <div className="max-h-96 overflow-y-auto space-y-4 pr-2">
          <h4 className="font-semibold text-gray-800 sticky top-0 bg-white py-2">
            Configuration des 3 niveaux
          </h4>
          
          {config.map((level) => (
            <div key={level.level_number} className="p-4 border border-purple-200 bg-purple-50 rounded-lg">
              <div className="font-medium text-purple-900 mb-3">
                {level.level_number}ème AF (Année Fondamentale) - {getAlternativeName(level.level_number)}
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-gray-700 mb-1">Sections disponibles</label>
                  <input 
                    type="text" 
                    value={level.sections.join(', ')}
                    onChange={(e) => updateLevel(level.level_number, 'sections', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg" 
                    placeholder="Ex: A, B, C"
                  />
                  <p className="text-xs text-gray-500 mt-1">Séparez les sections par des virgules</p>
                </div>
                <div>
                  <label className="block text-sm text-gray-700 mb-1">Capacité par section</label>
                  <input 
                    type="number" 
                    value={level.capacity}
                    onChange={(e) => updateLevel(level.level_number, 'capacity', parseInt(e.target.value))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg" 
                    min="1"
                  />
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Preview */}
        <div className="p-4 bg-gray-100 rounded-lg">
          <div className="text-sm font-medium text-gray-700 mb-2">Aperçu des classes qui seront générées :</div>
          <div className="flex flex-wrap gap-2">
            {generatePreview().map((className, idx) => (
              <span key={idx} className="px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-sm">
                {className}
              </span>
            ))}
          </div>
          <div className="mt-2 text-sm text-gray-600">
            <strong>Total :</strong> {generatePreview().length} classes | <strong>Capacité totale :</strong> {totalCapacity} élèves
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-3 justify-end">
          <button 
            type="button" 
            onClick={onClose}
            className="px-6 py-2.5 border border-gray-300 rounded-lg hover:bg-gray-50"
          >
            Annuler
          </button>
          <button 
            type="button"
            onClick={onSave}
            className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg"
          >
            Enregistrer les modifications
          </button>
        </div>
      </div>
    </Modal>
  );
};
