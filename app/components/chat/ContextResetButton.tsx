import { useState } from 'react';
import { useNavigate } from '@remix-run/react';
import { Dialog, DialogRoot, DialogTitle, DialogDescription } from '~/components/ui/Dialog';
import { Button } from '~/components/ui/Button';
import { classNames } from '~/utils/classNames';
import { useChatHistory } from '~/lib/persistence';
import { workbenchStore } from '~/lib/stores/workbench';
import { logActivity } from '~/lib/stores/session';
import { toast } from 'react-toastify';

interface ContextResetButtonProps {
  className?: string;
  variant?: 'small' | 'large';
}

type ResetOption = 'new-task' | 'new-conversation' | 'export-and-reset';

export function ContextResetButton({ className, variant = 'small' }: ContextResetButtonProps) {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedOption, setSelectedOption] = useState<ResetOption>('new-task');
  const navigate = useNavigate();
  const { exportChat } = useChatHistory();

  const resetOptions = [
    {
      id: 'new-task' as const,
      title: 'New Task (Keep Files)',
      description: 'Start a fresh conversation while preserving your current project files and workspace',
      icon: 'i-ph-plus-circle',
      recommended: true,
    },
    {
      id: 'new-conversation' as const,
      title: 'New Conversation',
      description: 'Start completely fresh with a new conversation and empty workspace',
      icon: 'i-ph-chat-circle-dots',
      recommended: false,
    },
    {
      id: 'export-and-reset' as const,
      title: 'Export & Reset',
      description: 'Export current conversation to file, then start fresh with current files',
      icon: 'i-ph-download-simple',
      recommended: false,
    },
  ];

  const handleReset = async () => {
    try {
      switch (selectedOption) {
        case 'new-task':
          // Navigate to home but preserve workbench state
          logActivity('Context Reset', 'Started new task while preserving files', 'user');
          navigate('/', { replace: true });
          toast.success('Started new task - files preserved');
          break;

        case 'new-conversation':
          // Clear workbench and navigate to home
          workbenchStore.resetAllFileModifications();
          workbenchStore.setShowWorkbench(false);
          logActivity('Context Reset', 'Started new conversation with clean workspace', 'user');
          navigate('/', { replace: true });
          toast.success('Started new conversation');
          break;

        case 'export-and-reset':
          // Export current chat first, then reset
          await exportChat();
          logActivity('Context Reset', 'Exported conversation and started new task', 'user');
          navigate('/', { replace: true });
          toast.success('Conversation exported and new task started');
          break;
      }
    } catch (error) {
      console.error('Failed to reset context:', error);
      toast.error('Failed to reset context');
    } finally {
      setIsDialogOpen(false);
    }
  };

  const buttonClasses = classNames(
    'inline-flex items-center gap-2 transition-all',
    variant === 'small' 
      ? 'px-3 py-2 text-sm' 
      : 'px-4 py-3 text-base',
    'text-exxede-elements-textSecondary hover:text-exxede-elements-textPrimary',
    'hover:bg-exxede-elements-bg-depth-2 rounded-lg',
    'border border-transparent hover:border-exxede-elements-borderColor',
    className
  );

  return (
    <>
      <button
        onClick={() => setIsDialogOpen(true)}
        className={buttonClasses}
        title="Start new task or conversation"
      >
        <div className="i-ph-plus-circle w-4 h-4" />
        {variant === 'large' && <span>New Task</span>}
      </button>

      <DialogRoot open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <Dialog>
          <DialogTitle className="flex items-center gap-3">
            <div className="i-ph-arrow-clockwise w-5 h-5 text-exxede-elements-textPrimary" />
            Reset Context & Start Fresh
          </DialogTitle>
          
          <DialogDescription className="mt-2 text-exxede-elements-textSecondary">
            Choose how you'd like to continue your development work. Starting fresh can improve AI response quality.
          </DialogDescription>

          <div className="mt-6 space-y-3">
            {resetOptions.map((option) => (
              <label
                key={option.id}
                className={classNames(
                  'relative flex items-start gap-4 p-4 rounded-lg cursor-pointer transition-all',
                  'border border-exxede-elements-borderColor',
                  selectedOption === option.id
                    ? 'bg-exxede-elements-button-primary-background/10 border-exxede-elements-button-primary-background'
                    : 'hover:bg-exxede-elements-bg-depth-2 hover:border-exxede-elements-borderColor/60'
                )}
              >
                <input
                  type="radio"
                  name="resetOption"
                  value={option.id}
                  checked={selectedOption === option.id}
                  onChange={(e) => setSelectedOption(e.target.value as ResetOption)}
                  className="sr-only"
                />
                
                <div className={classNames(
                  'w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all',
                  selectedOption === option.id
                    ? 'border-exxede-elements-button-primary-background bg-exxede-elements-button-primary-background'
                    : 'border-exxede-elements-borderColor'
                )}>
                  {selectedOption === option.id && (
                    <div className="w-2 h-2 bg-white rounded-full" />
                  )}
                </div>

                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <div className={classNames('w-4 h-4', option.icon, 'text-exxede-elements-textPrimary')} />
                    <h3 className="font-medium text-exxede-elements-textPrimary">
                      {option.title}
                    </h3>
                    {option.recommended && (
                      <span className="px-2 py-1 text-xs font-medium bg-green-500/10 text-green-500 rounded-full">
                        Recommended
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-sm text-exxede-elements-textSecondary">
                    {option.description}
                  </p>
                </div>
              </label>
            ))}
          </div>

          <div className="mt-8 flex items-center justify-between">
            <div className="text-xs text-exxede-elements-textSecondary">
              💡 Tip: Regular context resets help maintain AI response quality
            </div>
            
            <div className="flex gap-3">
              <Button
                variant="ghost"
                onClick={() => setIsDialogOpen(false)}
              >
                Cancel
              </Button>
              <Button
                onClick={handleReset}
                className="bg-exxede-elements-button-primary-background text-exxede-elements-button-primary-text"
              >
                {selectedOption === 'export-and-reset' ? 'Export & Reset' : 'Start Fresh'}
              </Button>
            </div>
          </div>
        </Dialog>
      </DialogRoot>
    </>
  );
}