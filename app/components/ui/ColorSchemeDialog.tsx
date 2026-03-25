import React, { useState, useEffect } from 'react';
import { Dialog, DialogTitle, DialogDescription, DialogRoot } from './Dialog';
import { Button } from './Button';
import { IconButton } from './IconButton';
import type { DesignScheme } from '~/types/design-scheme';
import { defaultDesignScheme, designFeatures, designFonts, paletteRoles } from '~/types/design-scheme';

export interface ColorSchemeDialogProps {
  designScheme?: DesignScheme;
  setDesignScheme?: (scheme: DesignScheme) => void;
}

export const ColorSchemeDialog: React.FC<ColorSchemeDialogProps> = ({ setDesignScheme, designScheme }) => {
  const [palette, setPalette] = useState<{ [key: string]: string }>(() => {
    if (designScheme?.palette) {
      return { ...defaultDesignScheme.palette, ...designScheme.palette };
    }

    return defaultDesignScheme.palette;
  });

  const [features, setFeatures] = useState<string[]>(designScheme?.features || defaultDesignScheme.features);
  const [font, setFont] = useState<string[]>(designScheme?.font || ['Inter']);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<'colors' | 'typography' | 'features'>('colors');

  useEffect(() => {
    if (designScheme) {
      setPalette(() => ({ ...defaultDesignScheme.palette, ...designScheme.palette }));
      setFeatures(designScheme.features || defaultDesignScheme.features);
      setFont(designScheme.font || ['Inter']);
    } else {
      setPalette(defaultDesignScheme.palette);
      setFeatures(defaultDesignScheme.features);
      setFont(['Inter']);
    }
  }, [designScheme]);

  const handleColorChange = (role: string, value: string) => {
    setPalette((prev) => ({ ...prev, [role]: value }));
  };

  const handleFeatureToggle = (key: string) => {
    setFeatures((prev) => (prev.includes(key) ? prev.filter((f) => f !== key) : [...prev, key]));
  };

  const handleFontToggle = (key: string) => {
    setFont((prev) => (prev.includes(key) ? prev.filter((f) => f !== key) : [...prev, key]));
  };

  const handleSave = () => {
    setDesignScheme?.({ palette, features, font });
    setIsDialogOpen(false);
  };

  const handleReset = () => {
    setPalette(defaultDesignScheme.palette);
    setFeatures(defaultDesignScheme.features);
    setFont(['Inter']);
  };

  const renderColorSection = () => (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold text-exxede-elements-textPrimary flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-exxede-elements-item-contentAccent"></div>
          Color Palette
        </h3>
        <button
          onClick={handleReset}
          className="text-sm bg-transparent hover:bg-exxede-elements-bg-depth-2 text-exxede-elements-textSecondary hover:text-exxede-elements-textPrimary rounded-lg flex items-center gap-2 transition-all duration-200"
        >
          <span className="i-ph:arrow-clockwise text-sm" />
          Reset
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 max-h-64 overflow-y-auto pr-2 custom-scrollbar">
        {paletteRoles.map((role) => (
          <div
            key={role.key}
            className="group flex items-center gap-3 p-3 rounded-lg bg-exxede-elements-bg-depth-3 hover:bg-exxede-elements-bg-depth-2 border border-transparent hover:border-exxede-elements-borderColor transition-all duration-200"
          >
            <div className="relative flex-shrink-0">
              <div
                className="w-10 h-10 rounded-lg shadow-sm cursor-pointer transition-all duration-200 hover:scale-105 ring-2 ring-transparent hover:ring-exxede-elements-borderColorActive"
                style={{ backgroundColor: palette[role.key] || '#808080' }}
                onClick={() => document.getElementById(`color-input-${role.key}`)?.click()}
                role="button"
                tabIndex={0}
                aria-label={`Change ${role.label} color`}
              />
              <input
                id={`color-input-${role.key}`}
                type="color"
                value={palette[role.key] || '#808080'}
                onChange={(e) => handleColorChange(role.key, e.target.value)}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                tabIndex={-1}
              />
              <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-exxede-elements-bg-depth-1 rounded-full flex items-center justify-center shadow-sm">
                <span className="i-ph:pencil-simple text-xs text-exxede-elements-textSecondary" />
              </div>
            </div>
            <div className="flex-1 min-w-0">
              <div className="font-medium text-sm text-exxede-elements-textPrimary transition-colors">{role.label}</div>
              <div className="text-xs text-exxede-elements-textSecondary line-clamp-1 leading-relaxed">
                {role.description}
              </div>
              <div className="text-xs text-exxede-elements-textTertiary font-mono mt-1 px-1.5 py-0.5 bg-exxede-elements-bg-depth-1 rounded inline-block opacity-80">
                {(palette[role.key] || '#808080').toUpperCase()}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  const renderTypographySection = () => (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold text-exxede-elements-textPrimary flex items-center gap-2">
        <div className="w-2 h-2 rounded-full bg-exxede-elements-item-contentAccent"></div>
        Typography
      </h3>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2 max-h-64 overflow-y-auto pr-2 custom-scrollbar">
        {designFonts.map((f) => (
          <button
            key={f.key}
            type="button"
            onClick={() => handleFontToggle(f.key)}
            className={`group p-3 rounded-lg border transition-all duration-200 focus:outline-none focus:ring-1 focus:ring-exxede-elements-borderColorActive ${
              font.includes(f.key)
                ? 'bg-exxede-elements-item-backgroundAccent border-exxede-elements-borderColorActive shadow-sm'
                : 'bg-exxede-elements-background-depth-3 border-exxede-elements-borderColor hover:border-exxede-elements-borderColorActive hover:bg-exxede-elements-bg-depth-2'
            }`}
          >
            <div className="text-center space-y-2">
              <div
                className={`text-xl font-medium transition-colors leading-none ${
                  font.includes(f.key) ? 'text-exxede-elements-item-contentAccent' : 'text-exxede-elements-textPrimary'
                }`}
                style={{ fontFamily: f.family || f.key }}
              >
                {f.preview}
              </div>
              <div className="space-y-0.5">
                <div
                  className={`text-xs font-medium transition-colors ${
                    font.includes(f.key) ? 'text-exxede-elements-item-contentAccent' : 'text-exxede-elements-textSecondary'
                  }`}
                >
                  {f.label}
                </div>
                <div className="text-xs text-exxede-elements-textTertiary opacity-70">
                  {f.key === 'JetBrains Mono' ? 'Code' : 
                   f.key === 'Playfair Display' ? 'Elegant' :
                   f.key === 'Fira Code' ? 'Developer' :
                   f.key === 'Merriweather' ? 'Reading' :
                   f.key === 'Space Grotesk' ? 'Modern' :
                   'Clean'}
                </div>
              </div>
              {font.includes(f.key) && (
                <div className="w-4 h-4 mx-auto bg-exxede-elements-item-contentAccent rounded-full flex items-center justify-center">
                  <span className="i-ph:check text-white text-xs" />
                </div>
              )}
            </div>
          </button>
        ))}
      </div>
    </div>
  );

  const renderFeaturesSection = () => (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold text-exxede-elements-textPrimary flex items-center gap-2">
        <div className="w-2 h-2 rounded-full bg-exxede-elements-item-contentAccent"></div>
        Design Features
      </h3>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 max-h-64 overflow-y-auto pr-2 custom-scrollbar">
        {designFeatures.map((f) => {
          const isSelected = features.includes(f.key);

          return (
            <button
              key={f.key}
              type="button"
              onClick={() => handleFeatureToggle(f.key)}
              className={`group relative w-full p-4 text-sm font-medium transition-all duration-200 bg-exxede-elements-background-depth-3 text-exxede-elements-item-textSecondary ${
                f.key === 'rounded'
                  ? isSelected
                    ? 'rounded-2xl'
                    : 'rounded-lg'
                  : f.key === 'border'
                    ? 'rounded-lg'
                    : 'rounded-lg'
              } ${
                f.key === 'border'
                  ? isSelected
                    ? 'border-2 border-exxede-elements-borderColorActive bg-exxede-elements-item-backgroundAccent text-exxede-elements-item-contentAccent'
                    : 'border border-exxede-elements-borderColor hover:border-exxede-elements-borderColorActive text-exxede-elements-textSecondary'
                  : f.key === 'gradient'
                    ? ''
                    : isSelected
                      ? 'bg-exxede-elements-item-backgroundAccent text-exxede-elements-item-contentAccent shadow-sm'
                      : 'bg-exxede-elements-bg-depth-3 hover:bg-exxede-elements-bg-depth-2 text-exxede-elements-textSecondary hover:text-exxede-elements-textPrimary'
              } ${f.key === 'shadow' ? (isSelected ? 'shadow-lg' : 'shadow-sm') : 'shadow-sm'}`}
              style={{
                ...(f.key === 'gradient' && {
                  background: isSelected
                    ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
                    : 'var(--exxede-elements-bg-depth-3)',
                  color: isSelected ? 'white' : 'var(--exxede-elements-textSecondary)',
                }),
              }}
            >
              <div className="flex flex-col items-center gap-3">
                <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-exxede-elements-bg-depth-1 bg-opacity-20">
                  {f.key === 'rounded' && (
                    <div
                      className={`w-5 h-5 bg-current transition-all duration-200 ${
                        isSelected ? 'rounded-full' : 'rounded'
                      } opacity-80`}
                    />
                  )}
                  {f.key === 'border' && (
                    <div
                      className={`w-5 h-5 rounded-md transition-all duration-200 ${
                        isSelected ? 'border-2 border-current opacity-90' : 'border border-current opacity-70'
                      }`}
                    />
                  )}
                  {f.key === 'gradient' && (
                    <div className="w-5 h-5 rounded-md bg-gradient-to-br from-purple-400 via-pink-400 to-indigo-400 opacity-90" />
                  )}
                  {f.key === 'shadow' && (
                    <div className="relative">
                      <div
                        className={`w-5 h-5 bg-current rounded-md transition-all duration-200 ${
                          isSelected ? 'opacity-90' : 'opacity-70'
                        }`}
                      />
                      <div
                        className={`absolute top-0.5 left-0.5 w-5 h-5 bg-current rounded-md transition-all duration-200 ${
                          isSelected ? 'opacity-40' : 'opacity-30'
                        }`}
                      />
                    </div>
                  )}
                  {f.key === 'frosted-glass' && (
                    <div className="relative">
                      <div
                        className={`w-5 h-5 rounded-md transition-all duration-200 backdrop-blur-sm bg-white/20 border border-white/30 ${
                          isSelected ? 'opacity-90' : 'opacity-70'
                        }`}
                      />
                      <div
                        className={`absolute inset-0 w-5 h-5 rounded-md transition-all duration-200 backdrop-blur-md bg-gradient-to-br from-white/10 to-transparent ${
                          isSelected ? 'opacity-60' : 'opacity-40'
                        }`}
                      />
                    </div>
                  )}
                </div>

                <div className="text-center">
                  <div className="font-medium text-xs">{f.label}</div>
                  {isSelected && <div className="mt-1 w-6 h-0.5 bg-current rounded-full mx-auto opacity-60" />}
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );

  const getSelectedColors = () => {
    return Object.entries(palette).slice(0, 4);
  };

  return (
    <div className="relative">
      <IconButton 
        title="Design Palette" 
        className="transition-all group relative" 
        onClick={() => setIsDialogOpen(!isDialogOpen)}
      >
        <div className="flex items-center gap-1.5">
          <div className="flex items-center gap-0.5">
            {getSelectedColors().map(([key, color]) => (
              <div
                key={key}
                className="w-3 h-3 rounded-full border border-exxede-elements-borderColor shadow-sm"
                style={{ backgroundColor: color }}
              />
            ))}
          </div>
          <div className="i-ph:palette text-lg opacity-70 group-hover:opacity-100 transition-opacity"></div>
        </div>
      </IconButton>

      <DialogRoot open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <Dialog>
          <div className="w-full max-w-4xl mx-auto py-4 px-4 max-h-[85vh] flex flex-col gap-4 overflow-hidden">
            <div className="text-center">
              <DialogTitle className="text-xl font-bold text-exxede-elements-textPrimary mb-1">
                Design System
              </DialogTitle>
              <DialogDescription className="text-sm text-exxede-elements-textSecondary">
                Customize colors, typography, and visual features to guide AI in creating designs that match your style
              </DialogDescription>
            </div>

            {/* Navigation Tabs */}
            <div className="flex gap-1 p-1 bg-exxede-elements-bg-depth-3 rounded-lg">
              {[
                { key: 'colors', label: 'Colors', icon: 'i-ph:palette' },
                { key: 'typography', label: 'Typography', icon: 'i-ph:text-aa' },
                { key: 'features', label: 'Features', icon: 'i-ph:magic-wand' },
              ].map((tab) => (
                <button
                  key={tab.key}
                  onClick={() => setActiveSection(tab.key as any)}
                  className={`flex-1 flex items-center justify-center gap-2 px-3 py-2 rounded-md font-medium transition-all duration-200 text-sm ${
                    activeSection === tab.key
                      ? 'bg-exxede-elements-background-depth-1 text-exxede-elements-textPrimary shadow-sm'
                      : 'text-exxede-elements-textSecondary hover:text-exxede-elements-textPrimary hover:bg-exxede-elements-bg-depth-2'
                  }`}
                >
                  <span className={`${tab.icon} text-base`} />
                  <span>{tab.label}</span>
                </button>
              ))}
            </div>

            {/* Content Area */}
            <div className="flex-1 overflow-y-auto">
              {activeSection === 'colors' && renderColorSection()}
              {activeSection === 'typography' && renderTypographySection()}
              {activeSection === 'features' && renderFeaturesSection()}
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row justify-between items-center gap-3 pt-2 border-t border-exxede-elements-borderColor">
              <div className="text-xs text-exxede-elements-textSecondary">
                {Object.keys(palette).length} colors • {font.length} fonts • {features.length} features
              </div>
              <div className="flex gap-2">
                <Button variant="secondary" onClick={() => setIsDialogOpen(false)} className="text-sm px-4 py-2">
                  Cancel
                </Button>
                <Button
                  onClick={handleSave}
                  className="bg-exxede-elements-button-primary-background hover:bg-exxede-elements-button-primary-backgroundHover text-exxede-elements-button-primary-text text-sm px-4 py-2"
                >
                  Save Changes
                </Button>
              </div>
            </div>
          </div>
        </Dialog>
      </DialogRoot>

      <style>{`
        .custom-scrollbar {
          scrollbar-width: thin;
          scrollbar-color: var(--exxede-elements-textTertiary) transparent;
        }
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background-color: var(--exxede-elements-textTertiary);
          border-radius: 3px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background-color: var(--exxede-elements-textSecondary);
        }
        .line-clamp-1 {
          display: -webkit-box;
          -webkit-line-clamp: 1;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
      `}</style>
    </div>
  );
};
