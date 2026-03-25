import { useState } from 'react';
import { motion } from 'framer-motion';
import { classNames } from '~/utils/classNames';
import type { DevelopmentChange, ConversationSegment } from '~/lib/stores/session';
import { Button } from '~/components/ui/Button';
import { Card, CardContent } from '~/components/ui/Card';
import { Badge } from '~/components/ui/Badge';

interface ChangelogGeneratorProps {
  changes: DevelopmentChange[];
  conversations: ConversationSegment[];
  onClose: () => void;
}

type ChangelogFormat = 'markdown' | 'json' | 'plain';

export function ChangelogGenerator({ changes, conversations, onClose }: ChangelogGeneratorProps) {
  const [format, setFormat] = useState<ChangelogFormat>('markdown');
  const [includeConversations, setIncludeConversations] = useState(true);
  const [groupByType, setGroupByType] = useState(true);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedContent, setGeneratedContent] = useState<string>('');

  const formatOptions = [
    { id: 'markdown' as const, label: 'Markdown', icon: 'i-ph-markdown-logo' },
    { id: 'json' as const, label: 'JSON', icon: 'i-ph-code' },
    { id: 'plain' as const, label: 'Plain Text', icon: 'i-ph-text-aa' },
  ];

  const generateChangelog = async () => {
    setIsGenerating(true);
    
    try {
      let content = '';
      const now = new Date();
      
      switch (format) {
        case 'markdown':
          content = generateMarkdownChangelog(now);
          break;
        case 'json':
          content = generateJsonChangelog(now);
          break;
        case 'plain':
          content = generatePlainTextChangelog(now);
          break;
      }
      
      setGeneratedContent(content);
    } catch (error) {
      console.error('Error generating changelog:', error);
      setGeneratedContent('Error generating changelog. Please try again.');
    } finally {
      setIsGenerating(false);
    }
  };

  const generateMarkdownChangelog = (timestamp: Date): string => {
    const sections: string[] = [];
    
    // Header
    sections.push(`# Development Changelog`);
    sections.push(`*Generated on ${timestamp.toLocaleString()}*\n`);
    
    if (groupByType) {
      // Group changes by type
      const groupedChanges = changes.reduce((groups, change) => {
        const type = change.type;
        if (!groups[type]) groups[type] = [];
        groups[type].push(change);
        return groups;
      }, {} as Record<string, DevelopmentChange[]>);

      const typeLabels = {
        file_created: '📄 Files Created',
        file_modified: '✏️  Files Modified',
        file_deleted: '🗑️  Files Deleted',
        command_executed: '⚡ Commands Executed',
        error_resolved: '🐛 Errors Resolved',
      };

      Object.entries(groupedChanges).forEach(([type, typeChanges]) => {
        const label = typeLabels[type as keyof typeof typeLabels] || `📋 ${type}`;
        sections.push(`## ${label}\n`);
        
        typeChanges.forEach(change => {
          const impact = change.impact === 'major' ? '🔴' : change.impact === 'moderate' ? '🟡' : '🟢';
          sections.push(`- ${impact} **${change.description}**`);
          if (change.filePath) {
            sections.push(`  \`${change.filePath}\``);
          }
          sections.push(`  *${change.timestamp.toLocaleString()}*\n`);
        });
      });
    } else {
      // Chronological order
      sections.push(`## 📝 Recent Changes\n`);
      changes.forEach(change => {
        const impact = change.impact === 'major' ? '🔴' : change.impact === 'moderate' ? '🟡' : '🟢';
        sections.push(`- ${impact} **${change.description}**`);
        if (change.filePath) {
          sections.push(`  \`${change.filePath}\``);
        }
        sections.push(`  *${change.timestamp.toLocaleString()}*\n`);
      });
    }

    // Conversation history
    if (includeConversations && conversations.length > 0) {
      sections.push(`## 💬 Conversation History\n`);
      conversations.forEach(conv => {
        const quality = conv.quality === 'good' ? '🟢' : conv.quality === 'degraded' ? '🟡' : '🔴';
        const duration = conv.endTime 
          ? Math.floor((conv.endTime.getTime() - conv.startTime.getTime()) / 1000 / 60)
          : Math.floor((Date.now() - conv.startTime.getTime()) / 1000 / 60);
        
        sections.push(`- ${quality} **${conv.model}** conversation`);
        sections.push(`  ${conv.messageCount} messages, ~${conv.tokenCount} tokens, ${duration}min`);
        if (conv.resetReason) {
          sections.push(`  Reset reason: ${conv.resetReason.replace('_', ' ')}`);
        }
        sections.push(`  *${conv.startTime.toLocaleString()}*\n`);
      });
    }

    // Summary
    sections.push(`## 📊 Summary\n`);
    sections.push(`- **Total Changes**: ${changes.length}`);
    sections.push(`- **Files Affected**: ${new Set(changes.map(c => c.filePath).filter(Boolean)).size}`);
    if (includeConversations) {
      sections.push(`- **Conversations**: ${conversations.length}`);
      sections.push(`- **Total Messages**: ${conversations.reduce((sum, c) => sum + c.messageCount, 0)}`);
    }
    
    return sections.join('\n');
  };

  const generateJsonChangelog = (timestamp: Date): string => {
    const changelog = {
      metadata: {
        generated: timestamp.toISOString(),
        format: 'json',
        version: '1.0.0',
      },
      summary: {
        totalChanges: changes.length,
        filesAffected: new Set(changes.map(c => c.filePath).filter(Boolean)).size,
        conversations: conversations.length,
        totalMessages: conversations.reduce((sum, c) => sum + c.messageCount, 0),
      },
      changes: changes.map(change => ({
        id: change.id,
        timestamp: change.timestamp.toISOString(),
        type: change.type,
        description: change.description,
        filePath: change.filePath || null,
        impact: change.impact,
        conversationId: change.conversationId || null,
      })),
      conversations: includeConversations ? conversations.map(conv => ({
        id: conv.id,
        startTime: conv.startTime.toISOString(),
        endTime: conv.endTime?.toISOString() || null,
        messageCount: conv.messageCount,
        tokenCount: conv.tokenCount,
        model: conv.model,
        quality: conv.quality,
        resetReason: conv.resetReason || null,
        duration: conv.endTime 
          ? Math.floor((conv.endTime.getTime() - conv.startTime.getTime()) / 1000 / 60)
          : Math.floor((Date.now() - conv.startTime.getTime()) / 1000 / 60),
      })) : [],
    };

    return JSON.stringify(changelog, null, 2);
  };

  const generatePlainTextChangelog = (timestamp: Date): string => {
    const lines: string[] = [];
    
    lines.push('DEVELOPMENT CHANGELOG');
    lines.push('===================');
    lines.push(`Generated: ${timestamp.toLocaleString()}`);
    lines.push('');

    if (groupByType) {
      const groupedChanges = changes.reduce((groups, change) => {
        const type = change.type;
        if (!groups[type]) groups[type] = [];
        groups[type].push(change);
        return groups;
      }, {} as Record<string, DevelopmentChange[]>);

      Object.entries(groupedChanges).forEach(([type, typeChanges]) => {
        lines.push(`${type.toUpperCase().replace('_', ' ')}:`);
        lines.push('-'.repeat(type.length + 1));
        
        typeChanges.forEach(change => {
          lines.push(`[${change.impact.toUpperCase()}] ${change.description}`);
          if (change.filePath) {
            lines.push(`  File: ${change.filePath}`);
          }
          lines.push(`  Time: ${change.timestamp.toLocaleString()}`);
          lines.push('');
        });
      });
    } else {
      lines.push('RECENT CHANGES:');
      lines.push('---------------');
      changes.forEach(change => {
        lines.push(`[${change.impact.toUpperCase()}] ${change.description}`);
        if (change.filePath) {
          lines.push(`  File: ${change.filePath}`);
        }
        lines.push(`  Time: ${change.timestamp.toLocaleString()}`);
        lines.push('');
      });
    }

    if (includeConversations && conversations.length > 0) {
      lines.push('CONVERSATION HISTORY:');
      lines.push('--------------------');
      conversations.forEach(conv => {
        const duration = conv.endTime 
          ? Math.floor((conv.endTime.getTime() - conv.startTime.getTime()) / 1000 / 60)
          : Math.floor((Date.now() - conv.startTime.getTime()) / 1000 / 60);
        
        lines.push(`${conv.model} - Quality: ${conv.quality.toUpperCase()}`);
        lines.push(`  Messages: ${conv.messageCount}, Tokens: ~${conv.tokenCount}, Duration: ${duration}min`);
        if (conv.resetReason) {
          lines.push(`  Reset: ${conv.resetReason.replace('_', ' ')}`);
        }
        lines.push(`  Started: ${conv.startTime.toLocaleString()}`);
        lines.push('');
      });
    }

    lines.push('SUMMARY:');
    lines.push('--------');
    lines.push(`Total Changes: ${changes.length}`);
    lines.push(`Files Affected: ${new Set(changes.map(c => c.filePath).filter(Boolean)).size}`);
    if (includeConversations) {
      lines.push(`Conversations: ${conversations.length}`);
      lines.push(`Total Messages: ${conversations.reduce((sum, c) => sum + c.messageCount, 0)}`);
    }
    
    return lines.join('\n');
  };

  const downloadChangelog = () => {
    if (!generatedContent) return;
    
    const filename = `changelog-${new Date().toISOString().split('T')[0]}.${format === 'markdown' ? 'md' : format === 'json' ? 'json' : 'txt'}`;
    const blob = new Blob([generatedContent], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const copyToClipboard = () => {
    if (!generatedContent) return;
    
    navigator.clipboard.writeText(generatedContent).then(() => {
      // You could add a toast notification here
      console.log('Changelog copied to clipboard');
    });
  };

  return (
    <div className="space-y-6">
      {/* Configuration Options */}
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-exxede-elements-textPrimary mb-2">
            Format
          </label>
          <div className="flex gap-2">
            {formatOptions.map(option => (
              <button
                key={option.id}
                onClick={() => setFormat(option.id)}
                className={classNames(
                  'flex items-center gap-2 px-3 py-2 text-sm rounded-lg transition-colors',
                  format === option.id
                    ? 'bg-exxede-elements-button-primary-background text-exxede-elements-button-primary-text'
                    : 'text-exxede-elements-textSecondary hover:text-exxede-elements-textPrimary hover:bg-exxede-elements-bg-depth-2'
                )}
              >
                <div className={classNames('w-4 h-4', option.icon)} />
                {option.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-4">
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={includeConversations}
              onChange={(e) => setIncludeConversations(e.target.checked)}
              className="rounded border-exxede-elements-borderColor"
            />
            <span className="text-sm text-exxede-elements-textPrimary">Include conversations</span>
          </label>
          
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={groupByType}
              onChange={(e) => setGroupByType(e.target.checked)}
              className="rounded border-exxede-elements-borderColor"
            />
            <span className="text-sm text-exxede-elements-textPrimary">Group by type</span>
          </label>
        </div>
      </div>

      {/* Generate Button */}
      <div className="flex gap-2">
        <Button
          onClick={generateChangelog}
          disabled={isGenerating}
          className="flex-1"
        >
          {isGenerating ? (
            <>
              <div className="i-ph-spinner w-4 h-4 mr-2 animate-spin" />
              Generating...
            </>
          ) : (
            <>
              <div className="i-ph-file-text w-4 h-4 mr-2" />
              Generate Changelog
            </>
          )}
        </Button>
        
        <Button variant="ghost" onClick={onClose}>
          Cancel
        </Button>
      </div>

      {/* Generated Content */}
      {generatedContent && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-4"
        >
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-medium text-exxede-elements-textPrimary">Generated Changelog</h3>
            <div className="flex gap-2">
              <Button variant="ghost" size="sm" onClick={copyToClipboard}>
                <div className="i-ph-copy w-4 h-4 mr-2" />
                Copy
              </Button>
              <Button variant="ghost" size="sm" onClick={downloadChangelog}>
                <div className="i-ph-download w-4 h-4 mr-2" />
                Download
              </Button>
            </div>
          </div>
          
          <Card>
            <CardContent>
              <pre className="text-sm text-exxede-elements-textPrimary bg-exxede-elements-bg-depth-2 p-4 rounded-lg overflow-auto max-h-96 whitespace-pre-wrap">
                {generatedContent}
              </pre>
            </CardContent>
          </Card>
          
          <div className="flex items-center gap-2 text-sm text-exxede-elements-textSecondary">
            <Badge variant="secondary">
              {changes.length} changes
            </Badge>
            {includeConversations && (
              <Badge variant="secondary">
                {conversations.length} conversations
              </Badge>
            )}
            <Badge variant="secondary">
              {format.toUpperCase()} format
            </Badge>
          </div>
        </motion.div>
      )}
    </div>
  );
}