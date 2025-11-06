import React from 'react';
import { Shield, Info } from 'lucide-react';

export const FirstTimeSetup: React.FC = () => {
  return (
    <div className="bg-blue-50 border-l-4 border-blue-500 p-4 mb-6">
      <div className="flex items-start gap-3">
        <Shield className="text-blue-600 flex-shrink-0 mt-0.5" size={24} />
        <div className="flex-1">
          <h3 className="text-blue-900 font-semibold mb-2 flex items-center gap-2">
            <Info size={18} />
            Configuration de la sécurité
          </h3>
          <p className="text-blue-800 text-sm mb-3">
            Aucun utilisateur n'est configuré. Pour sécuriser votre application, créez votre premier compte administrateur.
          </p>
          <div className="bg-blue-100 rounded-lg p-3 text-sm text-blue-900">
            <p className="font-medium mb-1">📝 Instructions :</p>
            <ol className="list-decimal list-inside space-y-1 ml-2">
              <li>Cliquez sur "Ajouter un utilisateur"</li>
              <li>Remplissez les informations du compte</li>
              <li>Choisissez un mot de passe sécurisé (minimum 6 caractères)</li>
              <li>Une fois créé, vous devrez vous connecter à chaque démarrage</li>
            </ol>
          </div>
          <p className="text-blue-700 text-xs mt-3 italic">
            💡 Astuce : Conservez vos identifiants en lieu sûr. Vous pourrez créer d'autres comptes plus tard.
          </p>
        </div>
      </div>
    </div>
  );
};
