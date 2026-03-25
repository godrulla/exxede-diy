import React, { useState, useEffect } from 'react';
import { ClientOnly } from 'remix-utils/client-only';
import { classNames } from '~/utils/classNames';
import FilePreview from './FilePreview';
import { ScreenshotStateManager } from './ScreenshotStateManager';
import { SendButton } from './SendButton.client';
import { IconButton } from '~/components/ui/IconButton';
import { toast } from 'react-toastify';
import { SpeechRecognitionButton } from '~/components/chat/SpeechRecognition';
import { SupabaseConnection } from './SupabaseConnection';
import { ExpoQrModal } from '~/components/workbench/ExpoQrModal';
import { ContextResetButton } from './ContextResetButton';
import styles from './BaseChat.module.scss';
import type { ProviderInfo } from '~/types/model';
import { ColorSchemeDialog } from '~/components/ui/ColorSchemeDialog';
import type { DesignScheme } from '~/types/design-scheme';
import type { ElementInfo } from '~/components/workbench/Inspector';
import { useLanguage, translations } from '~/lib/hooks/useLanguage';
import { ModelSelector } from './ModelSelector';
import { ChatSettings } from './ChatSettings';
import { getApiKeysFromCookies } from './APIKeyManager';
import type { ModelInfo } from '~/lib/modules/llm/types';

interface ChatBoxProps {
  uploadedFiles: File[];
  imageDataList: string[];
  textareaRef: React.RefObject<HTMLTextAreaElement> | undefined;
  input: string;
  handlePaste: (e: React.ClipboardEvent) => void;
  TEXTAREA_MIN_HEIGHT: number;
  TEXTAREA_MAX_HEIGHT: number;
  isStreaming: boolean;
  handleSendMessage: (event: React.UIEvent, messageInput?: string) => void;
  isListening: boolean;
  startListening: () => void;
  stopListening: () => void;
  chatStarted: boolean;
  exportChat?: () => void;
  qrModalOpen: boolean;
  setQrModalOpen: (open: boolean) => void;
  handleFileUpload: () => void;
  setProvider?: ((provider: ProviderInfo) => void) | undefined;
  model?: string | undefined;
  setModel?: ((model: string) => void) | undefined;
  provider?: ProviderInfo | undefined;
  providerList?: ProviderInfo[] | undefined;
  modelList?: ModelInfo[] | undefined;
  setUploadedFiles?: ((files: File[]) => void) | undefined;
  setImageDataList?: ((dataList: string[]) => void) | undefined;
  handleInputChange?: ((event: React.ChangeEvent<HTMLTextAreaElement>) => void) | undefined;
  handleStop?: (() => void) | undefined;
  enhancingPrompt?: boolean | undefined;
  enhancePrompt?: (() => void) | undefined;
  chatMode?: 'discuss' | 'build';
  setChatMode?: (mode: 'discuss' | 'build') => void;
  designScheme?: DesignScheme;
  setDesignScheme?: (scheme: DesignScheme) => void;
  selectedElement?: ElementInfo | null;
  setSelectedElement?: ((element: ElementInfo | null) => void) | undefined;
  isModelSettingsCollapsed?: boolean;
  setIsModelSettingsCollapsed?: (collapsed: boolean) => void;
}

export const ChatBox: React.FC<ChatBoxProps> = (props) => {
  const { language } = useLanguage();
  const t = translations[language];
  
  // State for model settings panel
  const [internalModelSettingsCollapsed, setInternalModelSettingsCollapsed] = useState(true);
  const isModelSettingsCollapsed = props.isModelSettingsCollapsed ?? internalModelSettingsCollapsed;
  const setIsModelSettingsCollapsed = props.setIsModelSettingsCollapsed ?? setInternalModelSettingsCollapsed;
  
  // State for API keys and model list
  const [apiKeys, setApiKeys] = useState<Record<string, string>>({});
  const [modelList, setModelList] = useState<ModelInfo[]>([]);
  
  // Random Spanish placeholder messages
  const [placeholderMessage] = useState(() => {
    const messages = [
      "¿Qué vamos a crear hoy?",
      "Vamos a hacer un sueño realidad",
      "Vamos a crear el futuro",
      "Imagina y yo creo por ti"
    ];
    return messages[Math.floor(Math.random() * messages.length)];
  });
  
  // Load API keys from cookies on mount
  useEffect(() => {
    const keys = getApiKeysFromCookies();
    setApiKeys(keys);
  }, []);
  
  // Mock model list - in a real implementation, this would come from props or be fetched
  useEffect(() => {
    if (props.modelList) {
      setModelList(props.modelList);
    } else {
      // Fallback mock data for development
      setModelList([
        { name: 'claude-3-5-sonnet-latest', label: 'Claude 3.5 Sonnet', provider: 'Anthropic' },
        { name: 'gpt-4o', label: 'GPT-4o', provider: 'OpenAI' },
        { name: 'gemini-pro', label: 'Gemini Pro', provider: 'Google' },
      ] as ModelInfo[]);
    }
  }, [props.modelList]);
  
  return (
    <div
      className={classNames(
        'relative backdrop-blur p-3 w-full max-w-chat mx-auto z-prompt rounded-2xl border border-exxede-elements-borderColor',

        /*
         * {
         *   'sticky bottom-2': chatStarted,
         * },
         */
      )}
    >
      <svg className={classNames(styles.PromptEffectContainer)}>
        <defs>
          <linearGradient
            id="line-gradient"
            x1="80%"
            y1="100%"
            x2="114%"
            y2="90%"
            gradientUnits="userSpaceOnUse"
            gradientTransform="rotate(45)"
          >
            <stop offset="0%" stopColor="#00CEC9" stopOpacity="0%"></stop>
            <stop offset="40%" stopColor="#00CEC9" stopOpacity="80%"></stop>
            <stop offset="50%" stopColor="#00CEC9" stopOpacity="80%"></stop>
            <stop offset="100%" stopColor="#00CEC9" stopOpacity="0%"></stop>
          </linearGradient>
          <linearGradient id="shine-gradient">
            <stop offset="0%" stopColor="white" stopOpacity="0%"></stop>
            <stop offset="40%" stopColor="#ffffff" stopOpacity="80%"></stop>
            <stop offset="50%" stopColor="#ffffff" stopOpacity="80%"></stop>
            <stop offset="100%" stopColor="white" stopOpacity="0%"></stop>
          </linearGradient>
        </defs>
        <rect className={classNames(styles.PromptEffectLine)} pathLength="100" strokeLinecap="round"></rect>
        <rect className={classNames(styles.PromptShine)} x="48" y="24" width="70" height="1"></rect>
      </svg>
      <FilePreview
        files={props.uploadedFiles}
        imageDataList={props.imageDataList}
        onRemove={(index) => {
          props.setUploadedFiles?.(props.uploadedFiles.filter((_, i) => i !== index));
          props.setImageDataList?.(props.imageDataList.filter((_, i) => i !== index));
        }}
      />
      <ClientOnly>
        {() => (
          <ScreenshotStateManager
            setUploadedFiles={props.setUploadedFiles}
            setImageDataList={props.setImageDataList}
            uploadedFiles={props.uploadedFiles}
            imageDataList={props.imageDataList}
          />
        )}
      </ClientOnly>
      {props.selectedElement && (
        <div className="flex mx-1.5 gap-2 items-center justify-between text-exxede-elements-textPrimary flex py-1 px-2.5 font-medium text-xs">
          <div className="flex gap-2 items-center lowercase">
            <code className="px-1.5 py-1 mr-0.5 text-exxede-elements-textPrimary">
              {props?.selectedElement?.tagName}
            </code>
            selected for inspection
          </div>
          <button
            className="text-exxede-elements-textPrimary hover:text-exxede-elements-textSecondary transition-colors pointer-auto"
            onClick={() => props.setSelectedElement?.(null)}
          >
            Clear
          </button>
        </div>
      )}
      <div
        className={classNames('relative')}
      >
        <textarea
          ref={props.textareaRef}
          className={classNames(
            'w-full pl-4 pt-4 pr-16 outline-none resize-none text-exxede-elements-textPrimary placeholder-exxede-elements-textTertiary bg-transparent text-sm',
            'transition-all duration-200',
            'hover:border-exxede-elements-focus',
          )}
          onDragEnter={(e) => {
            e.preventDefault();
            e.currentTarget.style.border = '2px solid #1488fc';
          }}
          onDragOver={(e) => {
            e.preventDefault();
            e.currentTarget.style.border = '2px solid #1488fc';
          }}
          onDragLeave={(e) => {
            e.preventDefault();
            e.currentTarget.style.border = '1px solid var(--exxede-elements-borderColor)';
          }}
          onDrop={(e) => {
            e.preventDefault();
            e.currentTarget.style.border = '1px solid var(--exxede-elements-borderColor)';

            const files = Array.from(e.dataTransfer.files);
            files.forEach((file) => {
              if (file.type.startsWith('image/')) {
                const reader = new FileReader();

                reader.onload = (e) => {
                  const base64Image = e.target?.result as string;
                  props.setUploadedFiles?.([...props.uploadedFiles, file]);
                  props.setImageDataList?.([...props.imageDataList, base64Image]);
                };
                reader.readAsDataURL(file);
              }
            });
          }}
          onKeyDown={(event) => {
            if (event.key === 'Enter') {
              if (event.shiftKey) {
                return;
              }

              event.preventDefault();

              if (props.isStreaming) {
                props.handleStop?.();
                return;
              }

              // ignore if using input method engine
              if (event.nativeEvent.isComposing) {
                return;
              }

              props.handleSendMessage?.(event);
            }
          }}
          value={props.input}
          onChange={(event) => {
            props.handleInputChange?.(event);
          }}
          onPaste={props.handlePaste}
          style={{
            minHeight: props.TEXTAREA_MIN_HEIGHT,
            maxHeight: props.TEXTAREA_MAX_HEIGHT,
          }}
          placeholder={placeholderMessage}
          translate="no"
        />
        {/* Minimalistic Enter Button */}
        {(props.input.length > 0 || props.isStreaming || props.uploadedFiles.length > 0) && (
          <button
            className="absolute right-3 top-1/2 transform -translate-y-1/2 p-2 text-exxede-elements-textPrimary hover:text-exxede-elements-textSecondary transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            disabled={!props.providerList || props.providerList.length === 0}
            onClick={(event) => {
              event.preventDefault();
              if (props.isStreaming) {
                props.handleStop?.();
                return;
              }
              if (props.input.length > 0 || props.uploadedFiles.length > 0) {
                props.handleSendMessage?.(event);
              }
            }}
            aria-label={props.isStreaming ? "Stop" : "Send message"}
          >
            {!props.isStreaming ? (
              <div className="i-ph:arrow-right text-lg" />
            ) : (
              <div className="i-ph:stop-circle text-lg" />
            )}
          </button>
        )}
        <div className="flex justify-between items-center text-sm p-4 pt-2">
          <div className="flex gap-1 items-center">
            <IconButton title="Upload file" className="transition-all" onClick={() => props.handleFileUpload()}>
              <div className="i-ph:paperclip text-xl"></div>
            </IconButton>
            <IconButton
              title="Enhance prompt"
              disabled={props.input.length === 0 || props.enhancingPrompt}
              className={classNames('transition-all', props.enhancingPrompt ? 'opacity-100' : '')}
              onClick={() => {
                props.enhancePrompt?.();
                toast.success('Prompt enhanced!');
              }}
            >
              {props.enhancingPrompt ? (
                <div className="i-svg-spinners:90-ring-with-bg text-exxede-elements-loader-progress text-xl animate-spin"></div>
              ) : (
                <div className="i-bolt:stars text-xl"></div>
              )}
            </IconButton>
            
            {props.chatStarted && (
              <IconButton
                title="Discuss"
                className={classNames(
                  'transition-all flex items-center gap-1 px-1.5',
                  props.chatMode === 'discuss'
                    ? 'text-exxede-elements-textPrimary'
                    : 'text-exxede-elements-textTertiary',
                )}
                onClick={() => {
                  props.setChatMode?.(props.chatMode === 'discuss' ? 'build' : 'discuss');
                }}
              >
                <div className={`i-ph:chats text-xl`} />
                {props.chatMode === 'discuss' ? <span>Discuss</span> : <span />}
              </IconButton>
            )}
            <IconButton
              title="Model Settings"
              className={classNames('transition-all flex items-center gap-1', {
                'text-exxede-elements-textPrimary':
                  !isModelSettingsCollapsed,
                'text-exxede-elements-textTertiary':
                  isModelSettingsCollapsed,
              })}
              onClick={() => setIsModelSettingsCollapsed(!isModelSettingsCollapsed)}
              disabled={!props.providerList || props.providerList.length === 0}
            >
              <div className={`i-ph:caret-${isModelSettingsCollapsed ? 'right' : 'down'} text-lg`} />
              {isModelSettingsCollapsed ? <span className="text-xs">{props.model}</span> : <span />}
            </IconButton>
          </div>
          
          <div className="flex items-center gap-1">
            {props.input.length > 3 ? (
              <div className="text-xs text-exxede-elements-textTertiary">
                Use <kbd className="kdb px-1.5 py-0.5 text-exxede-elements-textPrimary">Shift</kbd> +{' '}
                <kbd className="kdb px-1.5 py-0.5 text-exxede-elements-textPrimary">Return</kbd> a new line
              </div>
            ) : null}
            <SpeechRecognitionButton
              isListening={props.isListening}
              onStart={props.startListening}
              onStop={props.stopListening}
              disabled={props.isStreaming}
            />
            <ChatSettings 
              designScheme={props.designScheme} 
              setDesignScheme={props.setDesignScheme}
              chatStarted={props.chatStarted}
            />
          </div>
          <ExpoQrModal open={props.qrModalOpen} onClose={() => props.setQrModalOpen(false)} />
        </div>
        
        {/* Model Selector Panel */}
        {!isModelSettingsCollapsed && props.providerList && props.providerList.length > 0 && (
          <div className="px-4 pb-3">
            <ModelSelector
              model={props.model}
              setModel={props.setModel}
              provider={props.provider}
              setProvider={props.setProvider}
              modelList={modelList}
              providerList={props.providerList}
              apiKeys={apiKeys}
            />
          </div>
        )}
      </div>
    </div>
  );
};
