'use client';

import { useState, useRef, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { Button, Textarea, Card, CardBody, Avatar, Chip } from '@heroui/react';
import { runEcommerceAgent } from '@/app/actions/ecommerce-agent';
import mdToHtml from '@/helpers/markdown';
import cn from '@/utils/tailwind';
// Remove deprecated ai/rsc import as we no longer use streaming

interface Message {
  id: string;
  role: 'user' | 'assistant' | 'tool';
  content: string;
  timestamp: Date;
  toolName?: string;
  status?: 'pending' | 'completed' | 'error';
}

const SUGGESTIONS = [
  'Show me laptops under $1000',
  'I need a smartphone with good camera',
  'Add wireless headphones to cart',
  "What's the status of my last order?",
  'Help me checkout my cart',
  'Show my order history',
  'I want to update my shipping address',
];

export default function AIChatInterface() {
  const { data: session } = useSession();
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      role: 'assistant',
      content: `Hello! I'm your AI shopping assistant. I can help you browse products, manage your cart, complete purchases, track orders, and more. Just tell me what you're looking for!${
        session
          ? ` Welcome back, ${session.user?.name || 'there'}!`
          : ' Please sign in to access personalized features like cart and order management.'
      }`,
      timestamp: new Date(),
    },
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSuggestionClick = (suggestion: string) => {
    setInput(suggestion);
    textareaRef.current?.focus();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input.trim(),
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      const result = await runEcommerceAgent(
        input.trim(),
        session?.user?.id,
        messages.map((m) => ({ role: m.role, content: m.content }))
      );

      // Add assistant response message
      const assistantMessage: Message = {
        id: Date.now().toString(),
        role: 'assistant',
        content: result.success
          ? result.message
          : result.error || 'I encountered an error processing your request.',
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, assistantMessage]);
    } catch (error) {
      console.error('Chat error:', error);
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now().toString(),
          role: 'assistant',
          content:
            'I apologize, but I encountered an error processing your request. Please try again or rephrase your question.',
          timestamp: new Date(),
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const getMessageIcon = (message: Message) => {
    switch (message.role) {
      case 'user':
        return (
          <Avatar
            size="sm"
            src={session?.user?.image || undefined}
            name={session?.user?.name || 'You'}
            className="flex-shrink-0"
          />
        );
      case 'assistant':
        return (
          <div className="flex-shrink-0 w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
            <span className="text-white text-sm font-bold">AI</span>
          </div>
        );
      case 'tool':
        return (
          <div className="flex-shrink-0 w-8 h-8 bg-orange-100 rounded-full flex items-center justify-center">
            <span className="text-orange-600 text-xs">🔧</span>
          </div>
        );
      default:
        return null;
    }
  };

  const formatMessageContent = (content: string) => {
    return mdToHtml(content);
  };

  return (
    <div className="w-full max-w-4xl mx-auto">
      {/* Chat Messages */}
      <Card className="mb-6 shadow-lg">
        <CardBody className="p-0">
          <div className="h-96 overflow-y-auto p-6 space-y-4">
            {messages.map((message) => (
              <div
                key={message.id}
                className={cn(
                  'flex gap-3',
                  message.role === 'user' ? 'justify-end' : 'justify-start'
                )}
              >
                {message.role !== 'user' && getMessageIcon(message)}

                <div
                  className={cn(
                    'max-w-[70%] rounded-lg p-3',
                    message.role === 'user'
                      ? 'bg-blue-600 !text-white ml-12'
                      : message.role === 'tool'
                      ? 'bg-orange-50 border border-orange-200 text-orange-800'
                      : 'bg-gray-100 text-gray-800'
                  )}
                >
                  {message.role === 'tool' && (
                    <div className="flex items-center gap-2 mb-1">
                      <Chip
                        size="sm"
                        color={
                          message.status === 'completed'
                            ? 'success'
                            : message.status === 'error'
                            ? 'danger'
                            : 'warning'
                        }
                        variant="flat"
                      >
                        {message.status || 'pending'}
                      </Chip>
                    </div>
                  )}

                  <div
                    className={cn(
                      'text-sm',
                      message.role === 'user' && 'text-white'
                    )}
                    dangerouslySetInnerHTML={{
                      __html: formatMessageContent(message.content),
                    }}
                  />

                  <div
                    className={cn(
                      'text-xs mt-2 opacity-70',
                      message.role === 'user'
                        ? 'text-blue-200'
                        : 'text-gray-500',
                      message.role === 'user' && 'text-white'
                    )}
                  >
                    {message.timestamp.toLocaleTimeString()}
                  </div>
                </div>

                {message.role === 'user' && getMessageIcon(message)}
              </div>
            ))}

            {isLoading && (
              <div className="flex gap-3 justify-start">
                <div className="flex-shrink-0 w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                  <span className="text-white text-sm font-bold">AI</span>
                </div>
                <div className="bg-gray-100 rounded-lg p-3">
                  <div className="flex items-center gap-2">
                    <div className="flex space-x-1">
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                      <div
                        className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"
                        style={{ animationDelay: '0.1s' }}
                      ></div>
                      <div
                        className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"
                        style={{ animationDelay: '0.2s' }}
                      ></div>
                    </div>
                    <span className="text-gray-600 text-sm">
                      AI is thinking...
                    </span>
                  </div>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>
        </CardBody>
      </Card>

      {/* Suggestions */}
      {messages.length <= 1 && (
        <div className="mb-6">
          <p className="text-sm text-gray-600 mb-3">Try asking me about:</p>
          <div className="flex flex-wrap gap-2">
            {SUGGESTIONS.map((suggestion, index) => (
              <button
                key={index}
                onClick={() => handleSuggestionClick(suggestion)}
                className="px-3 py-2 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 text-sm transition-colors"
              >
                {suggestion}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Input Form */}
      <form onSubmit={handleSubmit} className="space-y-4">
        <Textarea
          ref={textareaRef}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask me anything about products, orders, or shopping..."
          minRows={3}
          maxRows={6}
          className="w-full"
          disabled={isLoading}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              handleSubmit(e as any);
            }
          }}
        />

        <div className="flex justify-between items-center">
          <p className="text-xs text-gray-500">
            Press Enter to send, Shift+Enter for new line
          </p>

          <Button
            type="submit"
            color="primary"
            disabled={!input.trim() || isLoading}
            className="px-6"
          >
            {isLoading ? 'Sending...' : 'Send'}
          </Button>
        </div>
      </form>
    </div>
  );
}
